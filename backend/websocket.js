const { Server } = require('socket.io');

function initWebSocket(server) {
  const io = new Server(server, { 
    cors: { origin: "*", methods: ["GET", "POST", "PUT", "DELETE"] } 
  });

  const eventBuffer = [];

  global.emitAttackEvent = (eventData) => {
    const event = { ...eventData, id: Date.now() };
    eventBuffer.push(event);
    if (eventBuffer.length > 50) eventBuffer.shift();
    io.emit('attack_event', event);
  };

  io.on('connection', (socket) => {
    console.log('Client connected to WebSocket for Live Attack Map');
    // Send history of last 10 events immediately upon connection
    const history = eventBuffer.slice(-10);
    history.forEach(ev => socket.emit('attack_event', ev));

    socket.on('disconnect', () => {
      console.log('Client disconnected from WebSocket');
    });
  });
}

module.exports = { initWebSocket };
