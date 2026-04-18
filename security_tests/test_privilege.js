const http = require('http');

const runPrivilegeTest = () => {
  console.log('\n--- STRIDE: ELEVATION OF PRIVILEGE (RBAC Bypass) ---');
  console.log('[*] Attempting to access admin-only route without authorization...');

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/vulnerable/admin/users', 
    method: 'GET',
    // Notice: NO Authorization header is sent, simulating a guest or low-privilege user
  };

  const req = http.request(options, res => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      console.log(`[+] Status Code: ${res.statusCode}`);
      if (res.statusCode === 200) {
        console.log(`[!] VULNERABILITY CONFIRMED: Accessed admin resource without proper role!`);
        console.log(`[+] Data received: ${body.substring(0, 100)}...`);
      } else if (res.statusCode === 403 || res.statusCode === 401) {
        console.log(`[+] DEFENSE CONFIRMED: Access denied.`);
      }
    });
  });

  req.on('error', error => console.error(error));
  req.end();
};

runPrivilegeTest();
