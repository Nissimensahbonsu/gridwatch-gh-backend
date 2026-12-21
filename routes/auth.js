// ROUTE FOR THE REGULAR USER

const express = require('express');
const router = express.Router();
const pool = require('../db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { authenticateToken } = require('../middleware/authMiddleware');


router.post('/register', async (req, res) => {
    try {
        const { full_name, email, password, phone, region, district, community } = req.body;

        // Check required fields
        if (!full_name || !email || !password || !phone || !region || !district) {
            return res.status(400).json({
                message: 'Please provide your name, email, password, phone number, region, and district'
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save the user in the database
        const result = await pool.query(
            `INSERT INTO users
            (full_name, email, password_hash, phone, region, district, community)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING user_id, full_name, email, phone, region, district, community, role`,
            [full_name, email, hashedPassword, phone, region, district, community]
        );

        res.status(201).json({
            message: 'Registration successful',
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
            message: 'Registration failed'
        });
    }
});



// User login route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if email and password were provided
        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide your email and password'
            });
        }

        // Find user in the database
        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const user = result.rows[0];

        // Compare entered password with stored password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                user_id: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: 'Login successful',
            token: token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Login failed'
        });
    }
});

router.patch('/password', authenticateToken, async (req, res) => {
    try {
        const { current_password, new_password } = req.body;

        if (
            typeof current_password !== 'string' ||
            typeof new_password !== 'string' ||
            new_password.length < 8 ||
            Buffer.byteLength(new_password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Provide your current password and a new password between 8 and 72 bytes'
            });
        }

        if (current_password === new_password) {
            return res.status(400).json({
                message: 'Your new password must be different from your current password'
            });
        }

        const userResult = await pool.query(
            'SELECT password_hash FROM users WHERE user_id = $1',
            [req.user.user_id]
        );

        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User account not found' });
        }

        const passwordMatches = await bcrypt.compare(
            current_password,
            userResult.rows[0].password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        const passwordHash = await bcrypt.hash(new_password, 10);
        await pool.query(
            'UPDATE users SET password_hash = $1 WHERE user_id = $2',
            [passwordHash, req.user.user_id]
        );

        res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to change password' });
    }
});

router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT user_id, full_name, email, phone, region, district, community, role
             FROM users
             WHERE user_id = $1`,
            [req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User profile not found' });
        }

        res.status(200).json({ user: result.rows[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to retrieve user profile' });
    }
});

router.patch('/profile', authenticateToken, async (req, res) => {
    try {
        const editableFields = ['full_name', 'email', 'phone', 'region', 'district', 'community'];
        const updates = Object.entries(req.body || {}).filter(function (entry) {
            return editableFields.includes(entry[0]);
        });

        if (updates.length === 0 || updates.some(function (entry) {
            return typeof entry[1] !== 'string' || entry[1].trim() === '';
        })) {
            return res.status(400).json({
                message: 'Provide at least one editable profile field with a non-empty value'
            });
        }

        const emailUpdate = updates.find(function (entry) {
            return entry[0] === 'email';
        });
        if (emailUpdate && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailUpdate[1].trim())) {
            return res.status(400).json({ message: 'Please provide a valid email address' });
        }

        const assignments = updates.map(function (entry, index) {
            return entry[0] + ' = $' + (index + 2);
        });
        const values = [req.user.user_id].concat(updates.map(function (entry) {
            return entry[1].trim();
        }));

        const result = await pool.query(
            `UPDATE users
             SET ${assignments.join(', ')}
             WHERE user_id = $1
             RETURNING user_id, full_name, email, phone, region, district, community, role`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User profile not found' });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            user: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        if (error.code === '23505') {
            return res.status(409).json({
                message: 'That email address is already registered'
            });
        }
        res.status(500).json({ message: 'Failed to update user profile' });
    }
});

module.exports = router;