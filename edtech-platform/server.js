const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

const app = express();

// Body parser
app.use(express.json());
app.use(cors());

// Mount routers
const authRoutes = require('./backend/routes/authRoutes');
const courseRoutes = require('./backend/routes/courseRoutes');
const studentRoutes = require('./backend/routes/studentRoutes');
const quizRoutes = require('./backend/routes/quizRoutes');
const paymentRoutes = require('./backend/routes/paymentRoutes');
const certificateRoutes = require('./backend/routes/certificateRoutes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/quizzes', quizRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/certificates', certificateRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(Server running on port ));
