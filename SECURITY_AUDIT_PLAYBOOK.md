# 🛡️ SECURITY AUDIT PLAYBOOK
## Online Library Management System (OLMS)
**Objective:** Demonstrating 9 strictly free, non-commercial security tools.

---

### 1. 🔍 GOBUSTER (Directory Discovery)
**Goal:** Find hidden API routes and sensitive files.
- **Vulnerability:** Exposed `/backup` and `/api/vulnerable/admin` routes.
- **Command:**
  ```bash
  gobuster dir -u http://localhost:5000 -w common.txt
  ```
- **Finding:** Discovering `http://localhost:5000/backup/config.old` containing database credentials.

---

### 2. 🔀 MITMPROXY (Interception)
**Goal:** Intercept and modify HTTP traffic in real-time.
- **Vulnerability:** Lack of integrity checks on the "Borrow" route.
- **Usage:** Run `mitmproxy` and configure your browser/app to use the proxy.
- **Finding:** Intercept `PUT /api/vulnerable/borrow/:id` and change the `dueDate` to `2099-12-31`.

---

### 3. 💾 NOSQLMAP (Injection)
**Goal:** Automate NoSQL injection attacks.
- **Vulnerability:** Search route passes raw query objects to MongoDB.
- **Command:**
  ```bash
  python nosqlmap.py --url http://localhost:5000/api/vulnerable/search --data '{"query": ""}'
  ```
- **Finding:** Injecting `{"$gt": ""}` to dump all user email addresses and password hashes.

---

### 4. 🛡️ SNYK CLI (Dependency Security)
**Goal:** Find "Supply Chain" vulnerabilities.
- **Usage:**
  ```bash
  snyk auth
  snyk test
  ```
- **Finding:** Identification of high-severity vulnerabilities in outdated `node_modules`.

---

### 5. ☁️ CHECKOV (Cloud IaC Audit)
**Goal:** Audit the Terraform infrastructure.
- **Command:**
  ```bash
  checkov -d ./infrastructure
  ```
- **Finding:** Detecting that the AWS Security Groups allow unrestricted SSH access (Port 22).

---

### 6. 🔑 GITLEAKS (Secret Protection)
**Goal:** Prevent leaking private keys.
- **Command:**
  ```bash
  gitleaks detect --source . -v
  ```
- **Finding:** Detection of the `JWT_SECRET` hardcoded in `.env` or history.

---

### 7. 🐚 COMMIX (Command Injection)
**Goal:** Execute OS commands through web inputs.
- **Command:**
  ```bash
  python commix.py --url http://localhost:5000/api/vulnerable/borrow/1
  ```
- **Finding:** Executing `whoami` or `ls` on the server by injecting payloads into the `id` parameter.

---

### 8. 🕷️ WAPITI (Black-Box Scanner)
**Goal:** Automated full-site audit.
- **Command:**
  ```bash
  wapiti -u http://localhost:5000 -f html -o audit_report.html
  ```
- **Finding:** Comprehensive report on XSS, NoSQLi, and Security Header violations.

---

### 9. 📡 BETTERCAP (Network MITM)
**Goal:** Monitor local network traffic.
- **Usage:**
  ```bash
  bettercap -iface [your_interface]
  net.probe on
  http.proxy on
  ```
- **Finding:** Sniffing clear-text login credentials being sent over the network in vulnerable mode.

---
**Note:** These tools should only be used in a controlled environment for educational purposes. 🚀🛡️
