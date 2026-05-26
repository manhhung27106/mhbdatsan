import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import api from "../services/api";

function Courts() {
  const [courts, setCourts] = useState([]);
  const [editingCourtId, setEditingCourtId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    price: "",
    status: "available",
    image: "",
  });

  useEffect(() => {
    fetchCourts();
  }, []);

  const fetchCourts = async () => {
    try {
      const res = await api.get("/courts");

      setCourts(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const resetForm = () => {
    setEditingCourtId(null);
    setForm({
      name: "",
      price: "",
      status: "available",
      image: "",
    });
  };

  const uploadImage = async (file) => {
    if (!file) return;
    
    // Preview ngay lập tức khi chọn file
    const reader = new FileReader();
    reader.onload = (e) => {
      setForm((current) => ({
        ...current,
        image: e.target.result, // Data URL preview
        _isUploading: true,
      }));
    };
    reader.readAsDataURL(file);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await api.post("/uploads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setForm((current) => ({
        ...current,
        image: res.data.imageUrl, // Thay thế preview bằng URL thực từ server
        _isUploading: false,
      }));

      toast.success("Đã tải ảnh lên");
    } catch (error) {
      console.log(error);
      toast.error("Lỗi tải ảnh lên");
      setForm((current) => ({
        ...current,
        _isUploading: false,
      }));
    }
  };

  const handleEdit = (court) => {
    setEditingCourtId(court.id);
    setForm({
      name: court.name || "",
      price: String(court.price ?? ""),
      status: court.status || "available",
      image: court.image || "",
    });
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.price) {
      toast.error("Vui lòng nhập tên sân và giá");
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        status: form.status,
        image: form.image,
      };

      if (editingCourtId) {
        await api.put(`/courts/${editingCourtId}`, payload);
        toast.success("Cập nhật sân thành công");
      } else {
        await api.post("/courts", payload);
        toast.success("Thêm sân thành công");
      }

      resetForm();

      fetchCourts();
    } catch (error) {
      console.log(error);
      toast.error("Không thể lưu sân");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteCourt = async (id) => {
    try {
      await api.delete(`/courts/${id}`);

      toast.success("Đã xóa sân");

      if (editingCourtId === id) {
        resetForm();
      }

      fetchCourts();
    } catch (error) {
      console.log(error);
      toast.error("Không thể xóa sân");
    }
  };

  const totalCourts = courts.length;
  const availableCourts = courts.filter((court) => court.status === "available").length;
  const busyCourts = totalCourts - availableCourts;

  return (
    <div className="court-admin-page">
      <div className="court-admin-hero">
        <div>
          <h1 className="court-admin-title">Quản lý sân cầu lông</h1>
          <p className="court-admin-subtitle">Sửa giá tiền, đổi ảnh và cập nhật trạng thái sân ngay trong một màn hình.</p>
        </div>

        <div className="court-admin-stats">
          <div className="court-admin-stat">
            <span>Tổng sân</span>
            <strong>{totalCourts}</strong>
          </div>
          <div className="court-admin-stat">
            <span>Còn trống</span>
            <strong>{availableCourts}</strong>
          </div>
          <div className="court-admin-stat">
            <span>Đang bận</span>
            <strong>{busyCourts}</strong>
          </div>
        </div>
      </div>

      <div className="court-admin-grid">
        <div className="table-card court-admin-panel">
          <div className="court-admin-panel-head">
            <div>
              <h3>{editingCourtId ? `Chỉnh sửa sân #${editingCourtId}` : "Thêm sân mới"}</h3>
              <p>{editingCourtId ? "Cập nhật tên, giá, ảnh và trạng thái của sân." : "Tạo sân mới với ảnh, giá và trạng thái mặc định."}</p>
            </div>

            {editingCourtId && (
              <button className="btn btn-ghost" onClick={resetForm}>Hủy chỉnh sửa</button>
            )}
          </div>

          <div className="toolbar court-admin-form">
            <input className="field-control" type="text" placeholder="Tên sân cầu lông" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

            <input className="field-control" type="number" placeholder="Giá" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />

            <select className="field-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="available">Còn trống</option>
              <option value="busy">Đang bận</option>
            </select>

            <label className="field-file-label">
              <input className="field-file-hidden" type="file" onChange={(e) => uploadImage(e.target.files[0])} accept="image/*" />
              <span>{form._isUploading ? "Đang tải..." : form.image ? "Đã chọn ảnh" : "Chọn ảnh"}</span>
            </label>

            <button className="btn btn-primary" onClick={handleSubmit} disabled={isSaving}>
              {isSaving ? "Đang lưu..." : editingCourtId ? "Lưu thay đổi" : "Thêm sân"}
            </button>
          </div>

          {form.image && (
            <div className="court-admin-preview">
              <img src={form.image} alt="Xem trước sân" />
              <div>
                <p>Ảnh {form._isUploading ? "sẽ được" : "đã được"} chọn</p>
                <span>{form._isUploading ? "Đang tải lên server..." : "Ảnh này sẽ được lưu khi bạn bấm lưu."}</span>
              </div>
            </div>
          )}
        </div>

        <div className="table-card court-admin-table-wrap">
          <div className="court-admin-panel-head" style={{ marginBottom: 12 }}>
            <div>
              <h3>Danh sách sân</h3>
              <p>Nhấn Sửa để cập nhật tên, giá tiền hoặc ảnh sân.</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Ảnh</th>
                <th>Tên sân</th>
                <th>Giá</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {courts.map((court) => (
                <tr key={court.id}>
                  <td>{court.id}</td>

                  <td>
                    <img src={court.image} alt={court.name} style={{ width: 120, height: 76, objectFit: "cover", borderRadius: 10 }} />
                  </td>

                  <td>
                    <div style={{ fontWeight: 800, color: "#0b1220" }}>{court.name}</div>
                    <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>Mã sân {String(court.id).padStart(2, "0")}</div>
                  </td>

                  <td>{Number(court.price || 0).toLocaleString()} VND</td>

                  <td>
                    <span className={`court-status-pill ${court.status === "available" ? "ok" : "busy"}`}>
                      {court.status === "available" ? "Còn trống" : "Đang bận"}
                    </span>
                  </td>

                  <td>
                    <div className="court-row-actions">
                      <button className="btn btn-ghost" onClick={() => handleEdit(court)}>Sửa</button>
                      <button className="btn btn-danger" onClick={() => deleteCourt(court.id)}>Xóa</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Courts;