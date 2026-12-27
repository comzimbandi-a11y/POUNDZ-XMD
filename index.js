      // POUNDZMD SESSION_ID - save this, reuse for next deploys
      try {
        const { encodeSessionId } = require('./lib/sessionLoader');
        const credsPath = path.join(sessionDir, 'creds.json');
        if (fs.existsSync(credsPath)) {
          const sid = encodeSessionId(fs.readFileSync(credsPath), 'POUNDZMD~');
          console.log(`\n🦋 POUNDZMD SESSION_ID - SAVE THIS 🦋`);
          console.log(sid);
          console.log(`\n`);
        }
      } catch (e) { console.log('[POUNDZMD] Session encode failed:', e.message); }
