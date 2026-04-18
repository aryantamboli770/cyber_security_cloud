# Online Library Management System (OLMS) Security Demo

A complete MERN stack application built to demonstrate the STRIDE threat model with intentionally vulnerable and properly secured endpoints.

## Architecture

```text
+-------------------+        +--------------------+        +-------------------+
|  React Frontend   |        |  Express Backend   |        |  MongoDB Atlas    |
|  (Vite + Axios)   | <====> |  (REST + Auth)     | <====> |  (Cloud DB)       |
+-------------------+        +--------------------+        +-------------------+
         |                             |                             |
         v                             v                             v
  Dark Theme UI                 STRIDE Endpoints             Users, Books, Logs
```

## Setup Instructions

1. **Prerequisites**: Node.js v18+ and a free MongoDB Atlas Cluster.
2. **Database Setup**:
   - Create a free M0 cluster on MongoDB Atlas.
   - Get your connection string.
   - Copy `.env.example` to `backend/.env` and paste your connection string.
3. **Installation**:
   ```bash
   npm run install:all
   ```
4. **Seed Database**:
   ```bash
   npm run seed
   ```
5. **Run Application**:
   ```bash
   npm run dev
   ```

## Demo Guide (STRIDE)

The `/security-demo` page contains interactive demonstrations. You can also run the automated Node.js scripts in `security_tests/`:

1. **Spoofing (Credential Stuffing)**: `node security_tests/test_spoofing.js`
2. **Tampering (Data Manipulation)**: `node security_tests/test_tampering.js`
3. **Repudiation (Audit Log Bypass)**: `node security_tests/test_repudiation.js`
4. **Information Disclosure (NoSQLi)**: `node security_tests/test_nosql_injection.js`
5. **Denial of Service (Flood)**: `node security_tests/test_dos.js`
6. **Elevation of Privilege (RBAC Bypass)**: `node security_tests/test_privilege.js`

## Free Alternative Tools

- **Wapiti (Web Scanner)**: `wapiti -u http://localhost:5000`
- **ffuf (Fuzzer)**: `ffuf -u http://localhost:5000/FUZZ -w wordlist.txt`
- **Wappalyzer**: Use the browser extension to fingerprint the stack.
