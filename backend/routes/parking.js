const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all slots
router.get("/slots", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.slot_id, p.status, v.vehicle_number
      FROM parking_slots p
      LEFT JOIN parking_records pr 
        ON p.slot_id = pr.slot_id AND pr.exit_time IS NULL
      LEFT JOIN vehicles v 
        ON pr.vehicle_id = v.vehicle_id
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching slots" });
  }
});

// Assign Slot
router.post("/assign-slot", async (req, res) => {
  const { vehicle_number } = req.body;

  if (!vehicle_number || !vehicle_number.trim()) {
    return res.json({ message: "Vehicle number required" });
  }

  try {
    // CHECK if vehicle already parked
    const [existing] = await db.query(`
      SELECT pr.*
      FROM parking_records pr
      JOIN vehicles v ON pr.vehicle_id = v.vehicle_id
      WHERE v.vehicle_number = ? AND pr.exit_time IS NULL
    `, [vehicle_number]);

    if (existing.length > 0) {
      return res.json({ message: "Vehicle already parked" });
    }

    // Check free slot
    const [slots] = await db.query(
      "SELECT * FROM parking_slots WHERE status='free' LIMIT 1"
    );

    if (slots.length === 0) {
      return res.json({ message: "No slots available" });
    }

    const slot_id = slots[0].slot_id;

    // Check if vehicle already exists (avoid duplicate insert)
    let vehicle_id;
    const [existingVehicle] = await db.query(
      "SELECT * FROM vehicles WHERE vehicle_number=?",
      [vehicle_number]
    );

    if (existingVehicle.length > 0) {
      vehicle_id = existingVehicle[0].vehicle_id;
    } else {
      const [vehicle] = await db.query(
        "INSERT INTO vehicles (vehicle_number) VALUES (?)",
        [vehicle_number]
      );
      vehicle_id = vehicle.insertId;
    }

    // Insert record
    await db.query(
      "INSERT INTO parking_records (vehicle_id, slot_id, entry_time) VALUES (?, ?, NOW())",
      [vehicle_id, slot_id]
    );

    // Update slot
    await db.query(
      "UPDATE parking_slots SET status='occupied' WHERE slot_id=?",
      [slot_id]
    );

    res.json({ message: "Slot assigned successfully", slot_id });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error assigning slot" });
  }
});
// Exit Vehicle
router.post("/exit", async (req, res) => {
  const { slot_id } = req.body;

  if (!slot_id) {
    return res.json({ message: "Slot ID required" });
  }

  try {
    // Mark exit time
    await db.query(
      "UPDATE parking_records SET exit_time = NOW() WHERE slot_id=? AND exit_time IS NULL",
      [slot_id]
    );

    // Free slot
    await db.query(
      "UPDATE parking_slots SET status='free' WHERE slot_id=?",
      [slot_id]
    );

    res.json({ message: "Slot freed successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error exiting slot" });
  }
});

module.exports = router;