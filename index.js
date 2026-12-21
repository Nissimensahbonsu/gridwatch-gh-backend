require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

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
             SELECT $1::VARCHAR(150), $2::TEXT, $3::VARCHAR(100)
             WHERE NOT EXISTS (
                 SELECT 1
                 FROM safety_tips
                 WHERE title = $1::VARCHAR(150)
                   AND category = $3::VARCHAR(100)
             )`,
            [tip.title, tip.content, tip.category]
        );
    }
}

async function initializeDatabase() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        try {
            await client.query(
                "SELECT pg_advisory_xact_lock(hashtext('gridwatch-gh-schema-initialization'))"
            );
            const schema = fs.readFileSync(
                path.join(__dirname, 'database', 'schema.sql'),
                'utf8'
            );
            await client.query(schema);
            await seedDefaultSafetyTips(client);
            await client.query('COMMIT');
            console.log('Database schema is ready.');
            console.log('Default safety tips are available.');
        } catch (error) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Database rollback error:', rollbackError.message);
            }
            throw error;
        }
    } finally {
        client.release();
    }
}

const databaseReady = initializeDatabase();
databaseReady.catch(error => {
    console.error('Database initialization error:', error.message);
});

app.get('/api/health', async (req, res) => {
    try {
        await databaseReady;
        await pool.query('SELECT 1');
        res.status(200).json({ status: 'ok', database: 'connected' });
    } catch (error) {
        res.status(503).json({ status: 'error', database: 'unavailable' });
    }
});

app.use('/api', (req, res, next) => {
    databaseReady
        .then(() => next())
        .catch(() => {
            res.status(503).json({ message: 'Database initialization failed' });
        });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/confirmation', require('./routes/confirmation'));
app.use('/api/bookmarks', require('./routes/bookmarks'));
app.use('/api/summary', require('./routes/summary'));
app.use('/api/tips', require('./routes/tips'));
app.use('/api/advisories', require('./routes/advisories'));

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('Welcome to GridWatch Gh API!');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
