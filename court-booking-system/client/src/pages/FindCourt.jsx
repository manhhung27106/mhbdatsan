import { useEffect, useState } from "react";
import api from "../services/api";
import CourtCard from "../components/CourtCard";
import FilterBar from "../components/FilterBar";
import Pagination from "../components/Pagination";
import "../styles/courts.css";
import "../styles/pages.css";

function FindCourt() {
  const [courts, setCourts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchCourts();
  }, []);

  // Lấy dữ liệu sân để người dùng tìm và đặt nhanh
  const fetchCourts = async () => {
    try {
      const res = await api.get("/courts");
      setCourts(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // Lọc sân ngay trên client để phản hồi nhanh khi gõ và chọn trạng thái
  const filteredCourts = courts.filter((court) => {
    const matchSearch = court.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" ? true : court.status === filter;
    return matchSearch && matchFilter;
  });

  const perPage = 6;
  const paged = filteredCourts.slice((page - 1) * perPage, page * perPage);

  // Giống trang Courts: lưu sân đã chọn rồi chuyển sang thanh toán
  const handleBook = (court) => {
    localStorage.setItem("selectedCourt", JSON.stringify(court));
    window.location.href = "/checkout";
  };

  return (
    <div className="page">
      <div className="find-hero">
        <h1>Tìm sân cầu lông</h1>
        <p>Khám phá các sân cầu lông được xếp hạng cao mỗi ngày.</p>
      </div>

      <FilterBar onSearch={setSearch} onFilter={setFilter} />

      <section className="section">
        <h3 className="section-title">Kết quả tìm kiếm sân cầu lông ({filteredCourts.length} sân)</h3>
        <div className="court-grid">
          {paged.map((court) => (
            <CourtCard key={court.id} court={court} onBook={handleBook} />
          ))}
        </div>
      </section>

      <Pagination page={page} totalPages={Math.ceil(filteredCourts.length / perPage)} onChange={setPage} />
    </div>
  );
}

export default FindCourt;