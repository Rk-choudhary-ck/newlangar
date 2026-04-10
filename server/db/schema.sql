-- ============================================================
-- Guru ka Langar — MySQL Schema v3
-- Run: mysql -u root -p guru_ka_langar < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS guru_ka_langar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE guru_ka_langar;

-- ============================================================
-- USERS  (trust score + graduated punishment)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  name            VARCHAR(100)  NOT NULL,
  email           VARCHAR(150)  UNIQUE NULL,
  phone           VARCHAR(15)   UNIQUE NULL,
  login_type      ENUM('email','phone') NOT NULL,
  otp_code        VARCHAR(6)    NULL,
  otp_expires_at  DATETIME      NULL,
  otp_verified    TINYINT(1)    DEFAULT 0,
  trust_score     INT           DEFAULT 50,
  fake_strike     INT           DEFAULT 0,
  warning_count   INT           DEFAULT 0,
  account_status  ENUM('active','warned','temp_banned','banned') DEFAULT 'active',
  ban_until       DATETIME      NULL,
  suspend_reason  TEXT          NULL,
  is_org          TINYINT(1)    DEFAULT 0,
  org_name        VARCHAR(200)  NULL,
  org_verified    TINYINT(1)    DEFAULT 0,
  is_volunteer    TINYINT(1)    DEFAULT 0,
  lang_pref       ENUM('en','hi','pa') DEFAULT 'en',
  created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_contact CHECK (email IS NOT NULL OR phone IS NOT NULL)
) ENGINE=InnoDB;

-- ============================================================
-- LANGARS
-- ============================================================
CREATE TABLE IF NOT EXISTS langars (
  id              CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
  user_id         CHAR(36)      NOT NULL,
  title           VARCHAR(200)  NOT NULL,
  description     TEXT          NULL,
  address         TEXT          NOT NULL,
  lat             DECIMAL(10,7) NOT NULL,
  lng             DECIMAL(10,7) NOT NULL,
  langar_date     DATE          NOT NULL,
  time_start      TIME          NOT NULL,
  time_end        TIME          NOT NULL,
  organizer_name  VARCHAR(100)  NULL,
  contact_phone   VARCHAR(15)   NULL,
  photo_url       VARCHAR(500)  NULL,
  langar_type     ENUM('daily','special','weekly') DEFAULT 'special',
  status          ENUM('pending','approved','rejected') DEFAULT 'pending',
  live_status     ENUM('upcoming','active','ending_soon','closed') DEFAULT 'upcoming',
  confirm_count   INT           DEFAULT 0,
  report_count    INT           DEFAULT 0,
  like_count      INT           DEFAULT 0,
  avg_rating      DECIMAL(3,2)  DEFAULT 0.00,
  rating_count    INT           DEFAULT 0,
  photo_timestamp DATETIME      NULL,
  photo_lat       DECIMAL(10,7) NULL,
  photo_lng       DECIMAL(10,7) NULL,
  created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_date     (langar_date),
  INDEX idx_status   (status),
  INDEX idx_location (lat, lng),
  INDEX idx_type     (langar_type)
) ENGINE=InnoDB;

-- ============================================================
-- VERIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS verifications (
  id          CHAR(36)    PRIMARY KEY DEFAULT (UUID()),
  langar_id   CHAR(36)    NOT NULL,
  user_id     CHAR(36)    NOT NULL,
  verdict     ENUM('confirm','report') NOT NULL,
  created_at  DATETIME    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (langar_id) REFERENCES langars(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  UNIQUE KEY uq_vote (langar_id, user_id)
) ENGINE=InnoDB;

-- ============================================================
-- LIKES
-- ============================================================
CREATE TABLE IF NOT EXISTS langar_likes (
  id          CHAR(36)    PRIMARY KEY DEFAULT (UUID()),
  langar_id   CHAR(36)    NOT NULL,
  user_id     CHAR(36)    NOT NULL,
  created_at  DATETIME    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (langar_id) REFERENCES langars(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  UNIQUE KEY uq_like (langar_id, user_id)
) ENGINE=InnoDB;

-- ============================================================
-- RATINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS langar_ratings (
  id          CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  langar_id   CHAR(36)     NOT NULL,
  user_id     CHAR(36)     NOT NULL,
  rating      TINYINT      NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (langar_id) REFERENCES langars(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  UNIQUE KEY uq_rating (langar_id, user_id)
) ENGINE=InnoDB;

-- ============================================================
-- COMMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS comments (
  id          CHAR(36)    PRIMARY KEY DEFAULT (UUID()),
  langar_id   CHAR(36)    NOT NULL,
  user_id     CHAR(36)    NOT NULL,
  body        TEXT        NOT NULL,
  is_flagged  TINYINT(1)  DEFAULT 0,
  created_at  DATETIME    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (langar_id) REFERENCES langars(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
  INDEX idx_langar (langar_id)
) ENGINE=InnoDB;

-- ============================================================
-- VOLUNTEERS
-- ============================================================
CREATE TABLE IF NOT EXISTS volunteers (
  id           CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  user_id      CHAR(36)     NOT NULL UNIQUE,
  skills       TEXT         NULL,
  availability TEXT         NULL,
  area         VARCHAR(200) NULL,
  approved     TINYINT(1)   DEFAULT 0,
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id          CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  user_id     CHAR(36)     NOT NULL,
  type        VARCHAR(50)  NOT NULL,
  title       VARCHAR(200) NOT NULL,
  body        TEXT         NULL,
  langar_id   CHAR(36)     NULL,
  is_read     TINYINT(1)   DEFAULT 0,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (langar_id) REFERENCES langars(id)  ON DELETE SET NULL,
  INDEX idx_user_unread (user_id, is_read)
) ENGINE=InnoDB;

-- ============================================================
-- FLAGGED REPORTS (admin queue)
-- ============================================================
CREATE TABLE IF NOT EXISTS flagged_reports (
  id           CHAR(36)    PRIMARY KEY DEFAULT (UUID()),
  reporter_id  CHAR(36)    NOT NULL,
  entity_type  ENUM('langar','comment','user') NOT NULL,
  entity_id    CHAR(36)    NOT NULL,
  reason       TEXT        NULL,
  resolved     TINYINT(1)  DEFAULT 0,
  created_at   DATETIME    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_unresolved (resolved, entity_type)
) ENGINE=InnoDB;

-- ============================================================
-- OTP RATE LIMIT
-- ============================================================
CREATE TABLE IF NOT EXISTS otp_attempts (
  id              CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  identifier      VARCHAR(150) NOT NULL,
  attempt_count   INT          DEFAULT 1,
  window_start    DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_identifier (identifier)
) ENGINE=InnoDB;

-- ============================================================
-- ADMIN USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id            CHAR(36)     PRIMARY KEY DEFAULT (UUID()),
  username      VARCHAR(50)  UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
