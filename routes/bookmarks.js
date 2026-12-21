
const express = require('express');
const router = express.Router();
const pool = require('../db');

const { authenticateToken } = require('../middleware/authMiddleware');

// this route allows users to bookmark a safety tip
router.post('/:tipId', authenticateToken, async (req, res) => {
    try {
        // this line obtains the tipId from the request parameters and the userId from the authenticated user
        const { tipId } = req.params;
        const userId = req.user.user_id;

        //this route checks if the tipId is a valid positive integer
        if (!Number.isInteger(Number(tipId)) || Number(tipId) <= 0) {
            return res.status(400).json({
                message: 'Invalid safety tip ID'
            });
        }

        // Check whether the safety tip exists
        const tip = await pool.query(
            'SELECT * FROM safety_tips WHERE tip_id = $1',
            [tipId]
        );

        if (tip.rows.length === 0) {
            return res.status(404).json({
                message: 'Safety tip not found'
            });
        }

        // Save the bookmark
        const result = await pool.query(
            `INSERT INTO bookmarks (user_id, tip_id)
             VALUES ($1, $2)
             RETURNING *`,
            [userId, tipId]
        );

        res.status(201).json({
            message: 'Safety tip bookmarked successfully',
            bookmark: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'You have already bookmarked this tip'
            });
        }

        res.status(500).json({
            message: 'Failed to bookmark safety tip'
        });
    }
});


// this route allows users to view their bookmarked safety tips
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;

        const result = await pool.query(
            `SELECT safety_tips.*
             FROM bookmarks
             JOIN safety_tips
             ON bookmarks.tip_id = safety_tips.tip_id
             WHERE bookmarks.user_id = $1
             ORDER BY bookmarks.created_at DESC`,
            [userId]
        );

        res.status(200).json({
            message: 'Bookmarked safety tips retrieved successfully',
            bookmarks: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve bookmarked safety tips'
        });
    }
});

module.exports = router;
