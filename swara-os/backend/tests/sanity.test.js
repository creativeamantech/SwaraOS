
import { spawn } from 'child_process';
import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3001;

async function runTest() {
  console.log('Starting backend server for testing...');
  const server = spawn('node', ['src/server.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: PORT.toString() },
    stdio: 'pipe'
  });

  server.stdout.on('data', (data) => console.log(`SERVER: ${data}`));
  server.stderr.on('data', (data) => console.error(`SERVER ERROR: ${data}`));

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
      } catch (e) {
        // ignore connection refused
      }
      await new Promise(r => setTimeout(r, 500));
    }

    if (!healthy) throw new Error('Server failed to start');
    console.log('Server is healthy.');

    // Test Panchang
    console.log('Testing /panchang...');
    const panchangRes = await fetch(`http://localhost:${PORT}/api/v1/panchang?lat=28.6&lon=77.2`);
    if (!panchangRes.ok) throw new Error(`Panchang endpoint failed: ${panchangRes.status}`);
    const panchangData = await panchangRes.json();
    assert.ok(panchangData.tithi, 'Response should contain tithi');
    assert.ok(panchangData.nakshatra, 'Response should contain nakshatra');
    assert.ok(panchangData.swara, 'Response should contain swara');
    assert.ok(panchangData.swara.sunrise, 'Swara should have sunrise');
    assert.ok(panchangData.swara.sunset, 'Swara should have sunset');
    console.log('Panchang OK');

    // Test Transitions
    console.log('Testing /transitions...');
    const transitionsRes = await fetch(`http://localhost:${PORT}/api/v1/transitions`);
    if (!transitionsRes.ok) throw new Error(`Transitions endpoint failed: ${transitionsRes.status}`);
    const transitionsData = await transitionsRes.json();
    assert.ok(transitionsData.transitions, 'Response should contain transitions');
    assert.ok(Array.isArray(transitionsData.transitions), 'Transitions should be an array');
    console.log('Transitions OK');

  } catch (err) {
    console.error('Test Failed:', err);
    process.exit(1);
  } finally {
    server.kill();
  }
}

runTest();
