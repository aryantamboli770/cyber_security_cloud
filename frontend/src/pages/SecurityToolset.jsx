import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, 
  Terminal, 
  Search, 
  Database, 
  Lock, 
  Activity, 
  FileCode, 
  Fingerprint,
  CheckCircle2,
  AlertTriangle,
  Play,
  Command,
  Info,
  ChevronRight
} from 'lucide-react';

const TOOLS = [
  {
    name: 'Mitmproxy',
    icon: <Activity size={20} />,
    color: '#ec4899',
    category: 'Traffic Interception',
    description: 'Intercepts data moving between the student and the server.',
    relevance: 'Shows how an attacker can pause your "Borrow Book" request in mid-air and change the dates or Book IDs before the server even sees them.',
    usage: 'mitmproxy -p 8080',
    demo: [
      '[INTERCEPTED] PUT /api/vulnerable/borrow/65f1a2b3...',
      '[ORIGINAL DATA] { "dueDate": "2024-04-26" }',
      '[MODIFIED BY ATTACKER] { "dueDate": "2099-12-31" }',
      '[RESULT] Server accepted the 75-year loan because validation was disabled.'
    ]
  },
  {
    name: 'Nosqlmap',
    icon: <Database size={20} />,
    color: '#10b981',
    category: 'Database Injection',
    description: 'Automates attacks against MongoDB databases.',
    relevance: 'If your search bar is not sanitized, this tool can "trick" your library into giving up every student\'s email and hashed password.',
    usage: 'nosqlmap --url http://localhost:5000/api/vulnerable/search',
    demo: [
      '[ATTACK] Injecting NoSQL payload: {"$gt": ""}',
      '[SUCCESS] Bypass complete. Database dumping...',
      '[EXTRACTED] student@olms.com | $2a$12$R9h/pS...',
      '[EXTRACTED] admin@olms.com | $2a$12$K8j/aX...'
    ]
  },
  {
    name: 'Gobuster',
    icon: <Search size={20} />,
    color: '#3b82f6',
    category: 'Hidden Path Discovery',
    description: 'Scans the server for hidden files or routes.',
    relevance: 'An attacker uses this to find your secret "/admin" routes or any "backup.zip" files you might have accidentally left on the server.',
    usage: 'gobuster dir -u http://localhost:5000 -w common.txt',
    demo: [
      '[SCANNING] 4,500 words tested...',
      '[FOUND] /api/vulnerable/admin/users (Status: 200)',
      '[FOUND] /robots.txt (Status: 200)',
      '[FOUND] /backup/config.old (Status: 200) <- CRITICAL LEAK'
    ]
  },
  {
    name: 'Snyk CLI',
    icon: <Shield size={20} />,
    color: '#4f46e5',
    category: 'Code Safety Audit',
    description: 'Scans your Node.js code for "rotten" or insecure libraries.',
    relevance: 'Even if your code is perfect, your "node_modules" might be dangerous. Snyk finds these hidden traps in your project.',
    usage: 'snyk test',
    demo: [
      '[ANALYZING] package.json dependencies...',
      '[VULNERABILITY] axios < 1.6.0 is vulnerable to SSRF.',
      '[FIX] Upgrade to axios@1.6.2.',
      '[STATUS] 2 high-severity vulnerabilities found in dependencies.'
    ]
  },
  {
    name: 'Checkov',
    icon: <FileCode size={20} />,
    color: '#f59e0b',
    category: 'Cloud Infrastructure Audit',
    description: 'Audits Terraform files for security mistakes.',
    relevance: 'Ensures Yash\'s AWS setup (Load Balancer, WAF) doesn\'t have "open doors" like allowing everyone in the world to SSH into the server.',
    usage: 'checkov -d ./infrastructure',
    demo: [
      '[AUDITING] alb.tf | security_groups.tf...',
      '[FAILED] CKV_AWS_24: "Ensure Security Groups do not allow ingress from 0.0.0.0/0 to port 22"',
      '[FAILED] CKV_AWS_2: "Ensure S3 buckets have public access blocks enabled"'
    ]
  },
  {
    name: 'Gitleaks',
    icon: <Fingerprint size={20} />,
    color: '#ef4444',
    category: 'Secret Prevention',
    description: 'Finds API keys or secrets hidden in your code.',
    relevance: 'If a developer accidentally types their MongoDB password or JWT_SECRET into a file and commits it, Gitleaks will catch it.',
    usage: 'gitleaks detect --source .',
    demo: [
      '[SCANNING] Git history & current files...',
      '[SECRET FOUND] JWT_SECRET in .env',
      '[ACTION] Move this to AWS Secrets Manager immediately.'
    ]
  },
  {
    name: 'Commix',
    icon: <Activity size={20} />,
    color: '#06b6d4',
    category: 'OS Command Injection',
    description: 'Tests if your app can be forced to run system commands.',
    relevance: 'If an attacker types a command into your "Book Name" or "ISBN" field, can they delete files from your server? Commix tests this.',
    usage: 'commix --url http://localhost:5000/api/vulnerable/borrow/1',
    demo: [
      '[TESTing] Parameter "id" for OS injection...',
      '[INJECTION] Payload: ; whoami',
      '[RESULT] Server executed command. Current user: "www-data"',
      '[CRITICAL] Remote Code Execution (RCE) possible.'
    ]
  },
  {
    name: 'Wapiti',
    icon: <Lock size={20} />,
    color: '#f43f5e',
    category: 'Automated Web Audit',
    description: 'A "Black Box" scanner for the entire website.',
    target: 'Full system audit including XSS, NoSQLi, and Security Header violations.',
    usage: 'wapiti -u http://localhost:5000',
    relevance: 'It acts like a robot hacker, trying every possible button and link on your Library site to find weaknesses you missed.',
    demo: [
      '[SPIDERING] Found 12 endpoints...',
      '[VULN] Cross-Site Scripting (XSS) in /books search field.',
      '[VULN] Missing Content-Security-Policy (CSP) header.'
    ]
  },
  {
    name: 'Bettercap',
    icon: <Info size={20} />,
    color: '#6366f1',
    category: 'Network Recon',
    description: 'Man-in-the-middle tool for network monitoring.',
    relevance: 'Shows exactly what data is traveling over the Wi-Fi. It proves that without HTTPS, anyone can see what books you are borrowing.',
    usage: 'bettercap -iface eth0',
    demo: [
      '[SNIFFING] Intercepting local traffic...',
      '[PACKET] POST /api/vulnerable/login',
      '[DATA] { "email": "victim@olms.com", "password": "Password@123" }',
      '[SECURITY ALERT] Credentials sent in clear-text!'
    ]
  }
];

const SecurityToolset = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState(['Select a tool below to see its impact on the Library Management System.', '---']);
  const [isTyping, setIsTyping] = useState(false);
  const terminalEndRef = useRef(null);

  const runDemo = (tool) => {
    setActiveTool(tool);
    setTerminalOutput([`> running: ${tool.usage}`, `[*] Target: http://localhost:5000 (OLMS Platform)`, `[*] Analyzing ${tool.category}...`, '...']);
    setIsTyping(true);
    
    // Scroll to terminal with offset
    const terminalEl = document.getElementById('security-terminal');
    if (terminalEl) {
      const offset = 100;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = terminalEl.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }

    setTimeout(() => {
      setTerminalOutput(prev => [...prev.slice(0, -1), ...tool.demo, `[DONE] ${tool.name} scan complete.`]);
      setIsTyping(false);
    }, 1200);
  };

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalOutput]);

  return (
    <div className="fade-in max-w-7xl mx-auto px-4">
      {/* Header Section */}
      <div className="flex flex-col items-center text-center mb-12">
        <div className="p-4 rounded-3xl bg-primary/10 text-primary mb-4 shadow-2xl shadow-primary/20">
          <Shield size={48} />
        </div>
        <h1 className="text-gradient m-0" style={{ fontSize: '3rem', fontWeight: 900 }}>Security Lab</h1>
        <p className="text-muted text-lg max-w-2xl mt-4">
          Understand how industry-standard free tools audit the security of your Library Platform.
        </p>
      </div>

      {/* Terminal Section - Simple & Aesthetic */}
      <div id="security-terminal" className="glass-card p-0 overflow-hidden border-2 shadow-2xl relative" style={{ borderColor: 'var(--accent-primary)44', display: 'block', marginBottom: '100px' }}>
        <div className="bg-[#1e1e1e] p-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
            </div>
            <span className="text-xs font-mono text-muted uppercase tracking-widest ml-2">Audit Output Terminal</span>
          </div>
          {activeTool && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/20 text-primary uppercase">
                {activeTool.name}
              </span>
            </div>
          )}
        </div>
        <div className="p-8 h-[350px] overflow-y-auto font-mono text-sm bg-[#0f0f0f] leading-relaxed">
          {terminalOutput.map((line, i) => (
            <div key={i} className={`mb-2 ${line.startsWith('>') ? 'text-primary font-bold' : line.includes('[VULN]') || line.includes('[FAILED]') || line.includes('[SECRET FOUND]') ? 'text-danger' : line.startsWith('[DONE]') ? 'text-success' : 'text-muted'}`}>
              {line.startsWith('>') ? line : <span className="flex gap-2"><span>{line}</span></span>}
            </div>
          ))}
          {isTyping && <div className="text-primary animate-pulse mt-4">&gt; _</div>}
          <div ref={terminalEndRef} />
        </div>
      </div>

      {/* Modern Grid Section */}
      <div className="tool-grid" style={{ paddingTop: '50px' }}>
        {TOOLS.map((tool, index) => (
          <div 
            key={index} 
            className={`glass-card p-8 flex flex-col transition-all duration-300 hover:scale-[1.02] hover:bg-white/5 cursor-pointer border-t-2`}
            style={{ borderTopColor: tool.color }}
            onClick={() => runDemo(tool)}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="p-3 rounded-2xl" style={{ backgroundColor: `${tool.color}15`, color: tool.color }}>
                {tool.icon}
              </div>
              <div className="flex gap-2">
                <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center" title="Free Project">
                  <span className="text-[8px] font-black text-muted">F</span>
                </div>
                <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center" title="Open Source">
                  <span className="text-[8px] font-black text-muted">OS</span>
                </div>
              </div>
            </div>

            <h3 className="text-white text-xl font-bold mb-1">{tool.name}</h3>
            <div className="text-[10px] font-bold uppercase tracking-wider mb-4" style={{ color: tool.color }}>
              {tool.category}
            </div>

            <p className="text-muted text-sm leading-relaxed mb-6 flex-1">
              {tool.description}
            </p>

            <div className="pt-6 border-t border-white/5 mt-auto">
              <div className="text-[10px] text-muted font-bold uppercase mb-2 flex items-center gap-1">
                <Info size={12} className="text-primary" /> Why it matters for OLMS?
              </div>
              <p className="text-white/80 text-xs leading-relaxed italic mb-6">
                "{tool.relevance}"
              </p>
              
              <button 
                className="w-full btn py-3 text-xs font-bold uppercase flex items-center justify-center gap-2 group"
                style={{ backgroundColor: `${tool.color}15`, color: tool.color, border: `1px solid ${tool.color}25` }}
              >
                Launch Simulation <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="mt-16 mb-20 p-10 rounded-3xl bg-white/5 border border-white/5 text-center">
        <AlertTriangle size={32} className="text-warning mx-auto mb-4" />
        <h3 className="text-white font-bold text-xl mb-4">Educational Integrity</h3>
        <p className="text-muted max-w-3xl mx-auto leading-relaxed">
          The security tools demonstrated above are selected because they are **100% community-supported**. 
          They provide Yash and the rest of the team with a professional-grade environment to audit, detect, 
          and fix vulnerabilities in the Online Library Management System without relying on commercial software.
        </p>
      </div>
    </div>
  );
};

export default SecurityToolset;
