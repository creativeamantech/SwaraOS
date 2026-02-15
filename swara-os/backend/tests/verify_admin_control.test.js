
import { spawn } from 'child_process';
import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3002;
const ADMIN_SECRET = 'secret123';

async function runTest() {
  console.log('Starting backend server for Admin Test...');
  const server = spawn('node', ['src/server.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: PORT.toString(), ADMIN_SECRET },
    stdio: 'pipe'
  });

  // server.stdout.pipe(process.stdout); // Debug logging

  try {
    // Poll for health
    let healthy = false;
    for (let i = 0; i < 20; i++) {
      try {
        const res = await fetch(`http://localhost:${PORT}/health`);
        if (res.ok) {
          healthy = true;
          break;
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 500));
    }
    if (!healthy) throw new Error('Server failed to start');

    const headers = { 'x-admin-secret': ADMIN_SECRET, 'Content-Type': 'application/json' };

    // 1. Check default config
    console.log('Checking default config...');
    let res = await fetch(`http://localhost:${PORT}/api/v1/admin/config`, { headers });
    let config = await res.json();
    assert.strictEqual(config.enableSwara, true);
    assert.strictEqual(config.enablePlanets, true);

    // 2. Disable Swara
    console.log('Disabling Swara...');
    res = await fetch(`http://localhost:${PORT}/api/v1/admin/config`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ enableSwara: false })
    });
    assert.strictEqual(res.status, 200);

    // 3. Check Public API (Swara should be missing)
    console.log('Verifying Swara disabled in public API...');
    res = await fetch(`http://localhost:${PORT}/api/v1/panchang?lat=28.6&lon=77.2`);
    let data = await res.json();
    assert.strictEqual(data.swara, undefined, 'Swara should be undefined');
    if (data.nakshatra) {
      assert.strictEqual(data.nakshatra.nadi, undefined, 'Nadi should be undefined');
    }
    assert.ok(data.planets, 'Planets should still be present');

    // 4. Disable Planets
    console.log('Disabling Planets...');
    await fetch(`http://localhost:${PORT}/api/v1/admin/config`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ enablePlanets: false })
    });

    // 5. Check Public API (Planets should be missing)
    console.log('Verifying Planets disabled in public API...');
    res = await fetch(`http://localhost:${PORT}/api/v1/panchang?lat=28.6&lon=77.2`);
    data = await res.json();
    assert.strictEqual(data.planets, undefined, 'Planets should be undefined');

    // 6. Re-enable features (Cleanup)
    console.log('Re-enabling features...');
    await fetch(`http://localhost:${PORT}/api/v1/admin/config`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ enableSwara: true, enablePlanets: true })
    });

    console.log('SUCCESS: Admin Control Verified.');

  } catch (err) {
    console.error('Test Failed:', err);
    process.exit(1);
  } finally {
    server.kill();
  }
}

runTest();
