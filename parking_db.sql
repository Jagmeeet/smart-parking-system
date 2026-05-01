CREATE DATABASE parking_db;
USE parking_db;

-- Parking Slots Table
CREATE TABLE parking_slots (
  slot_id INT PRIMARY KEY AUTO_INCREMENT,
  status VARCHAR(10) DEFAULT 'free'
);

-- Vehicles Table
CREATE TABLE vehicles (
  vehicle_id INT PRIMARY KEY AUTO_INCREMENT,
  vehicle_number VARCHAR(20)
);

-- Parking Records Table
CREATE TABLE parking_records (
  record_id INT PRIMARY KEY AUTO_INCREMENT,
  vehicle_id INT,
  slot_id INT,
  entry_time DATETIME,
  exit_time DATETIME,
  
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id),
  FOREIGN KEY (slot_id) REFERENCES parking_slots(slot_id)
);

-- Default Parking Slots
INSERT INTO parking_slots (status) VALUES
('free'),
('free'),
('free'),
('free'),
('free');