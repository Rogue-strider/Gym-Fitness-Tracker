const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Configuration
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "gym_management",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
pool
  .getConnection()
  .then((connection) => {
    console.log("✅ Database connected successfully");
    connection.release();
  })
  .catch((err) => {
    console.error("❌ Database connection failed:", err.message);
  });

// ============================================
// MEMBERS ROUTES
// ============================================

// Get all members
app.get("/api/members", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM members ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single member
app.get("/api/members/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM members WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Member not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create member
app.post("/api/members", async (req, res) => {
  const { name, email, phone, joinDate, status } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO members (name, email, phone, join_date, status) VALUES (?, ?, ?, ?, ?)",
      [name, email, phone, joinDate, status || "Active"]
    );
    res
      .status(201)
      .json({ id: result.insertId, name, email, phone, joinDate, status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update member
app.put("/api/members/:id", async (req, res) => {
  const { name, email, phone, joinDate, status } = req.body;
  try {
    const [result] = await pool.query(
      "UPDATE members SET name = ?, email = ?, phone = ?, join_date = ?, status = ? WHERE id = ?",
      [name, email, phone, joinDate, status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Member not found" });
    }
    res.json({ id: req.params.id, name, email, phone, joinDate, status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete member
app.delete("/api/members/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM members WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Member not found" });
    }
    res.json({ message: "Member deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// MEMBERSHIPS ROUTES
// ============================================

// Get all membership plans
app.get("/api/memberships", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM memberships ORDER BY price");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single membership
app.get("/api/memberships/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM memberships WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Membership not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create membership
app.post("/api/memberships", async (req, res) => {
  const { name, duration, price, description } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO memberships (name, duration, price, description) VALUES (?, ?, ?, ?)",
      [name, duration, price, description]
    );
    res
      .status(201)
      .json({ id: result.insertId, name, duration, price, description });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update membership
app.put("/api/memberships/:id", async (req, res) => {
  const { name, duration, price, description } = req.body;
  try {
    const [result] = await pool.query(
      "UPDATE memberships SET name = ?, duration = ?, price = ?, description = ? WHERE id = ?",
      [name, duration, price, description, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Membership not found" });
    }
    res.json({ id: req.params.id, name, duration, price, description });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete membership
app.delete("/api/memberships/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM memberships WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Membership not found" });
    }
    res.json({ message: "Membership deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// PAYMENTS ROUTES
// ============================================

// Get all payments with member details
app.get("/api/payments", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*, m.name as member_name 
      FROM payments p 
      JOIN members m ON p.member_id = m.id 
      ORDER BY p.payment_date DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single payment
app.get("/api/payments/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT p.*, m.name as member_name 
      FROM payments p 
      JOIN members m ON p.member_id = m.id 
      WHERE p.id = ?
    `,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create payment
app.post("/api/payments", async (req, res) => {
  const { memberId, amount, paymentDate, status, plan } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO payments (member_id, amount, payment_date, status, plan) VALUES (?, ?, ?, ?, ?)",
      [memberId, amount, paymentDate, status || "Pending", plan]
    );
    res
      .status(201)
      .json({
        id: result.insertId,
        memberId,
        amount,
        paymentDate,
        status,
        plan,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update payment
app.put("/api/payments/:id", async (req, res) => {
  const { memberId, amount, paymentDate, status, plan } = req.body;
  try {
    const [result] = await pool.query(
      "UPDATE payments SET member_id = ?, amount = ?, payment_date = ?, status = ?, plan = ? WHERE id = ?",
      [memberId, amount, paymentDate, status, plan, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }
    res.json({
      id: req.params.id,
      memberId,
      amount,
      paymentDate,
      status,
      plan,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete payment
app.delete("/api/payments/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM payments WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }
    res.json({ message: "Payment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// CLASSES ROUTES
// ============================================

// Get all classes
app.get("/api/classes", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM classes ORDER BY name");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single class
app.get("/api/classes/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM classes WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Class not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create class
app.post("/api/classes", async (req, res) => {
  const { name, instructor, schedule, capacity, enrolled } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO classes (name, instructor, schedule, capacity, enrolled) VALUES (?, ?, ?, ?, ?)",
      [name, instructor, schedule, capacity, enrolled || 0]
    );
    res
      .status(201)
      .json({
        id: result.insertId,
        name,
        instructor,
        schedule,
        capacity,
        enrolled,
      });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update class
app.put("/api/classes/:id", async (req, res) => {
  const { name, instructor, schedule, capacity, enrolled } = req.body;
  try {
    const [result] = await pool.query(
      "UPDATE classes SET name = ?, instructor = ?, schedule = ?, capacity = ?, enrolled = ? WHERE id = ?",
      [name, instructor, schedule, capacity, enrolled, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Class not found" });
    }
    res.json({
      id: req.params.id,
      name,
      instructor,
      schedule,
      capacity,
      enrolled,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete class
app.delete("/api/classes/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM classes WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Class not found" });
    }
    res.json({ message: "Class deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// DASHBOARD STATISTICS ROUTE
// ============================================

app.get("/api/dashboard/stats", async (req, res) => {
  try {
    const [totalMembers] = await pool.query(
      "SELECT COUNT(*) as count FROM members"
    );
    const [activeMembers] = await pool.query(
      'SELECT COUNT(*) as count FROM members WHERE status = "Active"'
    );
    const [totalClasses] = await pool.query(
      "SELECT COUNT(*) as count FROM classes"
    );
    const [monthlyRevenue] = await pool.query(`
      SELECT SUM(amount) as total 
      FROM payments 
      WHERE status = 'Completed' 
      AND MONTH(payment_date) = MONTH(CURRENT_DATE()) 
      AND YEAR(payment_date) = YEAR(CURRENT_DATE())
    `);

    res.json({
      totalMembers: totalMembers[0].count,
      activeMembers: activeMembers[0].count,
      totalClasses: totalClasses[0].count,
      monthlyRevenue: monthlyRevenue[0].total || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// ============================================
// DATABASE SCHEMA (schema.sql)
// ============================================

/*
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
*/

// ============================================
// PACKAGE.JSON
// ============================================

/*
{
  "name": "gym-management-backend",
  "version": "1.0.0",
  "description": "Backend API for Gym Management System",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "mysql2": "^3.6.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
*/

// ============================================
// .ENV FILE
// ============================================

/*
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=gym_management
*/
