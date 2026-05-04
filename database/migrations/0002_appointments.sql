-- 0002_appointments.sql
CREATE TABLE IF NOT EXISTS appointments (
  appointment_id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth TEXT,
  phone_number TEXT NOT NULL,
  email TEXT,
  appointment_type TEXT NOT NULL,
  reason TEXT NOT NULL,
  preferred_date TEXT,
  preferred_time_window TEXT,
  city TEXT,
  status TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);
