import { useEffect, useState } from "react";

import api from "../services/api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const [stats, setStats] = useState({
    totalCourts: 0,
    totalBookings: 0,
    todayBookings: 0,
    chartData: [],
    recentBookings: [],
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/stats");

      setStats(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24}}>
        <div>
          <h1 style={{margin:0,fontSize:32,fontWeight:800}}>Bảng điều khiển</h1>
          <p style={{margin:0,marginTop:4,color:'#64748b',fontSize:14}}>Trạng thái tổng quát của hệ thống sân cầu lông và chỉ số hằng ngày.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card" style={{borderLeft:'3px solid #0b63d8'}}>
          <div className="stat-header">
            <h4>Doanh thu hôm nay</h4>
            <span className="badge badge-success">+12%</span>
          </div>
          <div className="value" style={{color:'#0b63d8'}}>$4,250</div>
          <p className="stat-footer">So với hôm qua</p>
        </div>

        <div className="stat-card" style={{borderLeft:'3px solid #10b981'}}>
          <div className="stat-header">
            <h4>Tổng lượt đặt</h4>
            <span className="badge badge-success">+5%</span>
          </div>
          <div className="value" style={{color:'#10b981'}}>{stats.totalBookings}</div>
          <p className="stat-footer">Từ đầu tháng</p>
        </div>

        <div className="stat-card" style={{borderLeft:'3px solid #f59e0b'}}>
          <div className="stat-header">
            <h4>Sân đang hoạt động</h4>
            <span className="badge badge-info">18</span>
          </div>
          <div className="value" style={{color:'#f59e0b'}}>{stats.totalCourts} / 20</div>
          <p className="stat-footer">Hoạt động bình thường</p>
        </div>

        <div className="stat-card" style={{borderLeft:'3px solid #ef4444'}}>
          <div className="stat-header">
            <h4>Đang bảo trì</h4>
            <span className="badge badge-danger">2</span>
          </div>
          <div className="value" style={{color:'#ef4444'}}>2 Sân</div>
          <p className="stat-footer">Dự kiến xong tuần sau</p>
        </div>
      </div>

      <div className="chart-card">
        <h3>Phân tích đặt sân</h3>
        <p style={{margin:'0 0 14px 0',fontSize:13,color:'#64748b'}}>Xu hướng đặt sân trong 7 ngày gần đây</p>
        <div style={{width:'100%',height:320}}>
          <ResponsiveContainer>
            <LineChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
              <XAxis dataKey="booking_date" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #eef2f7", borderRadius: 8 }} />
              <Line type="monotone" dataKey="total" stroke="#0b63d8" name="Số lượt đặt" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="table-card">
        <h3>Đặt sân gần đây</h3>
        <p style={{margin:'0 0 14px 0',fontSize:13,color:'#64748b'}}>Danh sách 10 lượt đặt sân mới nhất</p>
        <table>
          <thead>
            <tr>
              <th>Khách hàng</th>
              <th>Sân</th>
              <th>Ngày đặt</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentBookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.customer_name || "Khách lẻ"}</td>
                <td>{booking.court_name || "Sân N/A"}</td>
                <td>{booking.booking_date || "-"}</td>
                <td>
                  <span style={{
                    padding: "4px 10px",
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    background: booking.status === "confirmed" ? "#d1fae5" : booking.status === "pending" ? "#fed7aa" : "#fecaca",
                    color: booking.status === "confirmed" ? "#065f46" : booking.status === "pending" ? "#92400e" : "#991b1b",
                  }}>
                    {booking.status === "confirmed" ? "✓ Xác nhận" : booking.status === "pending" ? "⏳ Chờ xử lý" : "✕ Hủy"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;