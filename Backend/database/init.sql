-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    is_admin BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Virtual Machines Table
CREATE TABLE IF NOT EXISTS virtual_machines (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    user_id VARCHAR(20) REFERENCES users(user_id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'stopped',
    cpu INTEGER DEFAULT 1,
    ram INTEGER DEFAULT 1024,
    storage INTEGER DEFAULT 10,
    os VARCHAR(100),
    ip_address VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Applications Table
CREATE TABLE IF NOT EXISTS applications (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    version VARCHAR(50),
    category VARCHAR(100),
    publisher VARCHAR(255),
    price VARCHAR(50),
    icon VARCHAR(100),
    size VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create User Subscriptions Table
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(20) UNIQUE REFERENCES users(user_id) ON DELETE CASCADE,
    subscription_type VARCHAR(50) DEFAULT 'free',
    status VARCHAR(50) DEFAULT 'active',
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Indexes
CREATE INDEX IF NOT EXISTS idx_users_user_id ON users(user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_vms_user_id ON virtual_machines(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);

-- Create Admin User (password: admin123)
INSERT INTO users (user_id, username, name, email, password, role, is_admin) 
VALUES ('ADM001', 'admin', 'System Admin', 'admin@vmassistant.com', '$2a$10$rB8QwVzXjxLHXNBLqYXX6e5kBxPvM0fZVZLmHfqMBh1WYx2VKCJHS', 'admin', TRUE)
ON CONFLICT (user_id) DO NOTHING;

-- Insert Sample Applications
INSERT INTO applications (id, name, description, category, publisher, price, icon, version, size) VALUES
(gen_random_uuid()::text, 'Visual Studio Code', 'Code editor optimized for building and debugging modern web applications', 'development', 'Microsoft', 'Free', 'fas fa-code', '1.85.0', '95 MB'),
(gen_random_uuid()::text, 'Docker Desktop', 'Container platform for building, sharing and running applications', 'development', 'Docker Inc.', 'Free', 'fab fa-docker', '4.26.0', '540 MB'),
(gen_random_uuid()::text, 'PostgreSQL', 'Advanced open source relational database', 'database', 'PostgreSQL Global Development Group', 'Free', 'fas fa-database', '16.1', '185 MB')
ON CONFLICT DO NOTHING;