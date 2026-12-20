-- Q14: create store_manager and grant SELECT, INSERT, UPDATE on all tables
CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'StrongPass123!';
GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost';

-- Q15: revoke UPDATE
REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost';

-- Q16: grant DELETE on the Sales table only
GRANT DELETE ON retail_store.Sales TO 'store_manager'@'localhost';

FLUSH PRIVILEGES;
SHOW GRANTS FOR 'store_manager'@'localhost';
