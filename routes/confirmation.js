
const express = require('express');
const router = express.Router();
const pool = require('../db');

const { authenticateToken } = require('../middleware/authMiddleware');

// Confirm an outage report
router.post('/:reportId', authenticateToken, async (req, res) => {
    try {
        const reportId = Number(req.params.reportId);
        const userId = req.user.user_id;

        // Check whether the report ID is valid
        if (!Number.isInteger(reportId) || reportId <= 0) {
            return res.status(400).json({
                message: 'Invalid report ID'
            });
        }

        // Check whether the report exists
        const reportResult = await pool.query(
            `SELECT report_id, user_id
             FROM outage_reports
             WHERE report_id = $1`,
            [reportId]
        );

        if (reportResult.rows.length === 0) {
            return res.status(404).json({
                message: 'Outage report not found'
            });
        }

        if (Number(reportResult.rows[0].user_id) === Number(userId)) {
            return res.status(403).json({
                message: 'You cannot confirm your own outage report'
            });
        }

        // Save the user's confirmation
        await pool.query(
            `INSERT INTO report_confirmations (report_id, user_id)
             VALUES ($1, $2)`,
            [reportId, userId]
        );

        res.status(201).json({
            message: 'Outage report confirmed successfully'
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'You have already confirmed this outage report'
            });
        }

        if (error.code === '23503') {
            return res.status(409).json({
                message: 'Your account or this outage report is no longer available. Please log in again.'
            });
        }

        if (error.code === '42P01') {
            return res.status(503).json({
                message: 'Confirmation storage is not set up. Apply database/schema.sql and try again.'
            });
        }

        res.status(500).json({
            message: 'Failed to confirm outage report'
        });
    }
});

module.exports = router;
