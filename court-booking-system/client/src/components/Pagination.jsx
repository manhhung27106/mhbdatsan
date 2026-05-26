function Pagination({ page, totalPages, onChange }) {
  const pages = [];
  for (let i = 1; i <= totalPages; i++) pages.push(i);

  return (
    <div className="pagination">
      <button onClick={() => onChange(Math.max(1, page - 1))} className="p-btn">◀</button>

      {pages.map((p) => (
        <button
          key={p}
          className={p === page ? "p-btn active" : "p-btn"}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}

      <button onClick={() => onChange(Math.min(totalPages, page + 1))} className="p-btn">▶</button>
    </div>
  );
}

export default Pagination;
