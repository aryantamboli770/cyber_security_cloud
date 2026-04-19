const attackDetector = (req, res, next) => {
  // We only care about tracking events globally if emitAttackEvent exists
  if (!global.emitAttackEvent) return next();

  // In-memory brute force tracker (IP -> { count, startTime })
  if (!global.ipRequestCounts) global.ipRequestCounts = new Map();

  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  
  // Clean up old IP tracker data
  if (global.ipRequestCounts.has(ip)) {
    const tracker = global.ipRequestCounts.get(ip);
    if (now - tracker.startTime > 60000) { // reset after 60s
      tracker.count = 1;
      tracker.startTime = now;
    } else {
      tracker.count += 1;
    }
  } else {
    global.ipRequestCounts.set(ip, { count: 1, startTime: now });
  }

  // Combine query strings and body for scanning
  const payloadStr = JSON.stringify({ ...req.body, ...req.query });
  
  let threatType = 'Normal';
  let isAttack = false;

  // Detection Patterns
  if (/'|OR 1=1|UNION SELECT|DROP TABLE/i.test(payloadStr)) {
    threatType = 'SQLi';
    isAttack = true;
  } else if (/\$gt|\$ne|\$where|\$regex/i.test(payloadStr)) {
    threatType = 'NoSQLi';
    isAttack = true;
  } else if (/<script|javascript:|onerror=/i.test(payloadStr)) {
    threatType = 'XSS';
    isAttack = true;
  } else if (/\.\.\//g.test(req.originalUrl)) {
    threatType = 'PathTraversal';
    isAttack = true;
  } else if (global.ipRequestCounts.get(ip).count > 5) {
    threatType = 'BruteForce/DoS';
    isAttack = true;
  } else if (req.originalUrl.includes('admin') && !req.user?.role === 'admin') {
     // Naive privilege escalation attempt detection
     threatType = 'PrivEsc';
     isAttack = true;
  }

  // Intercept the response to check the final status code
  const originalSend = res.send;
  res.send = function (data) {
    // Restore original
    res.send = originalSend;
    
    const isBlocked = res.statusCode >= 400;
    
    // Determine overall event type
    let eventType = 'ALLOWED';
    if (isBlocked) eventType = 'BLOCKED';
    if (isAttack) eventType = 'ATTACK_DETECTED';

    // We don't want to spam normal allowed requests unless they are attacks or we just want full telemetry
    // For visual impact, we emit all requests so the map shows normal traffic vs attacks.
    const eventData = {
      type: eventType,
      threat: threatType,
      endpoint: req.originalUrl,
      ip: ip,
      userId: req.user ? req.user._id : 'anonymous',
      statusCode: res.statusCode,
      timestamp: new Date().toISOString(),
      payload: payloadStr.substring(0, 100),
      blocked: isBlocked
    };

    global.emitAttackEvent(eventData);

    return res.send(data);
  };

  next();
};

module.exports = attackDetector;
