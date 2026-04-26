const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Optimize Socket.io for raw speed and tiny payloads
const io = new Server(server, {
    pingInterval: 25000,
    pingTimeout: 60000,
});

// A simple health check so the free host doesn't kill our server
app.get('/', (req, res) => {
    res.send('Music Jam Global Relay is Online.');
});

io.on('connection', (socket) => {
    console.log(`[+] User connected: ${socket.id}`);

    // User joins a specific Jam Room
    socket.on('join_room', (roomCode) => {
        socket.join(roomCode);
        console.log(`User ${socket.id} joined room: ${roomCode}`);
    });

    // The Host sends playback data, we instantly blast it to everyone else in the room
    socket.on('host_update', (data) => {
        // data contains: roomCode, videoId, isPlaying, seekPosition, timestamp
        const room = data.roomCode;
        
        // Broadcast to everyone in the room EXCEPT the host who sent it
        socket.to(room).emit('sync_update', data);
    });

    socket.on('disconnect', () => {
        console.log(`[-] User disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Jam Server running on port ${PORT}`);
});
