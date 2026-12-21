process.env.JWT_SECRET = 'gridwatch-test-secret';

const assert = require('node:assert/strict');
const { once } = require('node:events');
const express = require('express');
const { test } = require('node:test');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const reportRoutes = require('../routes/reports');
const confirmationRoutes = require('../routes/confirmation');

async function withMockQuery(mockQuery, callback) {
    const originalQuery = pool.query;
    pool.query = mockQuery;

    try {
        return await callback();
    } finally {
        pool.query = originalQuery;
    }
}

test('authenticated report and confirmation routes', async function(t) {
    const app = express();
    app.use(express.json());
    app.use('/api/reports', reportRoutes);
    app.use('/api/confirmation', confirmationRoutes);

    const server = app.listen(0);
    await once(server, 'listening');

    const origin = 'http://127.0.0.1:' + server.address().port;
    const token = jwt.sign({ user_id: 7, role: 'user' }, process.env.JWT_SECRET);
    const authorization = { Authorization: 'Bearer ' + token };

    t.after(async function() {
        await new Promise(function(resolve, reject) {
            server.close(function(error) {
                if (error) reject(error);
                else resolve();
            });
        });
        await pool.end();
    });

    await t.test('rejects unauthenticated report submission', async function() {
        const response = await fetch(origin + '/api/reports', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });

        assert.equal(response.status, 401);
    });

    await t.test('validates required report fields before querying', async function() {
        let queryCount = 0;

        const response = await withMockQuery(async function() {
            queryCount += 1;
            return { rows: [] };
        }, function() {
            return fetch(origin + '/api/reports', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authorization
                },
                body: JSON.stringify({ region: 'Ashanti' })
            });
        });

        assert.equal(response.status, 400);
        assert.equal(queryCount, 0);
    });

    await t.test('stores a valid outage report', async function() {
        let queryText;
        let queryValues;

        const response = await withMockQuery(async function(text, values) {
            queryText = text;
            queryValues = values;
            return {
                rows: [{
                    report_id: 31,
                    user_id: 7,
                    region: 'Ashanti',
                    district: 'Kumasi',
                    community: 'Adum',
                    description: 'Power outage',
                    outage_start: null,
                    status: 'reported'
                }]
            };
        }, function() {
            return fetch(origin + '/api/reports', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authorization
                },
                body: JSON.stringify({
                    region: 'Ashanti',
                    district: 'Kumasi',
                    community: 'Adum',
                    description: 'Power outage'
                })
            });
        });

        const data = await response.json();
        assert.equal(response.status, 201);
        assert.equal(data.report.report_id, 31);
        assert.match(queryText, /INSERT INTO outage_reports/);
        assert.deepEqual(queryValues, [7, 'Ashanti', 'Kumasi', 'Adum', 'Power outage', null]);
    });

    await t.test('does not insert a confirmation for a missing report', async function() {
        const response = await withMockQuery(async function(text) {
            assert.match(text, /SELECT report_id/);
            return { rows: [] };
        }, function() {
            return fetch(origin + '/api/confirmation/999', {
                method: 'POST',
                headers: authorization
            });
        });

        const data = await response.json();
        assert.equal(response.status, 404);
        assert.equal(data.message, 'Outage report not found');
    });

    await t.test('stores a valid confirmation', async function() {
        const statements = [];

        const response = await withMockQuery(async function(text) {
            statements.push(text);
            return text.includes('SELECT report_id')
                ? { rows: [{ report_id: 31 }] }
                : { rows: [{ confirmation_id: 6 }] };
        }, function() {
            return fetch(origin + '/api/confirmation/31', {
                method: 'POST',
                headers: authorization
            });
        });

        const data = await response.json();
        assert.equal(response.status, 201);
        assert.equal(data.message, 'Outage report confirmed successfully');
        assert.match(statements[1], /INSERT INTO report_confirmations/);
    });

    await t.test('returns a conflict for a duplicate confirmation', async function() {
        let queryCount = 0;

        const response = await withMockQuery(async function(text) {
            queryCount += 1;
            if (text.includes('SELECT report_id')) {
                return { rows: [{ report_id: 31 }] };
            }

            const error = new Error('duplicate confirmation');
            error.code = '23505';
            throw error;
        }, function() {
            return fetch(origin + '/api/confirmation/31', {
                method: 'POST',
                headers: authorization
            });
        });

        const data = await response.json();
        assert.equal(response.status, 409);
        assert.equal(data.message, 'You have already confirmed this outage report');
        assert.equal(queryCount, 2);
    });
});
