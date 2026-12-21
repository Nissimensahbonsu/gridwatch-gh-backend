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

const defaultSafetyTips = [
    {
        title: 'Stay Clear of Fallen Power Lines',
        content: 'Treat every fallen power line as live. Stay well away, warn others not to approach, and contact your electricity provider or emergency services.',
        category: 'Electrical Safety'
    },
    {
        title: 'Use Generators Outdoors',
        content: 'Run fuel-powered generators outdoors and away from doors, windows, and vents. Never use one indoors, in a garage, or in an enclosed space.',
        category: 'Emergency'
    },
    {
        title: 'Unplug Appliances During Outages',
        content: 'Unplug sensitive electronics during an outage. After power returns, wait a few minutes before reconnecting them.',
        category: 'Power Outage'
    }
];

async function seedDefaultSafetyTips(client) {
    for (const tip of defaultSafetyTips) {
        await client.query(
            `INSERT INTO safety_tips (title, content, category)
             SELECT $1, $2, $3
             WHERE NOT EXISTS (
                 SELECT 1
                 FROM safety_tips
                 WHERE title = $1 AND category = $3
             )`,
            [tip.title, tip.content, tip.category]
        );
    }
}

pool.connect()
    .then(async client => {
        try {
            await seedDefaultSafetyTips(client);
            console.log('Connected to PostgreSQL successfully!');
            console.log('Default safety tips are available.');
        } finally {
            client.release();
        }
    })
    .catch(error => {
        console.error('Database initialization error:', error.message);
    });

app.get('/', (req, res) => {
    res.send('Welcome to GridWatch Gh API!');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});