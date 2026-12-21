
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

router.patch('/:advisoryId', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const advisoryId = Number(req.params.advisoryId);
        const body = req.body || {};
        const updates = [];

        if (!Number.isInteger(advisoryId) || advisoryId <= 0) {
            return res.status(400).json({ message: 'Invalid advisory ID' });
        }

        if (Object.prototype.hasOwnProperty.call(body, 'title')) {
            if (
                typeof body.title !== 'string' ||
                !body.title.trim() ||
                body.title.trim().length > 150
            ) {
                return res.status(400).json({ message: 'Provide a valid advisory title' });
            }
            updates.push(['title', body.title.trim()]);
        }

        if (Object.prototype.hasOwnProperty.call(body, 'message')) {
            if (typeof body.message !== 'string' || !body.message.trim()) {
                return res.status(400).json({ message: 'Provide a valid advisory message' });
            }
            updates.push(['message', body.message.trim()]);
        }

        if (Object.prototype.hasOwnProperty.call(body, 'region')) {
            if (body.region !== null && typeof body.region !== 'string') {
                return res.status(400).json({ message: 'Provide a valid advisory region' });
            }
            updates.push(['region', typeof body.region === 'string' ? body.region.trim() || null : null]);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                message: 'Provide a title, message or region to update'
            });
        }

        const values = updates.map(update => update[1]);
        values.push(advisoryId);
        const assignments = updates.map((update, index) => {
            return update[0] + ' = $' + (index + 1);
        });

        const result = await pool.query(
            `UPDATE advisories
             SET ${assignments.join(', ')}
             WHERE advisory_id = $${values.length}
             RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Advisory not found' });
        }

        res.status(200).json({
            message: 'Advisory updated successfully',
            advisory: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to update advisory' });
    }
});

router.delete('/:advisoryId', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const advisoryId = Number(req.params.advisoryId);

        if (!Number.isInteger(advisoryId) || advisoryId <= 0) {
            return res.status(400).json({ message: 'Invalid advisory ID' });
        }

        const result = await pool.query(
            'DELETE FROM advisories WHERE advisory_id = $1 RETURNING advisory_id',
            [advisoryId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Advisory not found' });
        }

        res.status(200).json({ message: 'Advisory deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to delete advisory' });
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
