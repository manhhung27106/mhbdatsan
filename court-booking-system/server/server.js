const express = require("express");

const cors = require("cors");
const path = require("path");

const courtRoutes = require("./routes/courtRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const bookingRoutes = require("./routes/bookingRoutes");

const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(cors());

app.use(express.json());

// Gắn từng nhóm API cho frontend client và admin sử dụng chung
app.use("/api/courts", courtRoutes);

app.use("/api/bookings", bookingRoutes);

app.use("/api/admin", adminRoutes);
app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "uploads")
  )
);

app.use("/api/uploads", uploadRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});