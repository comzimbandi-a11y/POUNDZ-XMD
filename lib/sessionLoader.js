'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const chalk = require('chalk');
const logger = require('./logger');

const KNOWN_PREFIXES = ['POUNDZ~', 'POPKID~', 'F~', 'SILA-MD~', 'NEXUS___', 'POUNDZ-MD~', 'POPKID-MD~'];
const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const GZIP_MAGIC = Buffer.from([0x1f, 0x8b]);
const LOCAL_HEADER_SIZE = 30;

function stripPrefix(raw) {
    let value = raw.trim();
    // ✅ FIX - YOUR FORMAT: POPKID-MD;;;base64  / POUNDZ-MD;;;base64 / ANYTHING;;;base64
    if (value.includes(';;;')) {
        value = value.split(';;;').pop().trim();
        return value;
    }
    for (const prefix of KNOWN_PREFIXES) {
        if (value.startsWith(prefix)) {
            value = value.slice(prefix.length);
            break;
        }
    }
    return value.trim();
}
function extractFromZip(buffer, targetName = 'creds.json') {
    let offset = 0;
    while (offset + 4 <= buffer.length && buffer.readUInt32LE(offset) === 0x04034b50) {
        const flags = buffer.readUInt16LE(offset + 6);
        const method = buffer.readUInt16LE(offset + 8);
        const compressedSize = buffer.readUInt32LE(offset + 18);
        const uncompressedSize = buffer.readUInt32LE(offset + 22);
        const nameLength = buffer.readUInt16LE(offset + 26);
        const extraLength = buffer.readUInt16LE(offset + 28);
        const hasDataDescriptor = (flags & 0x0008) !== 0;
        if (hasDataDescriptor) throw new Error('zip entry uses a streamed data descriptor, which is not supported');
        const nameStart = offset + LOCAL_HEADER_SIZE;
        const name = buffer.toString('utf8', nameStart, nameStart + nameLength);
        const dataStart = nameStart + nameLength + extraLength;
        const dataEnd = dataStart + compressedSize;
        if (dataEnd > buffer.length) throw new Error('zip entry data runs past end of buffer (truncated session string?)');
        if (name === targetName) {
            const compData = buffer.subarray(dataStart, dataEnd);
            if (method === 0) return compData;
            if (method === 8) {
                const inflated = zlib.inflateRawSync(compData);
                if (inflated.length !== uncompressedSize) throw new Error('inflated size mismatch — data may be corrupt');
                return inflated;
            }
            throw new Error(`unsupported zip compression method (${method})`);
        }
        offset = dataEnd;
    }
    throw new Error(`zip archive does not contain a "${targetName}" entry`);
}
function normalizeBase64(str) {
    let value = str.replace(/[\s\u200B-\u200D\uFEFF]/g, '');
    value = value.replace(/-/g, '+').replace(/_/g, '/');
    value = value.replace(/\*/g, '/');
    const remainder = value.length % 4;
    if (remainder === 2) value += '==';
    else if (remainder === 3) value += '=';
    else if (remainder === 1) throw new Error('base64 length is invalid (string is truncated or corrupted)');
    return value;
}
function decodeSessionId(sessionId) {
    if (!sessionId || typeof sessionId !== 'string' || !sessionId.trim()) return { ok: false, reason: 'SESSION_ID is empty' };
    const sessdata = stripPrefix(sessionId);
    if (!sessdata) return { ok: false, reason: 'SESSION_ID is empty after stripping prefix' };
    let normalized;
    try { normalized = normalizeBase64(sessdata); } catch (e) { return { ok: false, reason: e.message }; }
    let payload;
    try { payload = Buffer.from(normalized, 'base64'); if (!payload.length) throw new Error('decoded buffer is empty'); } catch (e) { return { ok: false, reason: `invalid base64: ${e.message}` }; }
    let credsBuffer;
    try {
        if (payload.subarray(0, 4).equals(ZIP_MAGIC)) credsBuffer = extractFromZip(payload, 'creds.json');
        else if (payload.subarray(0, 2).equals(GZIP_MAGIC)) credsBuffer = zlib.gunzipSync(payload);
        else if (payload.toString('utf8').trim().startsWith('{')) {
            // ✅ FIX - YOUR SESSION: plain base64 JSON, not zip/gzip
            credsBuffer = payload;
        }
        else return { ok: false, reason: 'unrecognized payload format (not zip, gzip, or plain JSON)' };
    } catch (e) { return { ok: false, reason: `failed to unpack payload: ${e.message}` }; }
    try { JSON.parse(credsBuffer.toString('utf8')); } catch (e) { return { ok: false, reason: `decoded data is not valid JSON: ${e.message}` }; }
    return { ok: true, data: credsBuffer };
}
async function atomicWrite(credsPath, data) {
    const dir = path.dirname(credsPath);
    const tmpPath = path.join(dir, `.creds.${crypto.randomBytes(6).toString('hex')}.tmp`);
    await fs.promises.writeFile(tmpPath, data);
    await fs.promises.rename(tmpPath, credsPath);
}
async function loadSession(sessionId, sessionDir) {
    const credsPath = path.join(sessionDir, 'creds.json');
    try { await fs.promises.mkdir(sessionDir, { recursive: true }); } catch (e) { logger.error(chalk.red('[ ❌ ] Could not create session directory:'), e.message); return false; }
    if (!sessionId || sessionId.trim() === '') {
        if (fs.existsSync(credsPath)) { logger.info(chalk.green('[ ✅ ] No SESSION_ID - Using existing sessions/creds.json ✅')); return true; }
        logger.error(chalk.red('[ ❌ ] Please add your session to SESSION_ID in .env'));
        return false;
    }
    logger.info(chalk.cyan('[ 📥 ] Extracting session from base64 string...'));
    const result = decodeSessionId(sessionId);
    if (!result.ok) {
        logger.error(chalk.red('[ ❌ ] Failed to extract NEW session:'), result.reason);
        if (fs.existsSync(credsPath)) { logger.warn(chalk.yellow('[ ⚠️ ] Keeping OLD working session - Bot will use old creds.json ✅')); return true; }
        logger.warn(chalk.yellow('[ ⚠️ ] Make sure you copied the FULL session string.'));
        return false;
    }
    try {
        if (fs.existsSync(credsPath)) { try { fs.copyFileSync(credsPath, credsPath + '.bak'); } catch {} }
        await atomicWrite(credsPath, result.data);
        logger.info(chalk.green('[ ✅ ] Session extracted and saved successfully.'));
        logger.info(chalk.cyan(`[ 📊 ] Session size: ${result.data.length} bytes`));
        return true;
    } catch (e) { logger.error(chalk.red('[ ❌ ] Failed to write creds.json:'), e.message); return false; }
}
const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) { c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; } table[n] = c >>> 0; }
    return table;
})();
function crc32(buf) { let crc = 0xffffffff; for (let i = 0; i < buf.length; i++) { crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8); } return (crc ^ 0xffffffff) >>> 0; }
function encodeSessionId(credsData, prefix = 'POUNDZ~') {
    const buf = Buffer.isBuffer(credsData) ? credsData : Buffer.from(credsData);
    const nameBuf = Buffer.from('creds.json', 'utf8');
    const crc = crc32(buf);
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); localHeader.writeUInt16LE(20, 4); localHeader.writeUInt16LE(0, 6); localHeader.writeUInt16LE(0, 8); localHeader.writeUInt16LE(0, 10); localHeader.writeUInt16LE(0, 12); localHeader.writeUInt32LE(crc, 14); localHeader.writeUInt32LE(buf.length, 18); localHeader.writeUInt32LE(buf.length, 22); localHeader.writeUInt16LE(nameBuf.length, 26); localHeader.writeUInt16LE(0, 28);
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); centralHeader.writeUInt16LE(20, 4); centralHeader.writeUInt16LE(20, 6); centralHeader.writeUInt16LE(0, 8); centralHeader.writeUInt16LE(0, 10); centralHeader.writeUInt16LE(0, 12); centralHeader.writeUInt16LE(0, 14); centralHeader.writeUInt32LE(crc, 16); centralHeader.writeUInt32LE(buf.length, 20); centralHeader.writeUInt32LE(buf.length, 24); centralHeader.writeUInt16LE(nameBuf.length, 28); centralHeader.writeUInt16LE(0, 30); centralHeader.writeUInt16LE(0, 32); centralHeader.writeUInt16LE(0, 34); centralHeader.writeUInt16LE(0, 36); centralHeader.writeUInt32LE(0, 38); centralHeader.writeUInt32LE(0, 42);
    const eocd = Buffer.alloc(22);
    const localEntry = Buffer.concat([localHeader, nameBuf, buf]);
    const centralEntry = Buffer.concat([centralHeader, nameBuf]);
    eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(0, 4); eocd.writeUInt16LE(0, 6); eocd.writeUInt16LE(1, 8); eocd.writeUInt16LE(1, 10); eocd.writeUInt32LE(centralEntry.length, 12); eocd.writeUInt32LE(localEntry.length, 16); eocd.writeUInt16LE(0, 20);
    const zipBuffer = Buffer.concat([localEntry, centralEntry, eocd]);
    return `${prefix}${zipBuffer.toString('base64url')}`;
}
module.exports = { loadSession, decodeSessionId, encodeSessionId };
