-- Create Database
CREATE DATABASE IF NOT EXISTS gym_management;
USE gym_management;

-- Members Table
CREATE TABLE IF NOT EXISTS members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  join_date DATE NOT NULL,
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Memberships Table
CREATE TABLE IF NOT EXISTS memberships (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  duration INT NOT NULL, -- in days
  price DECIMAL(10, 2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  member_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_date DATE NOT NULL,
  status ENUM('Pending', 'Completed', 'Failed') DEFAULT 'Pending',
  plan VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (member_id) REFERENCES members(id) ON DELETE CASCADE
);

-- Classes Table
CREATE TABLE IF NOT EXISTS classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  instructor VARCHAR(100) NOT NULL,
  schedule VARCHAR(200) NOT NULL,
  capacity INT NOT NULL,
  enrolled INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert Sample Data
INSERT INTO members (name, email, phone, join_date, status) VALUES
('John Doe', 'john@email.com', '555-0101', '2024-01-15', 'Active'),
('Jane Smith', 'jane@email.com', '555-0102', '2024-02-20', 'Active'),
('Mike Johnson', 'mike@email.com', '555-0103', '2024-03-10', 'Inactive');

INSERT INTO memberships (name, duration, price, description) VALUES
('Basic Monthly', 30, 49.99, 'Access to gym facilities'),
('Premium Monthly', 30, 79.99, 'Gym + Classes + Personal Trainer'),
('Annual Plan', 365, 499.99, 'Best value - Full year access');

INSERT INTO classes (name, instructor, schedule, capacity, enrolled) VALUES
('Yoga', 'Sarah Williams', 'Mon/Wed/Fri 9:00 AM', 20, 15),
('Spin Class', 'Tom Brown', 'Tue/Thu 6:00 PM', 25, 22),
('CrossFit', 'Mike Chen', 'Daily 7:00 AM', 15, 12);

INSERT INTO payments (member_id, amount, payment_date, status, plan) VALUES
(1, 49.99, '2024-10-01', 'Completed', 'Basic Monthly'),
(2, 79.99, '2024-10-05', 'Completed', 'Premium Monthly'),
(1, 49.99, '2024-11-01', 'Pending', 'Basic Monthly');