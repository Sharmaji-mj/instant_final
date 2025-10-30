-- Add missing columns to virtual_machines table
ALTER TABLE virtual_machines ADD COLUMN IF NOT EXISTS apps TEXT DEFAULT '[]';
ALTER TABLE virtual_machines ADD COLUMN IF NOT EXISTS cost_hourly DECIMAL(10,4) DEFAULT 0.05;
ALTER TABLE virtual_machines ADD COLUMN IF NOT EXISTS instance_type VARCHAR(50) DEFAULT 't3.large';
ALTER TABLE virtual_machines ADD COLUMN IF NOT EXISTS region VARCHAR(50) DEFAULT 'eu-central-1';
ALTER TABLE virtual_machines ADD COLUMN IF NOT EXISTS size VARCHAR(20) DEFAULT 'small';

-- Update existing VMs to have default values
UPDATE virtual_machines SET apps = '[]' WHERE apps IS NULL;
UPDATE virtual_machines SET cost_hourly = 0.05 WHERE cost_hourly IS NULL;
UPDATE virtual_machines SET instance_type = 't3.large' WHERE instance_type IS NULL;
UPDATE virtual_machines SET region = 'eu-central-1' WHERE region IS NULL;
UPDATE virtual_machines SET size = 'small' WHERE size IS NULL;