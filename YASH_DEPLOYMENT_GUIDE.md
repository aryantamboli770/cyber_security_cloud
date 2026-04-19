# 🛡️ THE ULTIMATE DEPLOYMENT & OPERATION MASTER GUIDE (v5.0)
## Project: Secure MERN Cyber-Security OLMS (Online Library Management System)
**Primary Recipient:** Yash (Cloud & Infrastructure Architect)
**Status:** PRODUCTION READY - MISSION CRITICAL

---

## 1. Executive Summary & Philosophy
This platform is a **Dual-State Security Simulator**. It is designed to demonstrate that security is not a single feature, but a multi-layered ecosystem involving **Code Sanitization**, **RBAC**, **Non-Repudiation**, and **AWS Infrastructure Hardening**.

*   **The Mission:** Demonstrate how a single line of code or a missing WAF rule can lead to a total database breach.
*   **The Strategy:** Use "Vulnerable Mode" to simulate a 100% compromise, then switch to "Secure Mode" to prove 100% mitigation.

---

## 2. UI Interaction & Button Dictionary (Exhaustive Reference)

Yash, use this section to master every interactive element. Your ability to explain *what* happens behind the scenes during a click is what makes the demo world-class.

### A. Global Control Center
| UI Element | Location | Color/State | Significance & Backend Action | Demo Tip |
| :--- | :--- | :--- | :--- | :--- |
| **Security Toggle** | Top Header | Red (Vuln) / Purple (Secure) | **THE MASTER SWITCH**. Switches API prefix from `/api/vulnerable` to `/api/secure`. Disables `mongo-sanitize` in Red mode. | Switch this mid-attack to show instant mitigation. |
| **Identity Badge** | Sidebar Top | Glass-morphic | Shows `User Role` and `Status`. Signifies successful JWT verification. | Point this out to show RBAC in action. |

### B. The Security Lab (The "Pro" Audit)
| UI Element | Significance | Technical Action | Visual Output |
| :--- | :--- | :--- | :--- |
| **Launch Simulation** | **Attack Execution** | Triggers the `runDemo` function. Animates the Terminal. | Terminal scrolls to top, displays command execution. | Click this and wait for the "CRITICAL" red lines. |
| **Terminal Cursor** | **Activity Indicator** | Pulse animation `&gt; _`. Signifies live processing. | Blinking primary color indicator. | Use this to talk about "Real-time auditing." |

### C. The Student & Admin Dashboard
| UI Element | Location | Significance | Backend Action |
| :--- | :--- | :--- | :--- |
| **Manual Deposit** | Student Dash | **IDOR Vulnerability** | Uses `bookId` from search. Vuln mode ignores owner check. | Return a book you don't own to show IDOR. |
| **Force Return** | Admin Panel | **Admin Override** | `PUT /api/admin/books/return/:id`. Master override. | Show how Admins can fix student mistakes. |
| **Crypto Verify** | Lab Section | **Non-Repudiation** | Validates `HMAC` signature of borrow receipts. | Change 1 char in the receipt and watch it FAIL. |

---

## 3. Core Feature Deep-Dive

### A. The Attack Map (Real-Time Intelligence)
*   **Technology:** Uses **WebSockets** (`ws://localhost:5000`).
*   **Significance:** Every request on the platform is scanned by the `attackDetector.js` middleware.
*   **Visual Cues:**
    *   **Blue Pulse:** Normal legitimate request.
    *   **Red Pulse:** Malicious payload (SQLi, XSS, NoSQLi).
    *   **Yellow Pulse:** Blocked request (WAF simulation).

### B. Security Toolset Lab (9-Tool Audit)
This is the heart of the technical demo. You are showing 9 **Community/FOSS** tools:
1.  **Nosqlmap:** Signifies database dumping via unsanitized search fields.
2.  **Mitmproxy:** Signifies Man-in-the-Middle attacks on transit data.
3.  **Gobuster:** Signifies discovery of the `/backup/config.old` bait file.
4.  **Snyk/Checkov/Gitleaks:** Signifies "Shift Left" security (checking code/infra before deployment).

---

## 4. Yash's Cloud Deployment Strategy (AWS)

### A. Infrastructure Blueprint
*   **WAF (Web Application Firewall):** Positioned in front of the ALB. Configured to block SQLi and common OWASP Top 10 patterns.
*   **ALB (Application Load Balancer):** Distributes traffic to ECS Fargate.
*   **ECS Fargate:** Runs the Backend and Frontend containers. Uses a Private Subnet for 0% direct internet exposure.

### B. The "Sync" Procedure (Critical)
1.  **Deploy Terraform:** `terraform apply` in `/infrastructure`.
2.  **Get ALB ARN:** Copy the `alb_arn_suffix` from AWS Console.
3.  **Update Backend:** Paste this into the Backend `.env`.
4.  **The Result:** The "Cloud Overview" page will now show **REAL** metrics for WAF Blocks and Request Count.

---

## 5. The Perfect 15-Minute Demo Script

| Time | Action | Speaker Notes | Key Visual |
| :--- | :--- | :--- | :--- |
| **0-3m** | Login & Dashboard | "Notice the system is currently in Secure Mode. Everything is clean and logged." | Blue Metrics / Identity Badge |
| **3-6m** | The Breach | "Switch to Vulnerable Mode. I'll now use Nosqlmap to dump the entire user database." | Terminal Red Lines / NoSQLi Output |
| **6-9m** | Interception | "Watch Mitmproxy intercept a borrow request. We are changing the due date to the year 2099." | Terminal Intercept Output |
| **9-12m** | The Defense | "Switch back to Secure Mode. The exact same attack is now blocked at the code level." | [BLOCKED] Terminal Status |
| **12-15m** | Cloud Proof | "Finally, look at our Cloud Overview. AWS WAF has caught the attempts we made." | Real-time CloudWatch Spikes |

---

## 6. Troubleshooting & Layout Matrix

| Symptom | Cause | Remediation |
| :--- | :--- | :--- |
| **Boxes Overlapping** | Grid Gap Collapse | Ensure `tool-grid` has `gap: 3rem`. Do not remove the `100px` margin. |
| **Terminal Hidden** | Z-Index Conflict | Ensure sidebar is `z-index: 50` and terminal is `z-index: 10`. |
| **401 Unauthorized** | Mode Sync Failure | JWT secret changed mid-session. **Solution:** Logout and Login. |
| **Graphs are Flat** | ALB ARN missing | Check `AWS_ACCESS_KEY` and `ALB_ARN_SUFFIX` in backend `.env`. |

---

## 7. Security Appendix: STRIDE Mapping

| Threat | Feature Demonstration | Defense Mechanism |
| :--- | :--- | :--- |
| **Spoofing** | Login Simulation | Bcrypt + JWT + Identity Logs |
| **Tampering** | Mitmproxy / Receipt Verify | HMAC Signatures + Date Validation |
| **Repudiation** | Audit Log View | `logAudit` middleware (Saves IP/Timestamp) |
| **Info Disclosure** | Nosqlmap / Gobuster | `mongoSanitize` + WAF + robots.txt |
| **Denial of Service** | Attack Map Spikes | `express-rate-limit` (100 req/15min) |
| **Elevation** | Admin Panel Access | `verifyRole(['admin'])` RBAC |

---
**Yash: This document is your "Cockpit Manual." Follow Section 4 and 5 strictly to deliver a flawless, world-class security demonstration.** 🚀🛡️☁️
