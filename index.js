const express = require('express');
const cors = require('cors');
const pool = require('./db');

require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const reportRoutes = require('./routes/reports');
const confirmationRoutes = require('./routes/confirmation');
const bookmarksRoutes = require('./routes/bookmarks');
const summaryRoutes = require('./routes/summary');
const tipsRoutes = require('./routes/tips');
const advisoriesRoutes = require('./routes/advisories');



app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/confirmation', confirmationRoutes);
app.use('/api/bookmarks', bookmarksRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api/tips', tipsRoutes);
app.use('/api/advisories', advisoriesRoutes);

const PORT = process.env.PORT || 3000;

pool.connect()
    .then(client => {
        console.log('Connected to PostgreSQL successfully!');
        client.release();
    })
    .catch(error => {
        console.error('Database connection error:', error.message);
    });

app.get('/', (req, res) => {
    res.send('Welcome to GridWatch Gh API!');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});