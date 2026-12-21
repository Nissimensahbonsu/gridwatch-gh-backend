
const express = require('express');
const router = express.Router();
const pool = require('../db');

// this route allows users to view all safety tips
router.get('/', async (req, res) => {
    try {
        const { category, region } = req.query;

        let query = `SELECT * FROM safety_tips WHERE 1=1`;
        const values = [];

        // this route allows users to filter safety tips by category
        if (category) {
            values.push(category);
            query += ` AND category = $${values.length}`;
        }

        // this route allows users to filter safety tips by region
        if (region) {
            values.push(region);
            query += ` AND (region = $${values.length} OR region IS NULL)`;
        }

        query += ` ORDER BY created_at DESC`;

        const result = await pool.query(query, values);

        res.status(200).json({
            message: 'Safety tips retrieved successfully',
            tips: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve safety tips'
        });
    }
});

module.exports = router;
