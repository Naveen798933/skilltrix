require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

// Initialize app
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust for production security
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files for uploads/certificates if needed
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
app.use('/certificates', express.static(path.join(__dirname, '../certificates/generated')));

// Mount API Routes (To be implemented)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/certificates', require('./routes/certificateRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));

// Basic health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'SkillTrix API is running seamlessly.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// --- SOCKET.IO REAL-TIME LOGIC ---
const connectedUsers = new Map();
let activePoll = null;

io.on('connection', (socket) => {
    console.log(`New connection: ${socket.id}`);

    // --- Presence ---
    socket.on('user_join', (userData) => {
        // userData: { name, uid, role }
        connectedUsers.set(socket.id, { ...userData, socketId: socket.id, lastSeen: Date.now() });
        // Broadcast updated presence map
        io.emit('presence_update', Array.from(connectedUsers.values()));
        
        // Send current poll if exists
        if(activePoll) {
            socket.emit('poll_sync', activePoll);
        }
    });

    socket.on('disconnect', () => {
        connectedUsers.delete(socket.id);
        io.emit('presence_update', Array.from(connectedUsers.values()));
        console.log(`Disconnected: ${socket.id}`);
    });

    // --- Live Whiteboard ---
    socket.on('draw_line', (data) => {
        socket.broadcast.emit('draw_line', data);
    });

    socket.on('clear_board', () => {
        socket.broadcast.emit('clear_board');
    });

    // --- Live Polling ---
    socket.on('launch_poll', (pollData) => {
        activePoll = pollData;
        io.emit('poll_sync', activePoll);
    });

    socket.on('close_poll', () => {
        activePoll = null;
        io.emit('poll_sync', null);
    });

    socket.on('vote_poll', (optionIndex) => {
        if (activePoll && activePoll.options[optionIndex]) {
            activePoll.options[optionIndex].votes += 1;
            io.emit('poll_sync', activePoll); // broadcast updated results
        }
    });

    // --- Direct Messaging ---
    socket.on('private_message', (msgData) => {
        // msgData: { senderId, targetName/Id, text, time }
        // Broadcast to everyone for simplicity in this demo, front-end filters by ID.
        // In a true prod app, we would look up the specific socket.id of the target and `socket.to(id).emit()`
        io.emit('private_message', msgData);
    });
});

// Start Server
server.listen(PORT, () => {
    console.log(`SkillTrix API & WebSockets running on port ${PORT}`);
});
