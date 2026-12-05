export default function Loading({ label = 'Đang tải dữ liệu' }) {
  return <div className="loading" role="status"><span className="spinner" />{label}</div>;
}
