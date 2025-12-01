-- Script to clean up file_name column in photos table
-- This removes path prefixes from old entries

-- View current data first
SELECT id, file_name FROM photos;

-- Update entries that have path prefixes
UPDATE photos 
SET file_name = SUBSTRING_INDEX(file_name, '/', -1)
WHERE file_name LIKE '/uploads/%';

-- Alternative for SQL Server/MySQL without SUBSTRING_INDEX
-- UPDATE photos 
-- SET file_name = REVERSE(SUBSTRING(REVERSE(file_name), 1, CHARINDEX('/', REVERSE(file_name)) - 1))
-- WHERE file_name LIKE '/uploads/%';

-- For entries with nested paths like /uploads/FUCCS/filename.jpg
UPDATE photos 
SET file_name = CASE
    WHEN file_name LIKE '/uploads/%/%' THEN SUBSTRING_INDEX(file_name, '/', -1)
    WHEN file_name LIKE '/uploads/%' THEN SUBSTRING_INDEX(file_name, '/', -1)
    ELSE file_name
END
WHERE file_name LIKE '/uploads/%';

-- Verify the changes
SELECT id, file_name FROM photos;
