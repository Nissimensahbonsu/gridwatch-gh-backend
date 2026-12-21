require('dotenv').config();

const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL;
let safeConnectionString = connectionString;

if (connectionString) {
    const databaseUrl = new URL(connectionString);
    ['sslmode', 'sslrootcert', 'sslcert', 'sslkey'].forEach(function(parameter) {
        databaseUrl.searchParams.delete(parameter);
    });
    safeConnectionString = databaseUrl.toString();
}

const ssl = process.env.DATABASE_SSL === 'false'
    ? false
    : {
        rejectUnauthorized: true,
        ...(process.env.DATABASE_SSL_CA
            ? { ca: process.env.DATABASE_SSL_CA.replace(/\\n/g, '\n') }
            : {})
    };

const pool = new Pool({
    connectionString: safeConnectionString,
    ssl
});

module.exports = pool;
