function CourtCard({
  court,
  onBook,
}) {
  return (
    <div className="court-card">
      <img className="court-image" src={court.image} alt="" />

      {/* Giá hiển thị theo đơn vị nghìn để dễ đọc hơn */}
      <div className="price-tag">{(court.price/1000).toLocaleString()}k/giờ</div>
      <div className="status-ribbon">{court.status === "available" ? "CÒN TRỐNG" : "BẢO TRÌ"}</div>

      <div className="court-content">
        <div className="meta">
          <div className="badge">{court.type || "Cầu lông"}</div>

          <div
            className="status"
            style={{
              color: court.status === "available" ? "#059669" : "#e11d48",
              fontWeight: 700,
            }}
          >
            {court.status === "available" ? "Còn trống" : "Đã đặt"}
          </div>
        </div>

        <h2 className="court-name">{court.name}</h2>

        <p className="court-price">{court.price.toLocaleString()} VND</p>

        {/* Nút này truyền sân đã chọn lên page cha để đi tới checkout */}
        <button className="book-btn" onClick={() => onBook(court)}>
          Đặt Sân
        </button>
      </div>
    </div>
  );
}

export default CourtCard;