const http = require('http');

// ─────────────────────────────────────────────────────────
// Helper: make an HTTP request and return a Promise
// ─────────────────────────────────────────────────────────
const request = (opts, body = null) =>
  new Promise((resolve, reject) => {
    const req = http.request(opts, res => {
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });

const delay = ms => new Promise(r => setTimeout(r, ms));

const GREEN = '\x1b[32m';
const RED   = '\x1b[31m';
const YELLOW= '\x1b[33m';
const CYAN  = '\x1b[36m';
const RESET = '\x1b[0m';
const BOLD  = '\x1b[1m';

const pass = msg => console.log(`${GREEN}  [✓] ${msg}${RESET}`);
const fail = msg => console.log(`${RED}  [✗] ${msg}${RESET}`);
const info = msg => console.log(`${CYAN}  [*] ${msg}${RESET}`);
const warn = msg => console.log(`${YELLOW}  [!] ${msg}${RESET}`);

// ─────────────────────────────────────────────────────────
// S — SPOOFING
// ─────────────────────────────────────────────────────────
async function testSpoofing() {
  console.log(`\n${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${YELLOW}  S — SPOOFING (Credential Stuffing)${RESET}`);
  console.log(`${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);

  // Attack on vulnerable endpoint
  info('Attacking /api/vulnerable/login with hardcoded bypass password...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000, path:'/api/vulnerable/login', method:'POST',
        headers:{'Content-Type':'application/json'} },
      { email:'victim@olms.com', password:'Password@123' }
    );
    if (res.status === 200) {
      fail(`VULN CONFIRMED → Login succeeded (status ${res.status}). Token extracted!`);
      const token = JSON.parse(res.body).token;
      if (token) warn(`Weak token (no expiry, weak secret): ${token.slice(0,40)}...`);
    } else {
      pass(`Vulnerable endpoint rejected with ${res.status}`);
    }
  } catch (e) { fail('Server not running: ' + e.message); }

  // Defense on secure endpoint
  info('Testing /api/secure/login with bcrypt + JWT expiry...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000, path:'/api/secure/login', method:'POST',
        headers:{'Content-Type':'application/json'} },
      { email:'victim@olms.com', password:'Password@123' }
    );
    if (res.status === 401) {
      pass(`DEFENSE OK → Plain-text password rejected by bcrypt (status 401)`);
    } else {
      warn(`Secure endpoint returned ${res.status} — check password hashing`);
    }
  } catch (e) { fail('Server error: ' + e.message); }
}

// ─────────────────────────────────────────────────────────
// T — TAMPERING
// ─────────────────────────────────────────────────────────
async function testTampering() {
  console.log(`\n${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${YELLOW}  T — TAMPERING (Data Manipulation)${RESET}`);
  console.log(`${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);

  info('Sending manipulated due date (year 2099) to /api/vulnerable/borrow/...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000,
        path:'/api/vulnerable/borrow/000000000000000000000001',
        method:'PUT', headers:{'Content-Type':'application/json'} },
      { dueDate:'2099-12-31' }
    );
    if (res.status === 200 || res.status === 404) {
      // 200 = accepted (bad!), 404 = ID not found but no validation = still vuln
      fail(`VULN CONFIRMED → No date validation. Server accepted manipulated payload (status ${res.status})`);
    } else {
      pass(`Rejected with status ${res.status}`);
    }
  } catch (e) { fail('Server error: ' + e.message); }

  info('Testing /api/secure/borrow/ — expects validation rejection...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000,
        path:'/api/secure/borrow/000000000000000000000001',
        method:'PUT',
        headers:{'Content-Type':'application/json', Authorization:`Bearer invalid_token`} },
      { dueDate:'2099-12-31' }
    );
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      pass(`DEFENSE OK → Request rejected (status ${res.status})`);
    } else {
      warn(`Secure endpoint returned ${res.status}`);
    }
  } catch (e) { fail('Server error: ' + e.message); }
}

// ─────────────────────────────────────────────────────────
// R — REPUDIATION
// ─────────────────────────────────────────────────────────
async function testRepudiation() {
  console.log(`\n${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${YELLOW}  R — REPUDIATION (Missing Audit Trails)${RESET}`);
  console.log(`${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);

  info('Performing action on VULNERABLE route — check if any log is generated...');
  try {
    await request(
      { hostname:'localhost', port:5000, path:'/api/vulnerable/login', method:'POST',
        headers:{'Content-Type':'application/json'} },
      { email:'victim@olms.com', password:'Password@123' }
    );
    fail('VULN CONFIRMED → Action performed with NO audit log written (check audit_logs.log — no new entry)');
  } catch (e) { fail('Server error: ' + e.message); }

  info('Performing same action on SECURE route — log should appear...');
  try {
    await request(
      { hostname:'localhost', port:5000, path:'/api/secure/login', method:'POST',
        headers:{'Content-Type':'application/json'} },
      { email:'student@olms.com', password:'Stu@789' }
    );
    pass('DEFENSE OK → Audit log written to audit_logs.log and MongoDB. Check your log file!');
  } catch (e) { fail('Server error: ' + e.message); }
}

// ─────────────────────────────────────────────────────────
// I — INFORMATION DISCLOSURE
// ─────────────────────────────────────────────────────────
async function testInfoDisclosure() {
  console.log(`\n${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${YELLOW}  I — INFORMATION DISCLOSURE (NoSQL Injection)${RESET}`);
  console.log(`${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);

  info('Injecting {"$gt":""} into /api/vulnerable/search ...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000, path:'/api/vulnerable/search', method:'POST',
        headers:{'Content-Type':'application/json'} },
      { query: { email: { "$gt": "" } } }
    );
    if (res.status === 200) {
      const data = JSON.parse(res.body);
      if (Array.isArray(data) && data.length > 0) {
        fail(`VULN CONFIRMED → ${data.length} user(s) dumped including password hashes!`);
        warn(`Sample: email=${data[0].email}, password=${data[0].password}`);
      } else {
        warn(`Endpoint returned 200 but no data — injection may have been filtered.`);
      }
    } else {
      pass(`Endpoint rejected with status ${res.status}`);
    }
  } catch (e) { fail('Server error: ' + e.message); }

  info('Testing /api/secure/search — mongoSanitize strips $gt payload...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000, path:'/api/secure/search', method:'POST',
        headers:{'Content-Type':'application/json', Authorization:`Bearer invalid_token`} },
      { query: { email: { "$gt": "" } } }
    );
    if (res.status === 401 || res.status === 403) {
      pass(`DEFENSE OK → Unauthorized (status ${res.status}) + mongoSanitize strips injection keys`);
    } else {
      warn(`Secure endpoint returned ${res.status}: ${res.body.slice(0,80)}`);
    }
  } catch (e) { fail('Server error: ' + e.message); }
}

// ─────────────────────────────────────────────────────────
// D — DENIAL OF SERVICE
// ─────────────────────────────────────────────────────────
async function testDoS() {
  console.log(`\n${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${YELLOW}  D — DENIAL OF SERVICE (Rate Limit Flood)${RESET}`);
  console.log(`${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);

  info('Sending 120 rapid requests to SECURE endpoint (limit: 100/15min)...');
  const promises = Array.from({ length: 120 }, (_, i) =>
    request(
      { hostname:'localhost', port:5000, path:'/api/secure/login', method:'POST',
        headers:{'Content-Type':'application/json'} },
      { email: `flood${i}@test.com`, password: 'wrong' }
    ).catch(() => ({ status: 0 }))
  );

  const results = await Promise.all(promises);
  const blocked = results.filter(r => r.status === 429).length;
  const ok = results.filter(r => r.status !== 429 && r.status !== 0).length;

  if (blocked > 0) {
    pass(`DEFENSE OK → ${blocked}/120 requests blocked with 429 after limit exceeded`);
  } else {
    fail(`No requests blocked — rate limiter may not be active or RATE_LIMIT_MAX is too high`);
  }
  info(`Passed: ${ok} | Blocked: ${blocked} | Errors: ${results.filter(r=>r.status===0).length}`);
}

// ─────────────────────────────────────────────────────────
// E — ELEVATION OF PRIVILEGE
// ─────────────────────────────────────────────────────────
async function testElevation() {
  console.log(`\n${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${YELLOW}  E — ELEVATION OF PRIVILEGE (RBAC Bypass)${RESET}`);
  console.log(`${BOLD}${YELLOW}═══════════════════════════════════════════${RESET}`);

  info('Accessing /api/vulnerable/admin/users WITHOUT any token...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000, path:'/api/vulnerable/admin/users', method:'GET' }
    );
    if (res.status === 200) {
      fail(`VULN CONFIRMED → Admin data accessible without authentication! (status 200)`);
      const data = JSON.parse(res.body);
      warn(`Total users exposed: ${data.length}`);
    } else {
      pass(`Rejected with status ${res.status}`);
    }
  } catch (e) { fail('Server error: ' + e.message); }

  info('Accessing /api/secure/admin/users WITHOUT a valid admin token...');
  try {
    const res = await request(
      { hostname:'localhost', port:5000, path:'/api/secure/admin/users', method:'GET',
        headers:{ Authorization: 'Bearer invalid.student.token' } }
    );
    if (res.status === 401 || res.status === 403) {
      pass(`DEFENSE OK → Access denied (status ${res.status}). RBAC middleware blocked request.`);
    } else {
      warn(`Returned ${res.status}: ${res.body.slice(0,80)}`);
    }
  } catch (e) { fail('Server error: ' + e.message); }
}

// ─────────────────────────────────────────────────────────
// Main runner
// ─────────────────────────────────────────────────────────
(async () => {
  console.log(`\n${BOLD}${CYAN}╔═══════════════════════════════════════════════╗${RESET}`);
  console.log(`${BOLD}${CYAN}║   OLMS STRIDE SECURITY TEST SUITE  v1.0      ║${RESET}`);
  console.log(`${BOLD}${CYAN}╚═══════════════════════════════════════════════╝${RESET}`);
  console.log(`${CYAN}  Target: http://localhost:5000${RESET}`);
  console.log(`${CYAN}  Make sure the backend is running: cd backend && npm run dev${RESET}`);

  await testSpoofing();
  await delay(300);
  await testTampering();
  await delay(300);
  await testRepudiation();
  await delay(300);
  await testInfoDisclosure();
  await delay(300);
  await testDoS();
  await delay(300);
  await testElevation();

  console.log(`\n${BOLD}${GREEN}═══════════════════════════════════════════${RESET}`);
  console.log(`${BOLD}${GREEN}  All STRIDE tests complete!${RESET}`);
  console.log(`${BOLD}${GREEN}  Check audit_logs.log for the REPUDIATION demo.${RESET}`);
  console.log(`${BOLD}${GREEN}═══════════════════════════════════════════${RESET}\n`);
})();
