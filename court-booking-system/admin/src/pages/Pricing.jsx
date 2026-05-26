import { useState } from "react";
import toast from "react-hot-toast";

function Pricing() {
  const [pricingTiers, setPricingTiers] = useState([
    { id: 1, name: "Giá cơ bản", weekday: 45, weekend: 55, peakHours: "+$15.00", status: "active" },
    { id: 2, name: "Giá cao điểm", weekday: 65, weekend: 75, peakHours: "+$20.00", status: "active" },
  ]);

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  const handleEdit = (tier) => {
    setEditingId(tier.id);
    setFormData({ ...tier });
  };

  const handleSave = () => {
    setPricingTiers(pricingTiers.map((t) => (t.id === editingId ? formData : t)));
    setEditingId(null);
    toast.success("Cập nhập giá thành công!");
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800 }}>Quy định giá</h1>
        <p style={{ margin: 0, marginTop: 4, color: "#64748b", fontSize: 14 }}>
          Cấu hình giá theo giờ và phí phụ giá cao điểm cho các lượt đặt cơ sở vật chất.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 28 }}>
        <div>
          <div style={{ background: "white", borderRadius: 12, padding: 24, boxShadow: "0 6px 20px rgba(2,6,23,0.04)" }}>
            <h3 style={{ margin: "0 0 18px 0", fontSize: 18 }}>Các lớp giá</h3>

            {pricingTiers.map((tier) => (
              <div
                key={tier.id}
                style={{
                  border: "1px solid #eef2f7",
                  borderRadius: 12,
                  padding: 18,
                  marginBottom: 14,
                  borderLeft: editingId === tier.id ? "3px solid #0b63d8" : "3px solid #e6eef9",
                }}
              >
                {editingId === tier.id ? (
                  <div>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e6eef9", marginBottom: 10 }}
                    />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      <input
                        type="number"
                        value={formData.weekday}
                        onChange={(e) => setFormData({ ...formData, weekday: e.target.value })}
                        placeholder="Weekday"
                        style={{ padding: 10, borderRadius: 8, border: "1px solid #e6eef9" }}
                      />
                      <input
                        type="number"
                        value={formData.weekend}
                        onChange={(e) => setFormData({ ...formData, weekend: e.target.value })}
                        placeholder="Weekend"
                        style={{ padding: 10, borderRadius: 8, border: "1px solid #e6eef9" }}
                      />
                    </div>
                    <button
                      onClick={handleSave}
                      style={{
                        width: "100%",
                        padding: 10,
                        background: "#0b63d8",
                        color: "white",
                        border: "none",
                        borderRadius: 8,
                        marginTop: 10,
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      Lưu
                    </button>
                  </div>
                ) : (
                  <div>
                    <h4 style={{ margin: "0 0 8px 0", color: "#0b1220", fontSize: 16 }}>{tier.name}</h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
                      <div>
                        <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Thứ 2 - Thứ 6</p>
                        <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#0b63d8" }}>$ {tier.weekday.toFixed(2)}/giờ</p>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Thứ 7 - CN</p>
                        <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#10b981" }}>$ {tier.weekend.toFixed(2)}/giờ</p>
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Phụ phí</p>
                        <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#f59e0b" }}>{tier.peakHours}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleEdit(tier)}
                      style={{
                        padding: "6px 12px",
                        background: "transparent",
                        border: "1px solid #0b63d8",
                        color: "#0b63d8",
                        borderRadius: 8,
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 13,
                      }}
                    >
                      Chỉnh sửa
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ background: "white", borderRadius: 12, padding: 20, boxShadow: "0 6px 20px rgba(2,6,23,0.04)" }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: 16 }}>Ước tính giá</h3>
            <div style={{ border: "1px solid #eef2f7", borderRadius: 8, padding: 14, marginBottom: 12 }}>
              <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>Viết dự ước chí Thứ Năm, 4:00 CH - 6:00 CH (2 giờ)</p>
              <p style={{ margin: "8px 0 0 0", fontSize: 14, fontWeight: 600, color: "#0b1220" }}>Giá cơ bản (1 giờ)</p>
              <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#64748b" }}>$45.00</p>
            </div>
            <div style={{ borderTop: "1px solid #eef2f7", paddingTop: 12 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#0b1220" }}>Cơ bản + cao điểm (1 giờ)</p>
              <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "#64748b" }}>$60.00</p>
              <p style={{ margin: "8px 0 0 0", fontSize: 14, fontWeight: 800, color: "#0b63d8", display: "flex", justifyContent: "space-between" }}>
                <span>Tổng ước tính</span>
                <span>$105.00</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pricing;
