import Hero from "../components/Hero";

function Home() {
  const highlights = [
    {
      title: "Lịch trống theo thời gian thực",
      text: "Quan sát khung giờ trống và đặt sân ngay từ trang chủ.",
    },
    {
      title: "Ưu tiên sân VIP và sân thường",
      text: "Dễ dàng chọn hạng sân phù hợp cho tập luyện hoặc thi đấu.",
    },
    {
      title: "Tin tức cầu lông nổi bật",
      text: "Cập nhật giải đấu, mẹo kỹ thuật và xu hướng dụng cụ mới.",
    },
  ];

  const news = [
    {
      title: "Ba bài tập ngắn giúp cải thiện phản xạ trên sân",
      tag: "Kỹ thuật",
      image: "https://images.unsplash.com/photo-1547347298-4074fc3086f0?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Giải cầu lông phong trào khu vực mở lịch đăng ký mới",
      tag: "Giải đấu",
      image: "https://images.unsplash.com/photo-1519750157634-b6d493a0f77c?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Chọn giày và vợt phù hợp để chơi an toàn hơn",
      tag: "Thiết bị",
      image: "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80",
    },
  ];

  return (
    <div className="home-page">
      <Hero />

      <section className="home-intro-grid">
        {highlights.map((item) => (
          <article key={item.title} className="home-feature-card">
            <div className="home-feature-icon">🏸</div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>

      <section className="home-news-section">
        <div className="section-heading">
          <div>
            <h2>Tin tức cầu lông</h2>
            <p>Các nội dung nổi bật để trang chủ nhìn sống động và có thông tin hơn.</p>
          </div>
          <button className="secondary">Xem tất cả</button>
        </div>

        <div className="home-news-grid">
          {news.map((item) => (
            <article key={item.title} className="home-news-card">
              <div className="home-news-image">
                <img src={item.image} alt={item.title} />
              </div>
              <div className="home-news-body">
                <span className="home-news-tag">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>
                  Bài viết ngắn giúp trang chủ có thêm chiều sâu, hình ảnh và cảm giác cập nhật thường xuyên.
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="home-footer-banner">
        <div>
          <h2>Đặt sân dễ hơn, xem tin tức nhanh hơn</h2>
          <p>
            Một giao diện gọn hơn, sáng hơn và đồng nhất hơn cho toàn bộ trải nghiệm.
          </p>
        </div>
        <button className="primary">Bắt đầu ngay</button>
      </section>
    </div>
  );
}

export default Home;