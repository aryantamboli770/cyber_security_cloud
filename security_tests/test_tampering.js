const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/vulnerable/borrow/6659c0f9b3b8c9d4b0f00001', // Dummy ID for demo
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  }
};

const runTamperingTest = () => {
  console.log('\n--- STRIDE: TAMPERING (Data Manipulation) ---');
  console.log('[*] Attempting to modify due date far into the future (2099)...');

  const data = JSON.stringify({
    dueDate: '2099-12-31'
  });

  const req = http.request(options, res => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      console.log(`[+] Status Code: ${res.statusCode}`);
      // The vulnerable endpoint might return 200 even if the ID doesn't exist, depending on implementation
      // or it might throw a cast error if the ID is invalid format. We assume valid format.
      if (res.statusCode === 200) {
        console.log(`[!] VULNERABILITY CONFIRMED: Due date modified without validation!`);
        console.log(`[+] Response: ${body}`);
      } else {
        console.log(`[-] Tampering blocked or invalid ID.`);
        console.log(`[+] Response: ${body}`);
      }
    });
  });

  req.on('error', error => console.error(error));
  req.write(data);
  req.end();
};

runTamperingTest();
