import { useEffect, useState } from "react";

import api from "../services/api";

function CourtSchedule() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await api.get("/bookings");

      setBookings(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/bookings/${id}`, { status });

      fetchBookings();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <h1 style={{margin:0}}>Lịch trình</h1>

      <div className="table-card" style={{marginTop:16}}>
        <table>
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Sân</th>
              <th>Ngày</th>
              <th>Giờ</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.customer_name}</td>
                <td>{booking.court_name}</td>
                <td>{booking.booking_date}</td>
                <td>{booking.booking_time}</td>
                <td>{booking.status}</td>
                <td>
                  <div className="schedule-actions">
                    <button className="btn btn-primary" onClick={() => updateStatus(booking.id, "confirmed")}>Xác nhận</button>
                    <button className="btn" onClick={() => updateStatus(booking.id, "cancelled")}>Hủy</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CourtSchedule;