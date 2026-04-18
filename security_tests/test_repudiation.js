const http = require('http');

const runRepudiationTest = () => {
  console.log('\n--- STRIDE: REPUDIATION (Missing Audit Trails) ---');
  console.log('[*] Testing vulnerable login to see if it generates logs...');

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/vulnerable/login', // Vulnerable routes don't use logAudit middleware
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  };

  const req = http.request(options, res => {
    console.log(`[+] Status Code: ${res.statusCode}`);
    console.log(`[!] VULNERABILITY CONFIRMED: Action performed.`);
    console.log(`[!] Check the backend terminal. No Winston log should have appeared for this action.`);
    console.log(`[!] To test secure endpoint run: curl -X POST http://localhost:5000/api/secure/login ... and observe the log output.`);
  });

  req.on('error', error => console.error(error));
  req.write(JSON.stringify({ email: 'victim@olms.com', password: 'Password@123' }));
  req.end();
};

runRepudiationTest();
