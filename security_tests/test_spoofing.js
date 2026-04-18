const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/vulnerable/login', // Will test vulnerable endpoint
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const runSpoofingTest = () => {
  console.log('\n--- STRIDE: SPOOFING (Credential Stuffing) ---');
  console.log('[*] Attempting to login using hardcoded bypass / plain text...');

  const data = JSON.stringify({
    email: 'victim@olms.com',
    password: 'Password@123'
  });

  const req = http.request(options, res => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      console.log(`[+] Status Code: ${res.statusCode}`);
      if (res.statusCode === 200) {
        console.log(`[!] VULNERABILITY CONFIRMED: Successfully logged in!`);
        console.log(`[+] Token received: ${JSON.parse(body).token.substring(0, 30)}...`);
      } else {
        console.log(`[-] Failed to login. Endpoint might be secured.`);
      }
    });
  });

  req.on('error', error => console.error(error));
  req.write(data);
  req.end();
};

runSpoofingTest();
