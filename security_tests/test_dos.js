const http = require('http');

const runDosTest = () => {
  console.log('\n--- STRIDE: DENIAL OF SERVICE (Resource Exhaustion) ---');
  console.log('[*] Flooding endpoint with 150 rapid requests...');

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/vulnerable/login', // Use secure route to see rate limiting work: /api/secure/login
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  };

  let completed = 0;
  let blocked = 0;
  let success = 0;

  for (let i = 0; i < 150; i++) {
    const req = http.request(options, res => {
      completed++;
      if (res.statusCode === 429) {
        blocked++;
      } else {
        success++;
      }

      if (completed === 150) {
        console.log(`[+] Test Complete.`);
        console.log(`[+] Successful requests: ${success}`);
        console.log(`[+] Blocked (429) requests: ${blocked}`);
        if (blocked === 0) {
          console.log(`[!] VULNERABILITY CONFIRMED: No rate limiting active. Server processed all requests.`);
        } else {
          console.log(`[+] DEFENSE CONFIRMED: WAF Rate Limiter blocked ${blocked} requests.`);
        }
      }
    });

    req.on('error', () => { completed++; });
    req.write(JSON.stringify({ email: 'fake', password: 'fake' }));
    req.end();
  }
};

runDosTest();
