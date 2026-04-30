-- Migration: Add 'Done Result' status value to all result-related tables
-- Date: 2024-04-25
-- Description: Adds new status value for marking results as complete instead of deleting

-- For Results table (used by Result model)
ALTER TABLE `results` 
MODIFY COLUMN `status` ENUM('Pending', 'OMR Not Received', 'Result In Process', 'Done Result', 'Issue Raised', 'Resolved') 
DEFAULT 'OMR Not Received';

-- For NON_CBCS OMR Received Details table
ALTER TABLE `omr_received_details` 
MODIFY COLUMN `status` ENUM('Received', 'Processing', 'Completed', 'Issue Raised', 'Resolved', 'Result In Process', 'Done Result') 
DEFAULT 'Received';

-- For CBCS OMR Received Details table
ALTER TABLE `Cbcsomr_received_details` 
MODIFY COLUMN `status` ENUM('Received', 'Processing', 'Completed', 'Issue Raised', 'Resolved', 'Result In Process', 'Done Result') 
DEFAULT 'Received';
