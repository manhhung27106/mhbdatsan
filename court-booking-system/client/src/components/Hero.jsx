function Hero() {
  return (
    <section className="hero hero-split">
      <div className="hero-copy">
        <div className="hero-kicker">MHB Court Booking</div>
        <h1 className="hero-title">Sân cầu lông tốt nhất cho trận đấu tiếp theo</h1>

        <p className="hero-sub">
          Đặt sân nhanh, xem lịch trống theo thời gian thực và cập nhật tin tức cầu lông nổi bật ngay trên một màn hình.
        </p>

        {/* Hai nút này hiện là nút giao diện giới thiệu, chưa gắn điều hướng trực tiếp */}
        <div className="hero-actions">
          <button className="primary">Đặt sân ngay</button>
          <button className="secondary">Xem tin thể thao</button>
        </div>

        {/* Các số liệu này chỉ dùng để tạo cảm giác trực quan cho trang chủ */}
        <div className="hero-stats">
          <div className="hero-stat">
            <strong>20+</strong>
            <span>Sân sẵn sàng</span>
          </div>
          <div className="hero-stat">
            <strong>24/7</strong>
            <span>Đặt sân linh hoạt</span>
          </div>
          <div className="hero-stat">
            <strong>100%</strong>
            <span>Hiển thị lịch trống</span>
          </div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-image hero-image-main">
          <img
            src="https://images.pexels.com/photos/8933585/pexels-photo-8933585.jpeg?cs=srgb&dl=pexels-vishwanth07-8933585.jpg&fm=jpg"
            alt="Sân cầu lông hiện đại"
          />
        </div>

        <div className="hero-image hero-image-secondary">
          <img
            src="https://images.pexels.com/photos/8007497/pexels-photo-8007497.jpeg?cs=srgb&dl=pexels-shvets-production-8007497.jpg&fm=jpg"
            alt="Cầu lông thi đấu"
          />
        </div>

        <div className="hero-badge hero-badge-top">Giải đấu mới mỗi tuần</div>
        <div className="hero-badge hero-badge-bottom">Ưu tiên sân VIP buổi tối</div>
      </div>
    </section>
  );
}

export default Hero;