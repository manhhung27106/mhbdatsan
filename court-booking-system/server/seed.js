const mysql = require("mysql2");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "hung2712006",
  database: "court_booking_demo",
});

db.connect((err) => {
  if (err) {
    console.log("Connection error:", err);
    process.exit(1);
  } else {
    console.log("MySQL Connected");
    createTablesAndSeed();
  }
});

function createTablesAndSeed() {
  // Create courts table
  const createCourtsTable = `
    CREATE TABLE IF NOT EXISTS courts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price INT NOT NULL,
      status VARCHAR(50) DEFAULT 'available',
      image VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  // Create bookings table
  const createBookingsTable = `
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_name VARCHAR(255) NOT NULL,
      court_id INT NOT NULL,
      booking_date DATE,
      booking_time VARCHAR(30),
      total_price INT,
      payment_method VARCHAR(40) DEFAULT 'cash',
      paid TINYINT(1) DEFAULT 0,
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (court_id) REFERENCES courts(id)
    )
  `;

  db.query(createCourtsTable, (err) => {
    if (err) console.log("Error creating courts table:", err);
    else console.log("Courts table ensured");
    
    db.query(createBookingsTable, (err) => {
      if (err) console.log("Error creating bookings table:", err);
      else console.log("Bookings table ensured");

      const ensurePaidColumn = "ALTER TABLE bookings ADD COLUMN paid TINYINT(1) DEFAULT 0";
      db.query(ensurePaidColumn, (alterErr) => {
        if (alterErr && alterErr.code !== "ER_DUP_FIELDNAME") {
          console.log("Error ensuring paid column:", alterErr);
        }

        const ensurePaymentMethodColumn = "ALTER TABLE bookings ADD COLUMN payment_method VARCHAR(40) DEFAULT 'cash'";
        db.query(ensurePaymentMethodColumn, (paymentErr) => {
          if (paymentErr && paymentErr.code !== "ER_DUP_FIELDNAME") {
            console.log("Error ensuring payment_method column:", paymentErr);
          }

          // Clear and insert 20 courts
          const clearCourts = "DELETE FROM courts";
          db.query(clearCourts, (clearErr) => {
            if (clearErr) console.log("Error clearing courts:", clearErr);
            else {
              db.query("ALTER TABLE courts AUTO_INCREMENT = 1", (autoErr) => {
                if (autoErr) console.log("Error resetting court auto increment:", autoErr);
                insertCourts();
              });
            }
          });
        });
      });
    });
  });
}

function insertCourts() {
  const regularCourtImage = "https://images.pexels.com/photos/8007494/pexels-photo-8007494.jpeg?cs=srgb&dl=pexels-shvets-production-8007494.jpg&fm=jpg";
  const vipCourtImage = "https://images.pexels.com/photos/8933585/pexels-photo-8933585.jpeg?cs=srgb&dl=pexels-vishwanth07-8933585.jpg&fm=jpg";

  const regularCourts = Array.from({ length: 15 }, (_, index) => {
    const courtNumber = String(index + 1).padStart(2, "0");

    return {
      name: `Sân Thường ${courtNumber}`,
      price: 55000 + (index % 5) * 5000,
      status: index % 4 === 2 ? "busy" : "available",
      image: regularCourtImage,
    };
  });

  const vipCourts = Array.from({ length: 5 }, (_, index) => {
    const courtNumber = String(index + 1).padStart(2, "0");

    return {
      name: `Sân VIP ${courtNumber}`,
      price: 100000 + index * 15000,
      status: index === 2 ? "busy" : "available",
      image: vipCourtImage,
    };
  });

  const courts = [
    ...regularCourts,
    ...vipCourts,
  ];

  const insertQuery = "INSERT INTO courts (name, price, status, image) VALUES (?, ?, ?, ?)";
  
  let inserted = 0;
  courts.forEach((court) => {
    db.query(insertQuery, [court.name, court.price, court.status, court.image], (err) => {
      if (err) console.log("Error inserting court:", err);
      else {
        inserted++;
        if (inserted === courts.length) {
          console.log(`✓ Inserted ${inserted} courts`);
          seedBookings();
        }
      }
    });
  });
}

function seedBookings() {
  const clearBookings = "DELETE FROM bookings";
  db.query(clearBookings, (err) => {
    if (err) {
      console.log("Error clearing bookings:", err);
      finish();
      return;
    }

    db.query("ALTER TABLE bookings AUTO_INCREMENT = 1", (autoErr) => {
      if (autoErr) console.log("Error resetting booking auto increment:", autoErr);

      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const bookings = [
        { customer_name: "Sarah Jenkins", court_id: 1, booking_date: today, booking_time: "08:00 - 10:00", total_price: 150000, payment_method: "bank_transfer", paid: 1, status: "confirmed" },
        { customer_name: "Bảo trì", court_id: 2, booking_date: today, booking_time: "10:00 - 12:00", total_price: 0, payment_method: "cash", paid: 0, status: "maintenance" },
        { customer_name: "Nguyễn Minh", court_id: 3, booking_date: today, booking_time: "14:00 - 16:00", total_price: 100000, payment_method: "e_wallet", paid: 0, status: "pending" },
      ];

      const insertBooking = "INSERT INTO bookings (customer_name, court_id, booking_date, booking_time, total_price, payment_method, paid, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
      let inserted = 0;

      bookings.forEach((booking) => {
        db.query(insertBooking, [booking.customer_name, booking.court_id, booking.booking_date, booking.booking_time, booking.total_price, booking.payment_method, booking.paid, booking.status], (bookingErr) => {
          if (bookingErr) console.log("Error inserting booking:", bookingErr);
          inserted++;
          if (inserted === bookings.length) finish();
        });
      });
    });
  });
}

function finish() {
  db.end();
  process.exit(0);
}
