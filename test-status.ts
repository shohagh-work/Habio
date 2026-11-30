
import fetch from 'node-fetch';

async function test() {
  try {
    const res = await fetch('http://localhost:3000/api/debug-config');
    const data = await res.json();
    console.log('Server Status:', JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Failed to connect:', e.message);
  }
}

test();
