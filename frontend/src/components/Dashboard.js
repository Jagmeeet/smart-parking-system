import React, { useEffect, useState } from "react";

function Dashboard() {
  const [slots, setSlots] = useState([]);
  const [vehicle, setVehicle] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSlots = async () => {
    try {
      const res = await fetch("http://localhost:5000/slots");
      const data = await res.json();
      setSlots(data);
    } catch (err) {
      console.error("Error fetching slots:", err);
    }
  };

  useEffect(() => {
    fetchSlots();
    const interval = setInterval(fetchSlots, 3000);
    return () => clearInterval(interval);
  }, []);

  const assignSlot = async () => {
    if (!vehicle.trim()) {
      alert("Please enter vehicle number");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/assign-slot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ vehicle_number: vehicle })
      });

      const data = await res.json();

      alert(data.message || "Slot assigned successfully");

      setVehicle("");
      fetchSlots();
    } catch (err) {
      console.error(err);
      alert("Error assigning slot");
    } finally {
      setLoading(false);
    }
  };

  const exitSlot = async (slot_id) => {
    try {
      await fetch("http://localhost:5000/exit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ slot_id })
      });

      alert("Vehicle exited successfully");
      fetchSlots();
    } catch (err) {
      console.error(err);
      alert("Error exiting slot");
    }
  };

  // 📊 Stats
  const total = slots.length;
  const free = slots.filter((s) => s.status === "free").length;
  const occupied = total - free;

  return (
    <div className="container">
      {/* Input */}
      <div className="input-section">
        <input
          type="text"
          placeholder="Enter vehicle number"
          value={vehicle}
          onChange={(e) => setVehicle(e.target.value)}
        />
        <button
          onClick={assignSlot}
          disabled={free === 0 || loading}
        >
          {free === 0
            ? "Parking Full"
            : loading
            ? "Assigning..."
            : "Assign Slot"}
        </button>
      </div>

      {/* Stats */}
      <div className="stats-box">
  <strong>Total:</strong> {total} |{" "}
  <strong>Free:</strong> {free} |{" "}
  <strong>Occupied:</strong> {occupied}
</div>

      {/* Slots */}
      <div className="slot-container">
        {slots.map((slot) => (
          <div
            key={slot.slot_id}
            className={`slot ${
              slot.status === "free" ? "free" : "occupied"
            }`}
          >
            <div>Slot {slot.slot_id}</div>
            <div>Status: {slot.status}</div>

            {slot.vehicle_number && (
              <div>🚗 {slot.vehicle_number}</div>
            )}

            {slot.status === "occupied" && (
              <button onClick={() => exitSlot(slot.slot_id)}>
                Exit
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;