import { Link, useLocation } from "react-router-dom";
import "../styles/main.css";

function MainLayout({ children }) {
  const location = useLocation();

  return (
    <div className="app-root">
      <aside className="sidebar">
        <div className="brand">MHB</div>

        {/* Menu bên trái dẫn tới các trang chính của khách */}
        <nav className="side-nav">
          <Link
            to="/"
            className={location.pathname === "/" ? "active" : ""}
          >
            Sân chơi
          </Link>

          <Link
            to="/find-court"
            className={location.pathname === "/find-court" ? "active" : ""}
          >
            Đặt chỗ
          </Link>

          <Link
            to="/history"
            className={location.pathname === "/history" ? "active" : ""}
          >
            Lịch đặt
          </Link>

          <Link
            to="/"
            className={location.pathname.startsWith("/admin") ? "" : ""}
          >
            Hỗ trợ
          </Link>
        </nav>

        <div className="sidebar-footer">Đăng xuất</div>
      </aside>

      <div className="main-area">
        <main className="content">{children}</main>
      </div>
    </div>
  );
}

export default MainLayout;
