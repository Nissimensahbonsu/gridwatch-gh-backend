
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// Users can submit outage reports
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { region, district, community, description, outage_start } = req.body;

        if (!region || !district || !community || !description) {
            return res.status(400).json({
                message: 'Please provide the region, district, community and description'
            });
        }

        const result = await pool.query(
            `INSERT INTO outage_reports
            (user_id, region, district, community, description, outage_start)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                req.user.user_id,
                region,
                district,
                community,
                description,
                outage_start || null
            ]
        );

        res.status(201).json({
            message: 'Outage report submitted successfully',
            report: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to submit outage report'
        });
    }
});

// this route allows users to view outage reports
router.get('/', async (req, res) => {
    try {
        const { region, district, community, status, search } = req.query;

        let query = `
            SELECT outage_reports.*,
                   COUNT(report_confirmations.confirmation_id)::int AS confirmation_count
            FROM outage_reports
            LEFT JOIN report_confirmations
                ON report_confirmations.report_id = outage_reports.report_id
            WHERE 1=1
        `;
        const values = [];

        if (region) {
            values.push(region);
            query += ` AND outage_reports.region = $${values.length}`;
        }

        if (district) {
            values.push(district);
            query += ` AND outage_reports.district = $${values.length}`;
        }

        if (community) {
            values.push(community);
            query += ` AND outage_reports.community = $${values.length}`;
        }

        if (status) {
            values.push(status);
            query += ` AND outage_reports.status = $${values.length}`;
        }

        if (search) {
            values.push(`%${search}%`);
            query += ` AND (
                outage_reports.region ILIKE $${values.length}
                OR outage_reports.district ILIKE $${values.length}
                OR outage_reports.community ILIKE $${values.length}
                OR outage_reports.description ILIKE $${values.length}
            )`;
        }

        query += `
            GROUP BY outage_reports.report_id
            ORDER BY outage_reports.created_at DESC
        `;

        const result = await pool.query(query, values);

        res.status(200).json({
            message: 'Outage reports retrieved successfully',
            reports: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve outage reports'
        });
    }
});

module.exports = router;
