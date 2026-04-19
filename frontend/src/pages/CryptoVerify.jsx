import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Key, FileSignature, CheckCircle, XCircle, Save, Database } from 'lucide-react';

const CryptoVerify = () => {
  const { user } = useContext(AuthContext);
  const [keyPair, setKeyPair] = useState(null);
  const [publicKeyStr, setPublicKeyStr] = useState('');
  const [privateKeyStr, setPrivateKeyStr] = useState('');
  const [signature, setSignature] = useState('');
  const [verifyStatus, setVerifyStatus] = useState(null);
  const [savedProofs, setSavedProofs] = useState([]);
  
  const receiptData = {
    title: "OLMS LIBRARY — BORROWING RECEIPT",
    book: "Clean Code by Robert Martin",
    borrower: user?.email || "unknown",
    date: new Date().toISOString().split('T')[0],
    due: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    txId: "TX-" + Math.random().toString(36).substring(2, 10).toUpperCase()
  };

  const [tamperedReceipt, setTamperedReceipt] = useState({...receiptData});

  const arrayBufferToBase64 = (buffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const generateKeys = async () => {
    try {
      const kp = await window.crypto.subtle.generateKey(
        { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
        true, ["sign", "verify"]
      );
      setKeyPair(kp);

      const pubBuffer = await window.crypto.subtle.exportKey("spki", kp.publicKey);
      const privBuffer = await window.crypto.subtle.exportKey("pkcs8", kp.privateKey);
      
      setPublicKeyStr(`-----BEGIN PUBLIC KEY-----\n${arrayBufferToBase64(pubBuffer).match(/.{1,60}/g).join('\n')}\n-----END PUBLIC KEY-----`);
      setPrivateKeyStr(`-----BEGIN PRIVATE KEY-----\n${arrayBufferToBase64(privBuffer).match(/.{1,60}/g).join('\n')}\n-----END PRIVATE KEY-----`);
      setSignature('');
      setVerifyStatus(null);
    } catch (e) { console.error(e); }
  };

  const signReceipt = async () => {
    if (!keyPair) return;
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(receiptData));
    
    const sigBuffer = await window.crypto.subtle.sign("RSASSA-PKCS1-v1_5", keyPair.privateKey, data);
    setSignature(arrayBufferToBase64(sigBuffer));
    setVerifyStatus(null);
    setTamperedReceipt({...receiptData}); // reset tamper state
  };

  const verifySignature = async (dataToVerify, isTampered) => {
    if (!keyPair || !signature) return;
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(JSON.stringify(dataToVerify));
      
      const binaryString = window.atob(signature);
      const sigBytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) sigBytes[i] = binaryString.charCodeAt(i);

      const isValid = await window.crypto.subtle.verify("RSASSA-PKCS1-v1_5", keyPair.publicKey, sigBytes, data);
      setVerifyStatus(isValid ? 'VALID' : 'INVALID');
    } catch (e) {
      setVerifyStatus('INVALID');
    }
  };

  const tamperAndVerify = () => {
    const tampered = { ...receiptData, due: "2099-12-31" };
    setTamperedReceipt(tampered);
    verifySignature(tampered, true);
  };

  const storeProof = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/crypto/store-proof', {
        receiptData, signature, publicKey: publicKeyStr
      }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Proof stored in MongoDB securely!');
      fetchProofs();
    } catch (e) { console.error(e); }
  };

  const fetchProofs = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/crypto/proofs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedProofs(res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchProofs(); }, []);

  return (
    <div className="fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Key size={28} className="text-warning" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>Cryptographic Verification</h2>
      </div>
      <p className="text-muted mb-8">Demonstrating Non-Repudiation using RSA-2048 Digital Signatures (Web Crypto API).</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Step 1: Keys */}
        <div className="glass-card p-6">
          <h4 className="text-white mb-4">Step 1 — Generate Identity</h4>
          <button className="btn btn-primary mb-4" onClick={generateKeys}>Generate RSA Key Pair</button>
          
          {publicKeyStr && (
            <div className="mb-4">
              <span className="badge badge-green mb-2">Public Key</span>
              <div className="code-block" style={{ maxHeight: '100px' }}>{publicKeyStr}</div>
            </div>
          )}
          {privateKeyStr && (
            <div>
              <span className="badge badge-red mb-2">Private Key (Secret)</span>
              <div className="code-block" style={{ maxHeight: '100px', borderColor: 'rgba(239,68,68,0.3)' }}>{privateKeyStr}</div>
            </div>
          )}
        </div>

        {/* Step 2: Sign */}
        <div className="glass-card p-6">
          <h4 className="text-white mb-4">Step 2 — Sign Receipt</h4>
          <div className="p-4 rounded mb-4 font-mono text-sm" style={{ background: '#111', border: '1px solid #333' }}>
            {Object.entries(receiptData).map(([k,v]) => <div key={k}><span className="text-muted">{k}:</span> <span className="text-info">{v}</span></div>)}
          </div>
          <button className="btn btn-warning mb-4" disabled={!keyPair} onClick={signReceipt}>
            <FileSignature size={18} /> Digitally Sign Receipt
          </button>
          
          {signature && (
            <div>
              <span className="badge badge-purple mb-2">Digital Signature (SHA-256 with RSA)</span>
              <div className="code-block" style={{ maxHeight: '100px', borderColor: 'rgba(139,92,246,0.3)', wordBreak: 'break-all', whiteSpace: 'normal' }}>
                {signature}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step 3: Verify */}
      <div className="glass-card p-6 mb-6">
        <h4 className="text-white mb-4">Step 3 — Verify & Prove Non-Repudiation</h4>
        <div className="flex gap-4 mb-4">
          <button className="btn btn-success" disabled={!signature} onClick={() => verifySignature(receiptData, false)}>
            <CheckCircle size={18} /> Verify Original Signature
          </button>
          <button className="btn btn-danger" disabled={!signature} onClick={tamperAndVerify}>
            <XCircle size={18} /> Tamper & Verify
          </button>
        </div>

        {verifyStatus === 'VALID' && (
          <div className="p-4 rounded border border-success bg-dark flex items-start gap-3">
            <CheckCircle className="text-success mt-1" />
            <div>
              <h5 className="text-success m-0">Signature VALID</h5>
              <p className="text-muted text-sm m-0 mt-1">Mathematically proven. The user CANNOT deny signing this exact receipt data.</p>
            </div>
          </div>
        )}

        {verifyStatus === 'INVALID' && (
          <div className="p-4 rounded border border-danger bg-dark flex items-start gap-3">
            <XCircle className="text-danger mt-1" />
            <div>
              <h5 className="text-danger m-0">Signature INVALID</h5>
              <p className="text-muted text-sm m-0 mt-1">Verification failed! The receipt data has been tampered with or the signature is forged.</p>
              <div className="mt-2 text-xs font-mono text-warning">
                Tampered Date: {tamperedReceipt.due} (Expected: {receiptData.due})
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Step 4: Server Storage */}
      <div className="glass-card p-6">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-white m-0">Step 4 — Immutable Server Proof</h4>
          <button className="btn btn-primary" disabled={!signature} onClick={storeProof}>
            <Save size={18} /> Store Proof on Server
          </button>
        </div>
        
        {savedProofs.length > 0 && (
          <table className="w-full text-sm">
            <thead style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <tr>
                <th className="pb-2 text-muted font-normal text-left">Timestamp</th>
                <th className="pb-2 text-muted font-normal text-left">Transaction ID</th>
                <th className="pb-2 text-muted font-normal text-left">User</th>
                <th className="pb-2 text-muted font-normal text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {savedProofs.map(p => (
                <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td className="py-2">{new Date(p.timestamp).toLocaleString()}</td>
                  <td className="py-2 text-info font-mono">{p.receiptData.txId}</td>
                  <td className="py-2">{p.receiptData.borrower}</td>
                  <td className="py-2"><span className="badge badge-green">Stored</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CryptoVerify;
