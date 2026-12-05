export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return <nav className="pagination" aria-label="Phân trang"><button className="btn btn-outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Trước</button><span>Trang <b>{page}</b> / {totalPages}</span><button className="btn btn-outline" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Sau →</button></nav>;
}
