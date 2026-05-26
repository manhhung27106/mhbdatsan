import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

function Revenue() {
  const chartData = [
    { date: "1 Tháng", revenue: 2400, bookings: 24 },
    { date: "5 Tháng", revenue: 3210, bookings: 28 },
    { date: "10 Tháng", revenue: 2290, bookings: 20 },
    { date: "15 Tháng", revenue: 2000, bookings: 18 },
    { date: "20 Tháng", revenue: 2181, bookings: 22 },
    { date: "25 Tháng", revenue: 2500, bookings: 26 },
    { date: "30 Tháng", revenue: 2100, bookings: 30 },
  ];

  const topCourts = [
    { court: "Sân Thường 01", revenue: 15000, bookings: 45, growth: "+12%" },
    { court: "Sân Thường 02", revenue: 12500, bookings: 38, growth: "+8%" },
    { court: "Sân VIP 01", revenue: 11200, bookings: 35, growth: "+5%" },
    { court: "Sân VIP 02", revenue: 9800, bookings: 28, growth: "+3%" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>Doanh thu</h1>
        <p style={{ margin: 0, marginTop: 4, color: "#64748b", fontSize: 14 }}>
          Phân tích doanh thu theo thời gian và hiệu suất từng sân.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, marginBottom: 28 }}>
        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(2,6,23,0.04)",
            borderLeft: "3px solid #0b63d8",
          }}
        >
          <p style={{ margin: 0, fontSize: 13, color: "#64748b", fontWeight: 600 }}>Doanh thu tháng này</p>
          <p style={{ margin: "8px 0 0 0", fontSize: 28, fontWeight: 800, color: "#0b63d8" }}>$45,230</p>
          <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#10b981" }}>+ 18% so với tháng trước</p>
        </div>

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(2,6,23,0.04)",
            borderLeft: "3px solid #10b981",
          }}
        >
          <p style={{ margin: 0, fontSize: 13, color: "#64748b", fontWeight: 600 }}>Tổng lượt đặt</p>
          <p style={{ margin: "8px 0 0 0", fontSize: 28, fontWeight: 800, color: "#10b981" }}>215</p>
          <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#10b981" }}>+ 12% tăng trưởng</p>
        </div>

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(2,6,23,0.04)",
            borderLeft: "3px solid #f59e0b",
          }}
        >
          <p style={{ margin: 0, fontSize: 13, color: "#64748b", fontWeight: 600 }}>Doanh thu trung bình</p>
          <p style={{ margin: "8px 0 0 0", fontSize: 28, fontWeight: 800, color: "#f59e0b" }}>$210</p>
          <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#64748b" }}>Mỗi lượt đặt</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 28 }}>
        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(2,6,23,0.04)",
          }}
        >
          <h3 style={{ margin: "0 0 16px 0", fontSize: 16 }}>Xu hướng doanh thu</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #eef2f7", borderRadius: 8 }} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#0b63d8" name="Doanh thu" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          style={{
            background: "white",
            padding: 20,
            borderRadius: 12,
            boxShadow: "0 6px 20px rgba(2,6,23,0.04)",
          }}
        >
          <h3 style={{ margin: "0 0 16px 0", fontSize: 16 }}>Top sân hiệu suất</h3>
          {topCourts.map((court, idx) => (
            <div key={idx} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: idx !== topCourts.length - 1 ? "1px solid #eef2f7" : "none" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#0b1220" }}>{court.court}</p>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginTop: 6 }}>
                <div>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Doanh thu</p>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#0b1220" }}>${court.revenue.toLocaleString()}</p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Lượt đặt</p>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#0b1220" }}>{court.bookings}</p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Tăng trưởng</p>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: "#10b981" }}>{court.growth}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Revenue;
