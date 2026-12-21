const express = require('express');
const router = express.Router();
const pool = require('../db');

// View outage summary by area
router.get('/', async (req, res) => {
    try {
        const { region, district, community } = req.query;

        let query = `
            SELECT
                region,
                district,
                community,
                COUNT(*) AS total_reports,
                COUNT(*) FILTER (WHERE status = 'reported') AS reported,
                COUNT(*) FILTER (WHERE status = 'confirmed') AS confirmed,
                COUNT(*) FILTER (WHERE status = 'resolved') AS resolved
            FROM outage_reports
            WHERE 1=1
        `;

        const values = [];

        if (region) {
            values.push(region);
            query += ` AND region = $${values.length}`;
        }

        if (district) {
            values.push(district);
            query += ` AND district = $${values.length}`;
        }

        if (community) {
            values.push(community);
            query += ` AND community = $${values.length}`;
        }

        query += `
            GROUP BY region, district, community
            ORDER BY total_reports DESC
        `;

        const result = await pool.query(query, values);

        res.status(200).json({
            message: 'Area summary retrieved successfully',
            summaries: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve area summary'
        });
    }
});

module.exports = router;