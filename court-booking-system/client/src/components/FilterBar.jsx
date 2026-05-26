import { useState } from "react";

function FilterBar({ onSearch, onFilter }) {
  const [query, setQuery] = useState("");

  const sports = ["Cầu lông"];

  return (
    <div className="filter-bar">
      <div className="search-row">
        {/* Ô tìm kiếm bắn giá trị lên page cha để lọc danh sách sân */}
        <input
          className="search-input"
          placeholder="Tìm kiếm sân theo tên hoặc số..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSearch?.(e.target.value);
          }}
        />

        {/* Chỉ hiển thị ngày hiện tại để tăng ngữ cảnh khi tìm sân */}
        <div className="date-box">{new Date().toLocaleDateString()}</div>

        {/* Lọc theo trạng thái sân: trống, đã đặt hoặc tất cả */}
        <select
          className="status-select"
          onChange={(e) => onFilter?.(e.target.value)}
        >
          <option value="all">Bất kỳ lúc nào</option>
          <option value="available">Còn trống</option>
          <option value="busy">Đã đặt</option>
        </select>
      </div>

      {/* Các nút thẻ chỉ là bộ lọc giao diện, chưa có xử lý riêng */}
      <div className="tags-row">
        <button className="tag active">Tất cả sân cầu lông</button>
        {sports.map((s) => (
          <button key={s} className="tag">
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterBar;
