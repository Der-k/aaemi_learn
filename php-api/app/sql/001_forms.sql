-- AAEMI forms API: migration 001
-- Import once in phpMyAdmin (Import tab) into the AAEMI database.
-- Requires MySQL 5.7+ or MariaDB 10.3+. All times are stored in UTC.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version    VARCHAR(50) NOT NULL PRIMARY KEY,
  applied_at DATETIME    NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  first_name  VARCHAR(100)    NOT NULL,
  last_name   VARCHAR(100)    NOT NULL,
  company     VARCHAR(200)    NULL,
  email       VARCHAR(254)    NOT NULL,
  phone       VARCHAR(40)     NOT NULL,
  message     TEXT            NOT NULL,
  ip_hash     CHAR(64)        NOT NULL,
  user_agent  VARCHAR(255)    NULL,
  email_sent  TINYINT(1)      NOT NULL DEFAULT 0,
  created_at  DATETIME        NOT NULL,
  KEY idx_enquiries_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email               VARCHAR(254)    NOT NULL,
  status              ENUM('pending','confirmed','unsubscribed') NOT NULL DEFAULT 'pending',
  confirm_token_hash  CHAR(64)        NULL,
  confirm_expires_at  DATETIME        NULL,
  consent_text        VARCHAR(500)    NOT NULL,
  consent_ip_hash     CHAR(64)        NOT NULL,
  created_at          DATETIME        NOT NULL,
  updated_at          DATETIME        NOT NULL,
  confirmed_at        DATETIME        NULL,
  unsubscribed_at     DATETIME        NULL,
  UNIQUE KEY uq_newsletter_email (email),
  UNIQUE KEY uq_newsletter_confirm (confirm_token_hash),
  KEY idx_newsletter_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rate_limit_hits (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bucket      VARCHAR(40)     NOT NULL,
  ip_hash     CHAR(64)        NOT NULL,
  created_at  DATETIME        NOT NULL,
  KEY idx_rate_lookup (bucket, ip_hash, created_at),
  KEY idx_rate_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO schema_migrations (version, applied_at) VALUES ('001_forms', UTC_TIMESTAMP());
