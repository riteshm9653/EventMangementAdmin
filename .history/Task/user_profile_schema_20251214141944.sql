-- Create user_profile table
CREATE TABLE IF NOT EXISTS user_profile (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    username VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    dob DATE,
    pincode VARCHAR(6),
    address1 VARCHAR(255),
    address2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    role VARCHAR(50),
    active BOOLEAN DEFAULT TRUE
);

-- Create index on username for faster lookups
CREATE INDEX idx_user_profile_username ON user_profile(username);
CREATE INDEX idx_user_profile_user_id ON user_profile(user_id);
