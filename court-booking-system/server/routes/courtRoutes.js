const express = require("express");

const router = express.Router();

const db = require("../config/db");

// Lấy danh sách sân cho cả client và admin
router.get("/", (req, res) => {
  db.query(
    "SELECT * FROM courts",
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(result);
    }
  );
});

// Tạo sân mới từ trang quản lý sân của admin
router.post("/", (req, res) => {
  const {
    name,
    price,
    status,
    image,
  } = req.body;

  const sql = `
    INSERT INTO courts
    (
      name,
      price,
      status,
      image
    )
    VALUES (?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, price, status, image],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Court Created",
      });
    }
  );
});

// Cập nhật thông tin sân
router.put("/:id", (req, res) => {
  const {
    name,
    price,
    status,
    image,
  } = req.body;

  const sql = `
    UPDATE courts
    SET
      name = ?,
      price = ?,
      status = ?,
      image = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      name,
      price,
      status,
      image,
      req.params.id,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Court Updated",
      });
    }
  );
});

// Xóa sân khỏi hệ thống
router.delete("/:id", (req, res) => {
  db.query(
    "DELETE FROM courts WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json({
        message: "Court Deleted",
      });
    }
  );
});

module.exports = router;