import { Link, useLocation } from "react-router-dom";
import "../styles/admin.css";

function AdminLayout({ children }) {
  const loc = useLocation();

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <div className="admin-brand-section">
          <div className="admin-brand">MHB</div>
          <div className="admin-subtitle">Công quản trị</div>
        </div>

        {/* Menu quản trị để mở từng trang nghiệp vụ */}
        <nav className="admin-nav">
          <Link to="/" className={loc.pathname === "/" ? "active" : ""}>
            <span className="menu-icon">📊</span>
            <span>Bảng điều khiển</span>
          </Link>

          <Link to="/courts" className={loc.pathname === "/courts" ? "active" : ""}>
            <span className="menu-icon">🏐</span>
            <span>Quản lý sân</span>
          </Link>

          <Link to="/schedule" className={loc.pathname === "/schedule" ? "active" : ""}>
            <span className="menu-icon">📅</span>
            <span>Lịch trình</span>
          </Link>

          <Link to="/revenue" className={loc.pathname === "/revenue" ? "active" : ""}>
            <span className="menu-icon">📈</span>
            <span>Doanh thu</span>
          </Link>

          <Link to="/settings" className={loc.pathname === "/settings" ? "active" : ""}>
            <span className="menu-icon">⚙️</span>
            <span>Cài đặt</span>
          </Link>
        </nav>

        <div className="admin-footer">
          <div><a href="#">❓ Trung tâm trợ giúp</a></div>
          <div><a href="#" style={{color:"#dc2626"}}>🚪 Đăng xuất</a></div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-top">
          <div></div>

          <div style={{display:'flex',gap:12,alignItems:'center'}}>
            <button className="btn btn-ghost btn-icon">🔔</button>
            <button className="btn btn-ghost btn-icon">⚙️</button>
            <div className="profile-btn">MG</div>
          </div>
        </header>

        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}

export default AdminLayout;