import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';
import { useFetch } from '../hooks/useFetch';
import Loading from '../components/common/Loading';
import Notice from '../components/common/Notice';
import Pagination from '../components/common/Pagination';
import RoomCard from '../components/common/RoomCard';
import RoomFilters from '../components/common/RoomFilters';

export default function HomePage() {
  const [filters, setFilters] = useState({ status: 'vacant', maxPrice: '', minArea: '', search: '', page: 1 });
  const debouncedSearch = useDebounce(filters.search);
  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(filters.page), limit: '8' });
    ['status', 'maxPrice', 'minArea'].forEach((key) => { if (filters[key]) params.set(key, filters[key]); });
    if (debouncedSearch) params.set('search', debouncedSearch);
    return `/rooms?${params.toString()}`;
  }, [filters.page, filters.status, filters.maxPrice, filters.minArea, debouncedSearch]);
  const { data, loading, error } = useFetch(query);
  const rooms = data?.items || [];
  async function submitLead(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const result = await apiFetch('/leads', { method: 'POST', body: JSON.stringify({ name: form.get('name'), phone: form.get('phone'), roomId: form.get('roomId') }) });
      window.alert(result.message); formElement.reset();
    } catch (requestError) { window.alert(requestError.message); }
  }
  return <>
    <section className="hero"><div className="hero-copy"><div className="eyebrow hero-eyebrow"><span className="dot" /> MỘT NƠI Ở, NHIỀU ĐIỀU AN TÂM</div><h1>Tìm căn phòng<br /><em>vừa với mình.</em></h1><p>Phòng rõ giá, rõ tiện nghi. Chủ trọ quản lý hợp đồng, hóa đơn và yêu cầu sửa chữa ngay trên một nơi.</p><div className="hero-actions"><a className="btn btn-dark" href="#rooms">Khám phá phòng <span>↓</span></a><Link to="/login" className="text-link">Tôi là chủ trọ <span>↗</span></Link></div><div className="hero-footnote"><span>01</span><span>NHÀ TRỌ AN BÌNH · HÀ NỘI</span></div></div><div className="hero-art"><div className="sun-orb" /><div className="art-building"><span className="art-roof" /><span className="art-window window-one" /><span className="art-window window-two" /><span className="art-window window-three" /><span className="art-window window-four" /><span className="art-door" /><span className="art-plant" /></div><div className="art-note"><span>01 / 06</span><b>Một chốn nhỏ,<br />một nhịp sống riêng.</b></div><span className="art-scribble">Ở đây, bạn<br />có thể thở.</span></div></section>
    <section id="rooms" className="section-block"><div className="section-heading"><div><div className="eyebrow">DANH SÁCH PHÒNG</div><h2>Chọn nơi bắt đầu</h2></div><span className="result-count">{data?.total || 0} phòng trong hệ thống</span></div><RoomFilters filters={filters} onChange={setFilters} /><Notice tone="error">{error}</Notice>{loading ? <Loading /> : rooms.length ? <div className="room-grid">{rooms.map((room) => <RoomCard key={room._id} room={room} />)}</div> : <div className="empty-state">Không tìm thấy phòng phù hợp. Thử nới bộ lọc nhé.</div>}<Pagination page={data?.page || 1} totalPages={data?.totalPages || 1} onChange={(page) => setFilters({ ...filters, page })} /></section>
    <section className="contact-band"><div><div className="eyebrow">CHƯA BIẾT BẮT ĐẦU TỪ ĐÂU?</div><h2>Để lại lời nhắn,<br />chúng mình gọi lại.</h2></div><form className="quick-lead" onSubmit={submitLead}><input className="input" name="name" required placeholder="Tên của bạn" /><input className="input" name="phone" required placeholder="Số điện thoại" /><select className="select" name="roomId" required defaultValue=""><option value="" disabled>Chọn phòng muốn hỏi</option>{rooms.map((room) => <option key={room._id} value={room._id}>{room.code} — {room.price?.toLocaleString('vi-VN')} đ/tháng</option>)}</select><button className="btn btn-light">Gửi lời nhắn <span>↗</span></button></form></section>
  </>;
}
