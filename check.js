const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const LRU = require('lru-cache'); // Assuming you use lru-cache

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

const FPS = 30;
const wCap = new cv.VideoCapture(0);
const frameCache = new LRU({ max: 10 }); // Cache for 10 frames

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

setInterval(async () => {
  const frame = wCap.read();
  const frameKey = frame.toString(); // Generate a unique key for the frame

  // Check if frame is already in cache
  if (!frameCache.has(frameKey)) {
    const image = cv.imencode('.png', frame).toString('base64');
    frameCache.set(frameKey, image);
  }

  const cachedImage = frameCache.get(frameKey);
  if (cachedImage) {
    io.emit('image', cachedImage);
  }
}, 1000 / FPS);

server.listen(3000, () => {
  console.log('Server is running on port 3000');
});