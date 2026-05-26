const express = require("express");

const router = express.Router();

const db = require("../config/db");

// Thống kê tổng quan cho dashboard admin
router.get("/stats", (req, res) => {
  const stats = {};

  db.query(
    "SELECT COUNT(*) AS totalCourts FROM courts",
    (err, courts) => {
      if (err) {
        return res.status(500).json(err);
      }

      stats.totalCourts =
        courts[0].totalCourts;

      db.query(
        "SELECT COUNT(*) AS totalBookings FROM bookings",
        (err, bookings) => {
          if (err) {
            return res.status(500).json(err);
          }

          stats.totalBookings =
            bookings[0].totalBookings;

          db.query(
            `
            SELECT COUNT(*) AS todayBookings
            FROM bookings
            WHERE booking_date = CURDATE()
          `,
            (err, today) => {
              if (err) {
                return res.status(500).json(err);
              }

              stats.todayBookings =
                today[0].todayBookings;

              db.query(
                `
                SELECT
                  booking_date,
                  COUNT(*) AS total
                FROM bookings
                GROUP BY booking_date
                ORDER BY booking_date ASC
              `,
                (err, chartData) => {
                  if (err) {
                    return res
                      .status(500)
                      .json(err);
                  }

                  db.query(
                    `
                    SELECT
                      bookings.*,
                      courts.name AS court_name
                    FROM bookings
                    JOIN courts
                    ON bookings.court_id = courts.id
                    ORDER BY bookings.id DESC
                    LIMIT 5
                  `,
                    (err, recentBookings) => {
                      if (err) {
                        return res
                          .status(500)
                          .json(err);
                      }

                      res.json({
                        ...stats,
                        chartData,
                        recentBookings,
                      });
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
});

module.exports = router;