export default function RoomFilters({ filters, onChange }) {
  const set = (key) => (event) => onChange({ ...filters, [key]: event.target.value, page: 1 });
  return (
    <div className="filters card">
      <label className="filter-search"><span>Tìm phòng</span><input className="input" value={filters.search} onChange={set('search')} placeholder="Mã phòng, tiện nghi..." /></label>
      <label><span>Trạng thái</span><select className="select" value={filters.status} onChange={set('status')}><option value="">Tất cả</option><option value="vacant">Còn trống</option><option value="occupied">Đang thuê</option><option value="maintenance">Đang sửa</option></select></label>
      <label><span>Giá tối đa</span><select className="select" value={filters.maxPrice} onChange={set('maxPrice')}><option value="">Không giới hạn</option><option value="3000000">3 triệu</option><option value="4000000">4 triệu</option><option value="5000000">5 triệu</option></select></label>
      <label><span>Diện tích từ</span><select className="select" value={filters.minArea} onChange={set('minArea')}><option value="">Bất kỳ</option><option value="20">20 m²</option><option value="25">25 m²</option><option value="30">30 m²</option></select></label>
    </div>
  );
}
