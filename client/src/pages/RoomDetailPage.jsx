import { Link, useParams } from 'react-router-dom';
import { formatVND } from '../api/client';
import { useFetch } from '../hooks/useFetch';
import Loading from '../components/common/Loading';
import Notice from '../components/common/Notice';
import StatusBadge from '../components/common/StatusBadge';
import LeadForm from '../components/common/LeadForm';

export default function RoomDetailPage() {
  const { id } = useParams();
  const { data: room, loading, error } = useFetch(`/rooms/${id}`);
  if (loading) return <Loading />;
  if (error || !room) return <div className="page-wrap"><Notice tone="error">{error || 'Không tìm thấy phòng.'}</Notice><Link className="text-link" to="/">← Trở về danh sách</Link></div>;
  return <div className="page-wrap"><Link className="back-link" to="/">← Tất cả phòng</Link><div className="detail-grid"><div><div className="detail-art"><span className="detail-art-label">AN BÌNH / {room.code}</span><span className="detail-art-number">{room.code?.slice(-3)}</span><span className="detail-art-caption">Chỗ ở thoáng sáng<br />cho nhịp sống của bạn.</span></div><section className="detail-section"><div className="eyebrow">VỊ TRÍ</div><h2>{room.building?.name}</h2><p className="muted">{room.building?.address}</p></section><section className="detail-section"><div className="eyebrow">VỀ CĂN PHÒNG</div><h2>{room.code}, có gì bên trong?</h2><p>{room.description}</p><div className="amenity-list">{(room.amenities || []).map((item) => <span key={item}>✦ {item}</span>)}<span>✦ {room.area} m² sử dụng</span></div></section></div><aside className="detail-aside"><div className="detail-price"><StatusBadge status={room.status} /><h1>{formatVND(room.price)}<small>/tháng</small></h1><p className="muted">Giá phòng chưa bao gồm điện, nước và phí dịch vụ.</p></div><div className="card form-stack"><div><div className="eyebrow">QUAN TÂM CĂN PHÒNG?</div><h2>Đăng ký xem phòng</h2></div>{room.status === 'vacant' ? <LeadForm roomId={room._id} /> : <Notice tone="warning">Phòng hiện chưa sẵn sàng để đăng ký xem.</Notice>}</div></aside></div></div>;
}
