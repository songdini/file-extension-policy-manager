CREATE DATABASE IF NOT EXISTS file_extension_policy_manager
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE file_extension_policy_manager;

CREATE TABLE IF NOT EXISTS fixed_extensions (
  extension VARCHAR(20) PRIMARY KEY,
  blocked BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS custom_extensions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  extension VARCHAR(20) NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO fixed_extensions (extension, blocked)
VALUES
  ('bat', FALSE),
  ('cmd', FALSE),
  ('com', FALSE),
  ('cpl', FALSE),
  ('exe', FALSE),
  ('scr', FALSE),
  ('js', FALSE)
ON DUPLICATE KEY UPDATE
  blocked = VALUES(blocked);
