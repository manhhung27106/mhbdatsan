const express = require("express");

const router = express.Router();

const db = require("../config/db");

// Ensure payment_method exists for environments that were created before this feature.
db.query(
  "ALTER TABLE bookings ADD COLUMN payment_method VARCHAR(40) DEFAULT 'cash'",
  (err) => {
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      console.log("Error ensuring payment_method column:", err.message);
    }
  }
);

db.query(
  "ALTER TABLE bookings MODIFY COLUMN booking_time VARCHAR(30)",
  (err) => {
    if (err) {
      console.log("Error ensuring booking_time length:", err.message);
    }
  }
);

function parseTimeToMinutes(timeStr) {
  const match = String(timeStr || "").match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;

  return hour * 60 + minute;
}

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getEarliestFutureStartMinutes(now = new Date()) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return Math.ceil((currentMinutes + 1) / 30) * 30;
}

// 30-minute increments, minimum 60 minutes, operating window 06:00-22:00
function validateTimeSlot(startTime, endTime) {
  const startMinutes = parseTimeToMinutes(startTime);
  const endMinutes = parseTimeToMinutes(endTime);

  if (startMinutes === null || endMinutes === null) return false;
  if (startMinutes % 30 !== 0 || endMinutes % 30 !== 0) return false;
  if (endMinutes <= startMinutes) return false;
  if (endMinutes - startMinutes < 60) return false;
  if (startMinutes < 6 * 60 || endMinutes > 22 * 60) return false;

  return true;
}

function validateNotPastForToday(bookingDate, startTime) {
  if (bookingDate !== getLocalDateString()) return true;

  const startMinutes = parseTimeToMinutes(startTime);
  if (startMinutes === null) return false;

  return startMinutes >= getEarliestFutureStartMinutes();
}

// Helper: Check if time slot overlaps with existing bookings
async function checkTimeConflict(court_id, booking_date, start_time, end_time) {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT * FROM bookings
      WHERE court_id = ? AND booking_date = ? AND status != 'cancelled'
    `;
    
    db.query(sql, [court_id, booking_date], (err, results) => {
      if (err) return reject(err);
      
      const startMinutes = parseTimeToMinutes(start_time);
      const endMinutes = parseTimeToMinutes(end_time);

      if (startMinutes === null || endMinutes === null) {
        return resolve(true);
      }
      
      for (const booking of results) {
        if (booking.booking_time) {
          const parts = booking.booking_time.split("-").map((t) => t.trim());
          const bookStart = parts[0];
          const bookEnd = parts[1] || (() => {
            const start = parseTimeToMinutes(parts[0]);
            if (start === null) return null;
            const hh = String(Math.floor((start + 60) / 60)).padStart(2, "0");
            const mm = String((start + 60) % 60).padStart(2, "0");
            return `${hh}:${mm}`;
          })();
          const bookStartMin = parseTimeToMinutes(bookStart);
          const bookEndMin = parseTimeToMinutes(bookEnd);

          if (bookStartMin === null || bookEndMin === null) {
            continue;
          }
          
          // Check overlap
          if (!(endMinutes <= bookStartMin || startMinutes >= bookEndMin)) {
            return resolve(true); // Conflict found
          }
        }
      }
      resolve(false); // No conflict
    });
  });
}

// Tạo booking mới từ trang checkout hoặc lịch admin
router.post("/", async (req, res) => {
  const {
    customer_name,
    court_id,
    booking_date,
    booking_time,
    booking_start_time,
    booking_end_time,
    total_price,
    payment_method,
  } = req.body;

  try {
    // Determine start and end times
    let startTime = booking_start_time;
    let endTime = booking_end_time;
    
    if (!startTime && booking_time && booking_time.includes('-')) {
      const parts = booking_time.split('-').map(t => t.trim());
      startTime = parts[0];
      endTime = parts[1];
    }

    // Validate 30-minute slot step and minimum 1 hour duration
    if (!validateTimeSlot(startTime, endTime)) {
      return res.status(400).json({
        error: "Giờ phải theo mốc 30 phút và thời lượng tối thiểu 1 tiếng (ví dụ: 06:00-07:00, 06:30-08:00).",
        validSlots: "Mốc lệ: :00 hoặc :30, thời gian mở cửa 06:00-22:00",
      });
    }

    if (!validateNotPastForToday(booking_date, startTime)) {
      return res.status(400).json({
        error: "Không thể đặt sân vào khung giờ đã qua trong ngày hiện tại.",
      });
    }

    // Check for time conflicts
    const hasConflict = await checkTimeConflict(court_id, booking_date, startTime, endTime);
    if (hasConflict) {
      return res.status(409).json({
        error: "Thời gian này sân đã có khách đặt. Vui lòng chọn thời gian khác.",
      });
    }

    const normalizedBookingTime = `${startTime} - ${endTime}`;

    const normalizedPaymentMethod = payment_method || "cash";

    const sql = `
      INSERT INTO bookings
      (
        customer_name,
        court_id,
        booking_date,
        booking_time,
        total_price,
        payment_method,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        customer_name,
        court_id,
        booking_date,
        normalizedBookingTime,
        total_price,
        normalizedPaymentMethod,
        "pending",
      ],
      (err, result) => {
        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          message: "Booking Created",
          bookingId: result.insertId,
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Lấy toàn bộ booking kèm tên sân và ảnh sân
router.get("/", (req, res) => {
  const sql = `
    SELECT
      bookings.*,
      courts.name AS court_name,
      courts.image AS court_image
    FROM bookings
    JOIN courts
    ON bookings.court_id = courts.id
    ORDER BY bookings.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json(result);
  });
});

router.put("/:id", (req, res) => {
  const { status, start, end, paid, payment_method } = req.body;
  
  // Parse ISO datetime if provided (e.g., "2024-05-26T14:30:00")
  let booking_date = undefined;
  let booking_time = undefined;
  
  if (start) {
    const startDate = new Date(start);
    booking_date = startDate.toISOString().split('T')[0]; // YYYY-MM-DD
    booking_time = startDate.toTimeString().slice(0, 5); // HH:MM
  }

  // Build dynamic UPDATE query
  let sql = "UPDATE bookings SET ";
  const params = [];
  const updates = [];
  
  if (status) {
    updates.push("status = ?");
    params.push(status);
  }

  if (typeof paid !== 'undefined') {
    updates.push("paid = ?");
    params.push(paid ? 1 : 0);
  }

  if (payment_method) {
    updates.push("payment_method = ?");
    params.push(payment_method);
  }
  
  if (booking_date) {
    updates.push("booking_date = ?");
    params.push(booking_date);
  }
  
  if (booking_time) {
    updates.push("booking_time = ?");
    params.push(booking_time);
  }
  
  if (updates.length === 0) {
    return res.status(400).json({ error: "No fields to update" });
  }
  
  sql += updates.join(", ") + " WHERE id = ?";
  params.push(req.params.id);

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    res.json({
      message: "Booking Updated",
    });
  });
});

// User can only cancel when booking is not confirmed by admin yet.
router.put("/:id/cancel-by-user", (req, res) => {
  const sql = `
    UPDATE bookings
    SET status = 'cancelled', paid = 0
    WHERE id = ?
      AND status NOT IN ('confirmed', 'cancelled')
  `;

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(400).json({
        error: "Chỉ có thể hủy khi booking chưa được admin xác nhận.",
      });
    }

    res.json({ message: "Booking Cancelled By User" });
  });
});

router.delete("/:id", (req, res) => {
  const sql = "DELETE FROM bookings WHERE id = ?";

  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }

    res.json({ message: "Booking Deleted" });
  });
});

module.exports = router;