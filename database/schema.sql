-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    region VARCHAR(100),
    district VARCHAR(100),
    community VARCHAR(100),
    role VARCHAR(20) DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. OUTAGE REPORTS TABLE
CREATE TABLE IF NOT EXISTS outage_reports (
    report_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id),
    region VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    community VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'reported'
        CHECK (status IN ('reported', 'confirmed', 'resolved')),
    outage_start TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. REPORT CONFIRMATIONS TABLE
CREATE TABLE IF NOT EXISTS report_confirmations (
    confirmation_id SERIAL PRIMARY KEY,
    report_id INT REFERENCES outage_reports(report_id)
        ON DELETE CASCADE,
    user_id INT REFERENCES users(user_id)
        ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (report_id, user_id)
);

-- 4. SAFETY TIPS TABLE
CREATE TABLE IF NOT EXISTS safety_tips (
    tip_id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100),
    region VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. BOOKMARKS TABLE
CREATE TABLE IF NOT EXISTS bookmarks (
    bookmark_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id)
        ON DELETE CASCADE,
    tip_id INT REFERENCES safety_tips(tip_id)
        ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, tip_id)
);

-- 6. ADVISORIES TABLE
CREATE TABLE IF NOT EXISTS advisories (
    advisory_id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES users(user_id)
        ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    region VARCHAR(100),
    district VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. ADMIN ACTIVITY LOG TABLE
CREATE TABLE IF NOT EXISTS admin_activity_log (
    log_id SERIAL PRIMARY KEY,
    admin_id INT REFERENCES users(user_id)
        ON DELETE CASCADE,
    action VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. ADVISORY ACKNOWLEDGEMENTS TABLE
CREATE TABLE IF NOT EXISTS advisory_acknowledgements (
    acknowledgement_id SERIAL PRIMARY KEY,
    advisory_id INT REFERENCES advisories(advisory_id)
        ON DELETE CASCADE,
    user_id INT NOT NULL REFERENCES users(user_id)
        ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (advisory_id, user_id)
);

-- 9. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS notifications (
    notification_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id)
        ON DELETE CASCADE,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. FEEDBACK TABLE
CREATE TABLE IF NOT EXISTS feedback (
    feedback_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(user_id)
        ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
