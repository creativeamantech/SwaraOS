
import { spawn } from 'child_process';
import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';
import jwt from 'jsonwebtoken';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3003;
const JWT_SECRET = 'dev-secret-key-123';
const ADMIN_SECRET = 'changeme_in_production'; // Should match env

async function runTest() {
  console.log('Starting backend server for Auth/RBAC Test...');
  const server = spawn('node', ['src/server.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: PORT.toString(), JWT_SECRET, ADMIN_SECRET },
    stdio: 'pipe'
  });

  // server.stdout.pipe(process.stdout);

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

    // 1. Create a User via Mock Auth
    console.log('Creating User via Mock Login...');
    const loginRes = await fetch(`http://localhost:${PORT}/api/v1/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            email: 'testuser@example.com',
            id: 'google_123',
            name: 'Test User',
            photo: 'http://example.com/pic.jpg'
        })
    });
    const loginData = await loginRes.json();
    assert.ok(loginData.token, 'Token should be returned');
    const userToken = loginData.token;
    const userId = loginData.user.id;

    // 2. Admin sets restricted permissions (Only Panchang, No Swara)
    console.log('Admin setting permissions: [panchang] only...');
    const adminRes = await fetch(`http://localhost:${PORT}/api/v1/admin/users/permissions`, {
        method: 'POST',
        headers: {
            'x-admin-secret': ADMIN_SECRET,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: 'testuser@example.com',
            permissions: ['panchang'] // No swara, no planets
        })
    });
    assert.strictEqual(adminRes.status, 200);

    // 3. User Accesses API
    console.log('Verifying User Access...');
    const apiRes = await fetch(`http://localhost:${PORT}/api/v1/panchang?lat=28.6&lon=77.2`, {
        headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const data = await apiRes.json();

    // Should have Panchang
    assert.ok(data.tithi, 'Panchang data should be present');
    // Should NOT have Swara
    assert.strictEqual(data.swara, undefined, 'Swara should be hidden based on permissions');
    // Should NOT have Planets
    assert.strictEqual(data.planets, undefined, 'Planets should be hidden based on permissions');

    // 4. Update Permissions to include Planets
    console.log('Admin updating permissions: [panchang, planets]...');
    await fetch(`http://localhost:${PORT}/api/v1/admin/users/permissions`, {
        method: 'POST',
        headers: {
            'x-admin-secret': ADMIN_SECRET,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            email: 'testuser@example.com',
            permissions: ['panchang', 'planets']
        })
    });

    // 5. Verify Planets Access
    console.log('Verifying updated access...');
    const apiRes2 = await fetch(`http://localhost:${PORT}/api/v1/panchang?lat=28.6&lon=77.2`, {
        headers: { 'Authorization': `Bearer ${userToken}` }
    });
    const data2 = await apiRes2.json();
    assert.ok(data2.planets, 'Planets should now be visible');
    assert.strictEqual(data2.swara, undefined, 'Swara should still be hidden');

    console.log('SUCCESS: Auth & RBAC Verified.');

  } catch (err) {
    console.error('Test Failed:', err);
    process.exit(1);
  } finally {
    server.kill();
  }
}

runTest();
