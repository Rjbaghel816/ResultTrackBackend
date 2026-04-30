-- Migration: Update results table status ENUM to use simplified values
-- Date: 2024-04-25
-- Description: Changes status ENUM to use IN_PROCESS and DONE for mark complete feature

-- Update the status column to use new ENUM values
ALTER TABLE `results` 
MODIFY COLUMN `status` ENUM('OMR_NOT_RECEIVED', 'IN_PROCESS', 'DONE', 'ISSUE_RAISED', 'RESOLVED') 
DEFAULT 'OMR_NOT_RECEIVED';

-- Optional: Migrate existing data (uncomment if needed)
-- UPDATE `results` SET status = 'IN_PROCESS' WHERE status = 'Result In Process';
-- UPDATE `results` SET status = 'DONE' WHERE status = 'Done Result';
-- UPDATE `results` SET status = 'OMR_NOT_RECEIVED' WHERE status = 'OMR Not Received';