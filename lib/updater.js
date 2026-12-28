// lib/updater.js - FINAL FIXED - safe config + protects .env + sessions + tmp outside root
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execSync } = require('child_process');
const axios = require('axios');

let config = {};
try { config = require('../config.js'); } catch { config = {}; }

const root = path.join(__dirname, '..');
const versionFile = path.join(root, 'data', 'version.json');
const PROTECTED = new Set(['sessions', 'data', 'node_modules', '.git', '.env', 'sessions.json', 'settings.json']);
const REPO = config.UPDATE_REPO || 'comzimbandi-a11y/POUNDZ-XMD';
const BRANCH = config.UPDATE_BRANCH || 'main';

const run = (cmd, args, opts = {}) =>
  new Promise((resolve, reject) =>
    execFile(cmd, args, { timeout: 300000, maxBuffer: 10 * 1024 * 1024, ...opts }, (err, out, errOut) =>
      err ? reject(new Error(String(errOut || err.message).slice(0, 300))) : resolve(out)
    )
  );

function validate() {
  if (!REPO) throw new Error('UPDATE_REPO is not set (format: owner/repo)');
  if (!/^[\w.-]+\/[\w.-]+$/.test(REPO)) throw new Error('UPDATE_REPO must look like owner/repo');
  if (!/^[\w./-]+$/.test(BRANCH)) throw new Error('UPDATE_BRANCH has invalid characters');
}
const headers = () => ({
  'User-Agent': 'poundz-md-updater',
  Accept: 'application/vnd.github+json',
  ...(config.GITHUB_TOKEN ? { Authorization: `Bearer ${config.GITHUB_TOKEN}` } : {}),
});
function currentSha() {
  try { return JSON.parse(fs.readFileSync(versionFile, 'utf8')).sha; } catch {}
  try { const out = execSync('git rev-parse HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }); return out.toString().trim(); } catch {}
  return process.env.RENDER_GIT_COMMIT || null;
}
const depsOf = (text) => { try { const p = JSON.parse(text); return JSON.stringify([p.dependencies || {}, p.optionalDependencies || {}, p.overrides || {}]); } catch { return text; } };
function localVersion() { try { return JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version || null; } catch { return null; } }
function bumpVersionIfSame(oldV, newV) {
  if (oldV && newV && oldV === newV) {
    const parts = oldV.split('.').map(n => parseInt(n) || 0);
    parts[2] = (parts[2] || 0) + 1;
    const bumped = parts.join('.');
    try { const pkgPath = path.join(root, 'package.json'); const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')); pkg.version = bumped; fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n'); return bumped; } catch { return newV; }
  }
  return newV;
}
async function remoteVersion(sha) {
  try {
    const { data } = await axios.get(`https://api.github.com/repos/${REPO}/contents/package.json?ref=${sha}`, { headers: { ...headers(), Accept: 'application/vnd.github.raw+json' }, timeout: 20000, transformResponse: (r) => r });
    return (typeof data === 'string' ? JSON.parse(data) : data).version || null;
  } catch { return null; }
}
async function latest() {
  validate();
  const { data } = await axios.get(`https://api.github.com/repos/${REPO}/commits/${BRANCH}`, { headers: headers(), timeout: 20000 });
  return { sha: data.sha, message: (data.commit?.message || '').split('\n')[0] };
}
async function checkUpdate() {
  const l = await latest();
  const current = currentSha();
  const hasUpdate = l.sha !== current;
  return { hasUpdate, current, latest: l, currentVersion: localVersion(), latestVersion: hasUpdate ? await remoteVersion(l.sha) : localVersion() };
}
function copyTree(from, to) {
  fs.cpSync(from, to, {
    recursive: true, force: true,
    filter: (src) => {
      const rel = path.relative(from, src);
      if (!rel) return true;
      const top = rel.split(path.sep)[0];
      if (PROTECTED.has(top)) return false;
      if (top === '.env') return false;
      if (rel.startsWith('.tmp')) return false;
      if (rel.startsWith('tmp')) return false;
      try { return !fs.lstatSync(src).isSymbolicLink(); } catch { return false; }
    },
  });
}
function safeTmpDir() {
  const candidates = ['/tmp', os.tmpdir()];
  for (const c of candidates) {
    try {
      if (!c) continue;
      fs.mkdirSync(c, { recursive: true });
      const rel = path.relative(root, c);
      if (rel.startsWith('..') || rel === '') return c;
    } catch {}
  }
  return '/tmp';
}
async function applyUpdate(target) {
  target = target || (await latest());
  const baseTmp = safeTmpDir();
  fs.mkdirSync(baseTmp, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(baseTmp, 'poundz-'));
  const src = path.join(tmp, 'src');
  const backup = path.join(tmp, 'backup');
  fs.mkdirSync(src); fs.mkdirSync(backup);
  // Save .env + sessions separately - NEVER overwrite them
  const envPath = path.join(root, '.env');
  const envBackup = fs.existsSync(envPath) ? fs.readFileSync(envPath) : null;
  try {
    const res = await axios.get(`https://api.github.com/repos/${REPO}/tarball/${target.sha}`, { headers: headers(), responseType: 'arraybuffer', timeout: 120000, maxContentLength: 100 * 1024 * 1024 });
    const tgz = path.join(tmp, 'update.tgz');
    fs.writeFileSync(tgz, Buffer.from(res.data));
    await run('tar', ['-xzf', tgz, '-C', src, '--strip-components=1']);
    for (const f of ['package.json', 'index.js']) { if (!fs.existsSync(path.join(src, f))) throw new Error(`downloaded repo has no ${f}, refusing to install`); }
    const oldVersion = localVersion();
    const oldPkg = fs.readFileSync(path.join(root, 'package.json'), 'utf8');
    copyTree(root, backup);
    try {
      copyTree(src, root);
      // Restore .env - GitHub version must NEVER overwrite Render .env
      if (envBackup) fs.writeFileSync(envPath, envBackup);
      const newPkg = fs.readFileSync(path.join(root, 'package.json'), 'utf8');
      const depsChanged = depsOf(oldPkg) !== depsOf(newPkg);
      if (depsChanged) {
        try { await run('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], { cwd: root }); }
        catch (e) { console.log('[UPDATER] npm install failed, continuing with old node_modules:', e.message); }
      }
      fs.mkdirSync(path.dirname(versionFile), { recursive: true });
      fs.writeFileSync(versionFile, JSON.stringify({ sha: target.sha, at: new Date().toISOString() }));
      let newVersion = localVersion();
      newVersion = bumpVersionIfSame(oldVersion, newVersion);
      return { sha: target.sha, message: target.message, depsInstalled: depsChanged, oldVersion, newVersion };
    } catch (e) { copyTree(backup, root); if (envBackup) fs.writeFileSync(envPath, envBackup); throw new Error(`${e.message} (rolled back)`); }
  } finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {} }
}
module.exports = { checkUpdate, applyUpdate, currentSha, localVersion, REPO, BRANCH };
console.log('[POUNDZ] lib/updater.js loaded - FINAL FIXED - .env protected - repo:', REPO, '- branch:', BRANCH);
