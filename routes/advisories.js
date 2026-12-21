
const express = require('express');
const router = express.Router();
const pool = require('../db');

const {
    authenticateToken,
    checkAdmin
} = require('../middleware/authMiddleware');

// Admin publishes an advisory
router.post('/', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const { title, message, region } = req.body;

        if (!title || !title.trim() || !message || !message.trim()) {
            return res.status(400).json({
                message: 'Please provide a title and message'
            });
        }

        const result = await pool.query(
            `INSERT INTO advisories
            (admin_id, title, message, region)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                req.user.user_id,
                title.trim(),
                message.trim(),
                region ? region.trim() : null
            ]
        );

        res.status(201).json({
            message: 'Advisory published successfully',
            advisory: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to publish advisory'
        });
    }
});


// View published advisories
router.get('/', async (req, res) => {
    try {
        const { region } = req.query;

        let query = `
            SELECT *
            FROM advisories
            WHERE 1=1
        `;

        const values = [];

        if (region) {
            values.push(region);
            query += ` AND (region = $${values.length} OR region IS NULL)`;
        }

        query += ` ORDER BY created_at DESC`;

        const result = await pool.query(query, values);

        res.status(200).json({
            message: 'Advisories retrieved successfully',
            advisories: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve advisories'
        });
    }
});

module.exports = router;
