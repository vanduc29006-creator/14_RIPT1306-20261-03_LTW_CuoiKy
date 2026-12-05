import { Link } from 'react-router-dom';
import { formatVND } from '../../api/client';
import StatusBadge from './StatusBadge';

export default function RoomCard({ room }) {
  return (
    <article className="room-card">
      <div className="room-card-art"><span className="room-art-number">{room.code?.slice(-3)}</span><StatusBadge status={room.status} /></div>
      <div className="room-card-body">
        <div className="eyebrow">{room.building?.name || 'Nhà trọ An Bình'}</div>
        <h3>{room.code}</h3>
        <p className="muted clamp">{room.description || 'Phòng trọ tiện nghi, sáng và thoáng.'}</p>
        <div className="room-meta"><span>{room.area} m²</span><span>{room.amenities?.slice(0, 2).join(' · ') || 'Tiện nghi cơ bản'}</span></div>
        <div className="room-card-bottom"><strong className="price">{formatVND(room.price)}<small>/tháng</small></strong><Link className="link-arrow" to={`/rooms/${room._id}`}>Xem phòng <span>↗</span></Link></div>
      </div>
    </article>
  );
}
