import React, { useState, useEffect } from 'react';
import { Brain, Send, ShieldAlert, Cpu } from 'lucide-react';

const AIAnalyst = () => {
  const [apiKey, setApiKey] = useState(localStorage.getItem('geminiApiKey') || '');
  const [query, setQuery] = useState('');
  const [chat, setChat] = useState([{
    sender: 'ai',
    text: "Hello, Admin. I am your automated AI Security Analyst. Provide me with your Gemini API key, and I can analyze your system's audit logs to detect Advanced Persistent Threats (APTs) and behavioral anomalies."
  }]);
  const [isTyping, setIsTyping] = useState(false);

  const saveApiKey = (e) => {
    const key = e.target.value;
    setApiKey(key);
    localStorage.setItem('geminiApiKey', key);
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    if (!apiKey) {
      setChat(prev => [...prev, { sender: 'user', text: query }, { sender: 'ai', text: '⚠️ Please provide a Gemini API Key first.' }]);
      setQuery('');
      return;
    }

    const userMessage = query;
    setChat(prev => [...prev, { sender: 'user', text: userMessage }]);
    setQuery('');
    setIsTyping(true);

    try {
      // In a real app, you would fetch logs from backend here and send them as context to the Gemini API
      // For this demo, we simulate a direct call to the Google Generative AI API endpoint
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `You are an expert cybersecurity AI analyst monitoring an Online Library Management System. 
            Analyze this query from the admin: "${userMessage}". 
            Reply professionally with threat insights. Be concise.` }] }]
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      
      const aiText = data.candidates[0].content.parts[0].text;
      setChat(prev => [...prev, { sender: 'ai', text: aiText }]);
    } catch (err) {
      setChat(prev => [...prev, { sender: 'ai', text: `❌ API Error: ${err.message}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickAction = (text) => {
    setQuery(text);
    // Simulate slight delay to feel natural before sending
    setTimeout(() => {
      document.getElementById('ai-submit-btn').click();
    }, 100);
  };

  return (
    <div className="fade-in flex flex-col h-full">
      <div className="flex items-center gap-3 mb-6">
        <Brain size={28} className="text-primary" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>AI Threat Analyst</h2>
      </div>

      <div className="glass-card mb-6 p-4 border-primary" style={{ borderLeft: '4px solid var(--accent-primary)' }}>
        <div className="flex items-center gap-4">
          <Cpu className="text-primary" size={24} />
          <div className="flex-1">
            <h5 className="text-white mb-1">Gemini API Configuration</h5>
            <input 
              type="password" 
              className="form-input" 
              placeholder="Enter your Google Gemini API Key" 
              value={apiKey}
              onChange={saveApiKey}
            />
          </div>
        </div>
      </div>

      <div className="glass-card flex-1 flex flex-col overflow-hidden p-0">
        <div className="flex-1 p-6 overflow-y-auto" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {chat.map((msg, i) => (
            <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div style={{
                maxWidth: '75%',
                padding: '1rem',
                borderRadius: '12px',
                background: msg.sender === 'user' ? 'var(--accent-primary)' : 'rgba(0,0,0,0.3)',
                color: msg.sender === 'user' ? '#fff' : 'var(--text-main)',
                border: msg.sender === 'ai' ? '1px solid var(--border-subtle)' : 'none',
                borderTopRightRadius: msg.sender === 'user' ? 0 : '12px',
                borderTopLeftRadius: msg.sender === 'ai' ? 0 : '12px',
              }}>
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="p-4 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)', color: 'var(--text-muted)' }}>
                Analyzing patterns...
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t" style={{ borderColor: 'var(--border-subtle)', background: 'rgba(0,0,0,0.2)' }}>
          <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
            {[
              "Are there brute force patterns?",
              "Who accessed admin panel?",
              "What STRIDE threats are active?",
              "Recommend security improvements"
            ].map(q => (
              <button 
                key={q}
                onClick={() => handleQuickAction(q)}
                className="badge badge-purple"
                style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                {q}
              </button>
            ))}
          </div>
          
          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text" 
              className="form-input flex-1" 
              style={{ marginTop: 0 }}
              placeholder="Ask about a specific threat or log entry..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
              disabled={isTyping}
            />
            <button id="ai-submit-btn" type="submit" className="btn btn-primary" disabled={isTyping}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIAnalyst;
