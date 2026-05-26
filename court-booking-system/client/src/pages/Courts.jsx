import { useEffect, useState } from "react";

import api from "../services/api";

import CourtCard from "../components/CourtCard";
import FilterBar from "../components/FilterBar";
import Pagination from "../components/Pagination";
import Hero from "../components/Hero";

import "../styles/courts.css";

function Courts() {
  const [courts, setCourts] = useState([]);

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourts();
  }, []);

  // Tải danh sách sân từ backend khi page vừa mở
  const fetchCourts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/courts");

      setCourts(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // Lưu sân đã chọn để trang checkout đọc lại sau đó
  const handleBook = (court) => {
    localStorage.setItem("selectedCourt", JSON.stringify(court));

    window.location.href = "/checkout";
  };

  // Lọc sân theo chuỗi tìm kiếm và theo trạng thái
  const filteredCourts = courts.filter((court) => {
    const matchSearch = court.name.toLowerCase().includes(search.toLowerCase());

    const matchFilter = filter === "all" ? true : court.status === filter;

    return matchSearch && matchFilter;
  });

  // Chia nhóm VIP và sân thường để hiển thị thành từng cụm
  const vip = filteredCourts.filter((c) => c.price >= 80000);
  const normal = filteredCourts.filter((c) => c.price < 80000);

  const [page, setPage] = useState(1);
  const perPage = 6;
  const paged = (items) => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="title">Sân cầu lông hiện có</h1>

        <p>Tìm và đặt sân cầu lông phù hợp cho trận đấu tiếp theo của bạn.</p>
      </header>

      <Hero />

      {/* Bộ lọc này nhận dữ liệu tìm kiếm và trạng thái từ FilterBar */}
      <FilterBar onSearch={setSearch} onFilter={setFilter} />

      <section className="section">
        {vip.length > 0 && (
          <>
            <h3 className="section-title">Sân cầu lông VIP ({vip.length} sân)</h3>

            <div className="court-grid">
              {paged(vip).map((court) => (
                <CourtCard key={court.id} court={court} onBook={handleBook} />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="section">
        <h3 className="section-title">Sân cầu lông thường ({normal.length} sân)</h3>

        <div className="court-grid">
          {paged(normal).map((court) => (
            <CourtCard key={court.id} court={court} onBook={handleBook} />
          ))}
        </div>
      </section>

      <Pagination
        page={page}
        totalPages={Math.max(1, Math.ceil((vip.length + normal.length) / perPage))}
        onChange={(p) => setPage(p)}
      />
    </div>
  );
}

export default Courts;