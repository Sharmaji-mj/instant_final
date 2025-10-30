const WebSocket = require('ws');

function setupWebSocket(server) {
  const wss = new WebSocket.Server({ 
    server,
    path: '/ws'
  });

  const clients = new Set();

  wss.on('connection', (ws, req) => {
    const clientIp = req.socket.remoteAddress;
    console.log(`✅ New WebSocket connection from: ${clientIp}`);
    
    clients.add(ws);

    ws.send(JSON.stringify({
      type: 'connection',
      message: 'Connected to WebSocket server',
      timestamp: new Date().toISOString()
    }));

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        console.log('📨 Received:', data);

        switch (data.type) {
          case 'ping':
            ws.send(JSON.stringify({
              type: 'pong',
              timestamp: new Date().toISOString()
            }));
            break;
          default:
            ws.send(JSON.stringify({
              type: 'response',
              data: data,
              timestamp: new Date().toISOString()
            }));
        }
      } catch (error) {
        console.error('Error:', error);
      }
    });

    ws.on('close', () => {
      console.log('🔌 Client disconnected');
      clients.delete(ws);
    });
  });

  console.log('🔌 WebSocket server initialized on /ws');
  return wss;
}

module.exports = setupWebSocket;