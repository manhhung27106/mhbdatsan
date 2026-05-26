import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="top-nav">
      <div className="nav-left">
        <div className="logo">MHB</div>

        <div className="nav-links">
          <Link to="/courts">Sân</Link>
          <Link to="/find-court">Đặt chỗ</Link>
          <Link to="/history">Hỗ trợ</Link>
        </div>
      </div>

      <div className="nav-right">
        <button className="icon-btn">🔍</button>
        <button className="icon-btn">🔔</button>
        <button className="profile-btn">◯</button>
      </div>
    </nav>
  );
}

export default Navbar;