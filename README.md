# 🛡️ Secure MERN OLMS (Cyber-Security Platform)

[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)
[![Build: Success](https://img.shields.io/badge/Build-Production--Ready-success.svg)]()
[![Stack: MERN](https://img.shields.io/badge/Stack-MERN-blue.svg)]()

A high-performance, professional-grade **Online Library Management System (OLMS)** designed specifically for **Cyber-Security Education**. This platform demonstrates the **STRIDE Threat Model** in a live MERN environment, featuring an interactive "Attack Lab" and real-time AWS infrastructure telemetry.

---

## 🚀 Key Features

### ⚔️ The Attack Lab (Security Lab)
*   **Terminal Simulator:** A custom-built CLI emulator that demonstrates 9 strictly open-source security tools (**Gobuster, Mitmproxy, Nosqlmap, Snyk, Checkov, Gitleaks, Commix, Wapiti, and Bettercap**).
*   **Live Attack Map:** A WebSocket-powered visualization showing real-time incoming threats (SQLi, NoSQLi, XSS, Path Traversal) with a pulsed geolocation interface.
*   **AI Threat Analyst:** Integrated Gemini AI for log analysis and behavioral threat hunting.

### 🛡️ Dual-State Security
*   **Vulnerable Mode:** Intentionally exposes standard security flaws (IDOR, NoSQL Injection, Plain-text storage) for training.
*   **Secure Mode:** Implements enterprise-grade defenses including `bcrypt` hashing, `express-validator` sanitization, and strict Role-Based Access Control (RBAC).

### ☁️ Infrastructure & Monitoring
*   **AWS Cloud Ready:** Fully containerized for ECS Fargate, protected by AWS WAF and distributed via ALB.
*   **Cloud Overview Dashboard:** Real-time visualization of AWS CloudWatch metrics (WAF Blocks, Request Count, System Health).
*   **Audit Repository:** Comprehensive logging system (`logAudit` middleware) tracking every system interaction for non-repudiation.

### 🎨 Premium UI/UX
*   **Modern Aesthetics:** Dark-mode glassmorphic design with a strict CSS Grid system to prevent element overlapping.
*   **Circular Visualization:** Category markers (Literature, Math, CS) use a sophisticated, perfectly circular color-dot system for enhanced clarity.

---

## 🛠️ Technology Stack

*   **Frontend:** React 18, Vite, Lucide Icons, Chart.js, TailwindCSS (Architecture), CSS Grid.
*   **Backend:** Node.js, Express, MongoDB (Atlas), WebSockets (ws), JWT, HMAC (Crypto).
*   **Security Tools:** 9+ FOSS Tools integration, custom WAF middleware.
*   **Infrastructure:** Terraform (IaC), AWS (ECS, ALB, WAF, CloudWatch).

---

## 📦 Setup & Installation

### 1. Prerequisites
*   Node.js v16+
*   MongoDB Atlas Account (URI)

### 2. Quick Install
```bash
# Clone the repository
git clone https://github.com/aryantamboli770/cyber_security_cloud.git
cd cyber_security_cloud

# Install all dependencies
npm install:all
```

### 3. Environment Configuration
Create a `.env` file in the `backend/` directory:
```env
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET=your_32_char_secret
JWT_EXPIRY=15m
PORT=5000
NODE_ENV=development
```

### 4. Database Seeding
Populate the system with 20+ books and pre-configured security accounts:
```bash
npm run seed
```

### 5. Run Development
```bash
npm run dev
```

---

## 📖 STRIDE Demonstration Guide

The platform is mapped against the STRIDE model:

| Threat | Vulnerability Demo | Defense Implemented |
| :--- | :--- | :--- |
| **Spoofing** | Plain-text login / Victim account | Bcrypt + 15m JWT Session |
| **Tampering** | Mitmproxy due-date manipulation | HMAC Signature + Date Validation |
| **Repudiation** | Log bypass simulation | `logAudit` middleware (Saves IP/ID) |
| **Info Disclosure** | Nosqlmap / Gobuster bait paths | WAF + robots.txt + generic errors |
| **Denial of Service** | Attack Map Flood Spikes | `express-rate-limit` (100 req/15min) |
| **Elevation** | Admin Panel Role Bypass | `verifyRole(['admin'])` RBAC |

---

## 🤝 Contributors
*   **Aryan Tamboli** - Lead Security Architect
*   **Yash** - Cloud & Infrastructure Specialist

---
**Disclaimer:** This tool is for educational purposes only. Do not use against unauthorized systems. 🛡️
