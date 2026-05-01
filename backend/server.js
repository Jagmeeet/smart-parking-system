const express = require("express");
const cors = require("cors");
const parkingRoutes = require("./routes/parking");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/", parkingRoutes);

// Start Server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});