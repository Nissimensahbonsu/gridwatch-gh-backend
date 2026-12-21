
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, checkAdmin } = require('../middleware/authMiddleware');
const bcrypt = require('bcrypt');

// REGISTER A NEW ADMIN
router.post('/register', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const { full_name, email, password, phone } = req.body;

        if (!full_name || !email || !password || !phone) {
            return res.status(400).json({
                message: 'Please provide all required fields'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, password_hash, phone, role)
            VALUES ($1, $2, $3, $4, 'admin')
            RETURNING user_id, full_name, email, phone, role`,
            [full_name, email, hashedPassword, phone]
        );

        res.status(201).json({
            message: 'Admin registration successful',
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'This email is already registered'
            });
        }

        res.status(500).json({
            message: 'Admin registration failed'
        });
    }
});


// ADMIN DASHBOARD
router.get('/dashboard', authenticateToken, checkAdmin, (req, res) => {
    res.status(200).json({
        message: 'Welcome to the GRIDWATCH GH Admin Dashboard',
        admin: req.user
    });
});


// UPDATE OUTAGE REPORT STATUS
router.patch('/reports/:reportId/status', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const { reportId } = req.params;
        const { status } = req.body;

        const validStatuses = ['reported', 'confirmed', 'resolved'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid outage status'
            });
        }

        const result = await pool.query(
            `UPDATE outage_reports
             SET status = $1
             WHERE report_id = $2
             RETURNING *`,
            [status, reportId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Outage report not found'
            });
        }

        res.status(200).json({
            message: 'Outage status updated successfully',
            report: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to update outage status'
        });
    }
});


// VIEW ADMIN STATISTICS
router.get('/statistics', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const users = await pool.query(
            'SELECT COUNT(*) FROM users'
        );

        const reports = await pool.query(
            'SELECT COUNT(*) FROM outage_reports'
        );

        const confirmed = await pool.query(
            "SELECT COUNT(*) FROM outage_reports WHERE status = 'confirmed'"
        );

        const resolved = await pool.query(
            "SELECT COUNT(*) FROM outage_reports WHERE status = 'resolved'"
        );

        res.status(200).json({
            totalUsers: Number(users.rows[0].count),
            totalReports: Number(reports.rows[0].count),
            confirmedReports: Number(confirmed.rows[0].count),
            resolvedReports: Number(resolved.rows[0].count)
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve dashboard statistics'
        });
    }
});


// PUBLISH SAFETY TIPS
router.post('/tips', authenticateToken, checkAdmin, async (req, res) => {
    try {
        const { title, content, category, region } = req.body;

        if (!title || !content || !category) {
            return res.status(400).json({
                message: 'Please fill in the required fields'
            });
        }

        const result = await pool.query(
            `INSERT INTO safety_tips
            (title, content, category, region)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [title, content, category, region || null]
        );

        res.status(201).json({
            message: 'Safety tip published successfully',
            tip: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to publish safety tip'
        });
    }
});

module.exports = router;
