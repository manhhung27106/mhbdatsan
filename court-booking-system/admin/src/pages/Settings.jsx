import { useState } from "react";
import toast from "react-hot-toast";

function Settings() {
  const [settings, setSettings] = useState({
    businessName: "Sân Chơi MHB",
    email: "admin@mhb.vn",
    phone: "+84 9 1234 5678",
    address: "123 Đường Thái Bình, Quận 1, TP.HCM",
    timezone: "Asia/Ho_Chi_Minh",
    currency: "VND",
    maintenanceMode: false,
    emailNotifications: true,
  });

  const handleChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleSave = () => {
    toast.success("Cài đặt đã được lưu thành công!");
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>Cài đặt</h1>
        <p style={{ margin: 0, marginTop: 4, color: "#64748b", fontSize: 14 }}>
          Quản lý thông tin doanh nghiệp, múi giờ, và cài đặt thông báo.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 28 }}>
        <div>
          <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 6px 20px rgba(2,6,23,0.04)" }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: 18 }}>Thông tin doanh nghiệp</h3>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#0b1220", marginBottom: 6 }}>Tên doanh nghiệp</label>
              <input
                type="text"
                value={settings.businessName}
                onChange={(e) => handleChange("businessName", e.target.value)}
                style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #e6eef9", fontSize: 14 }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#0b1220", marginBottom: 6 }}>Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => handleChange("email", e.target.value)}
                style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #e6eef9", fontSize: 14 }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#0b1220", marginBottom: 6 }}>Điện thoại</label>
              <input
                type="tel"
                value={settings.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #e6eef9", fontSize: 14 }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#0b1220", marginBottom: 6 }}>Địa chỉ</label>
              <textarea
                value={settings.address}
                onChange={(e) => handleChange("address", e.target.value)}
                style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #e6eef9", fontSize: 14, fontFamily: "inherit", minHeight: 80 }}
              />
            </div>

            <h3 style={{ margin: "28px 0 20px 0", fontSize: 18 }}>Tuỳ chọn hệ thống</h3>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#0b1220", marginBottom: 6 }}>Múi giờ</label>
              <select
                value={settings.timezone}
                onChange={(e) => handleChange("timezone", e.target.value)}
                style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #e6eef9", fontSize: 14 }}
              >
                <option>Asia/Ho_Chi_Minh</option>
                <option>Asia/Bangkok</option>
                <option>Asia/Singapore</option>
              </select>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#0b1220", marginBottom: 6 }}>Loại tiền tệ</label>
              <select
                value={settings.currency}
                onChange={(e) => handleChange("currency", e.target.value)}
                style={{ width: "100%", padding: 12, borderRadius: 8, border: "1px solid #e6eef9", fontSize: 14 }}
              >
                <option>VND</option>
                <option>USD</option>
                <option>SGD</option>
              </select>
            </div>

            <button
              onClick={handleSave}
              style={{
                width: "100%",
                padding: 12,
                background: "#0b63d8",
                color: "white",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 700,
                fontSize: 14,
                marginTop: 10,
              }}
            >
              Lưu cài đặt
            </button>
          </div>
        </div>

        <div>
          <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 6px 20px rgba(2,6,23,0.04)" }}>
            <h3 style={{ margin: "0 0 20px 0", fontSize: 18 }}>Tính năng</h3>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) => handleChange("maintenanceMode", e.target.checked)}
                  style={{ width: 18, height: 18, cursor: "pointer" }}
                />
                <label style={{ flex: 1, cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#0b1220" }}>Chế độ bảo trì</label>
              </div>
              <p style={{ margin: "6px 0 0 28px", fontSize: 12, color: "#64748b" }}>Tạm dừng hoạt động cho khách hàng</p>
            </div>

            <div style={{ marginBottom: 20, paddingBottom: 20, borderBottom: "1px solid #eef2f7" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) => handleChange("emailNotifications", e.target.checked)}
                  style={{ width: 18, height: 18, cursor: "pointer" }}
                />
                <label style={{ flex: 1, cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#0b1220" }}>Thông báo Email</label>
              </div>
              <p style={{ margin: "6px 0 0 28px", fontSize: 12, color: "#64748b" }}>Nhận thông báo đặt sân mới</p>
            </div>

            <div>
              <h4 style={{ margin: "0 0 12px 0", fontSize: 14, fontWeight: 600, color: "#0b1220" }}>Thông tin tài khoản</h4>
              <div style={{ fontSize: 12, color: "#64748b", lineHeight: "1.6" }}>
                <p style={{ margin: "4px 0" }}>Phiên bản: 1.0.0</p>
                <p style={{ margin: "4px 0" }}>API: v3</p>
                <p style={{ margin: "4px 0" }}>Dung lượng: 2.3 GB</p>
              </div>
              <button
                style={{
                  width: "100%",
                  padding: 10,
                  marginTop: 12,
                  background: "transparent",
                  border: "1px solid #e6eef9",
                  color: "#0b1220",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                Xem thêm
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
