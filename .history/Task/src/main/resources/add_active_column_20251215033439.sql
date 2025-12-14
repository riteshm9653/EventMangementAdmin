-- Add active column to users table if it doesn't exist
ALTER TABLE users ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT TRUE NOT NULL;

-- Update specific user to inactive for testing (optional)
-- UPDATE users SET active = FALSE WHERE username = 'kartik@123';

-- To make kartik@123 inactive, run:
UPDATE users SET active = FALSE WHERE username = 'kartik@123';

-- Verify the change
SELECT id, username, active, role FROM users WHERE username = 'kartik@123';
