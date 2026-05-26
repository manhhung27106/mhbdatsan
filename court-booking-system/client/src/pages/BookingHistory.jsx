import { useEffect, useState } from "react";

import api from "../services/api";
import toast from "react-hot-toast";
import "../styles/pages.css";

function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [page, setPage] = useState(1);
  const perPage = 6;

  useEffect(() => {
    fetchBookings();
  }, []);

  // Đọc toàn bộ booking để hiển thị lịch sử cho người dùng
  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings");

      setBookings(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // Phân trang ngay trên client vì dữ liệu lịch sử không cần lọc phức tạp
  const paged = bookings.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(bookings.length / perPage);

  // Đổi trạng thái booking thành nhãn dễ đọc trên UI
  const getStatusClass = (status) => {
    if (status === "confirmed") return "confirmed";
    if (status === "cancelled") return "cancelled";
    return "pending";
  };

  const handleUserCancel = async (booking) => {
    if (booking.status === "confirmed") {
      toast.error("Booking đã được admin xác nhận, không thể hủy từ phía user.");
      return;
    }

    if (booking.status === "cancelled") {
      toast("Booking này đã hủy trước đó.");
      return;
    }

    const approved = window.confirm("Bạn có chắc muốn hủy booking này không?");
    if (!approved) return;

    try {
      await api.put(`/bookings/${booking.id}/cancel-by-user`);
      toast.success("Đã hủy booking thành công.");
      fetchBookings();
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.error || "Không thể hủy booking.");
    }
  };

  return (
    <div className="page">
      <h1 style={{ margin: 0 }}>Lịch sử đặt sân</h1>
      <p style={{ color: "#64748b", marginTop: 6 }}>Xem lại các phiên đã qua và quản lý các đặt chỗ sắp tới của bạn.</p>

      <div className="booking-grid" style={{ marginTop: 20 }}>
        {paged.map((booking) => (
          <div key={booking.id} className="booking-card">
            <div className="booking-card-header">
              <h4 style={{ margin: 0 }}>{booking.court_name}</h4>
              <div className={`booking-status ${getStatusClass(booking.status)}`}>
                {booking.status === "confirmed" ? "Đã xác nhận" : booking.status === "cancelled" ? "Đã hủy" : "Chờ xác nhận"}
              </div>
            </div>

            <div className="booking-card-body">
              <div className="booking-item"><strong>Khách:</strong> <span className="booking-item-val">{booking.customer_name}</span></div>
              <div className="booking-item"><strong>Ngày:</strong> <span className="booking-item-val">{booking.booking_date}</span></div>
              <div className="booking-item"><strong>Giờ:</strong> <span className="booking-item-val">{booking.booking_time}</span></div>
              <div className="booking-item"><strong>Giá:</strong> <span className="booking-item-val">{booking.total_price.toLocaleString()} VND</span></div>
            </div>

            <div className="booking-actions">
              {/* Hai nút này hiện chỉ là giao diện, chưa gắn hành động cụ thể */}
              <button className="btn-sm ghost">Xem chi tiết</button>
              {booking.status === "pending" && (
                <button className="btn-sm ghost" onClick={() => handleUserCancel(booking)}>
                  Hủy sân
                </button>
              )}
              {booking.status === "confirmed" && (
                <button className="btn-sm ghost" disabled title="Đơn đã được admin xác nhận">
                  Đã xác nhận
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="pagination" style={{ marginTop: 28 }}>
        <button className="p-btn" onClick={() => setPage(Math.max(1, page - 1))}>◀</button>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button key={i + 1} className={`p-btn ${page === i + 1 ? "active" : ""}`} onClick={() => setPage(i + 1)}>{i + 1}</button>
        ))}
        <button className="p-btn" onClick={() => setPage(Math.min(totalPages, page + 1))}>▶</button>
      </div>
    </div>
  );
}

export default BookingHistory;