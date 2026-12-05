import { SERVER_URL } from '../../api/client';
import StatusBadge from './StatusBadge';

const nextStatus = { new: 'in_progress', in_progress: 'done' };
const actionLabel = { new: 'Nhận xử lý', in_progress: 'Đánh dấu xong' };
export default function RequestList({ items = [], onStatus }) {
  if (!items.length) return <div className="empty-state">Chưa có yêu cầu nào.</div>;
  return <div className="request-list">{items.map((item) => <article className="request-card" key={item._id}><div className="request-card-head"><div><div className="eyebrow">{item.room?.code} · {item.tenant?.name || 'Bạn'}</div><small className="muted">{new Date(item.createdAt).toLocaleDateString('vi-VN')}</small></div><StatusBadge status={item.status} /></div><p>{item.description}</p>{item.images?.length > 0 && <div className="image-strip">{item.images.map((image) => <a key={image} href={`${SERVER_URL}${image}`} target="_blank" rel="noreferrer"><img src={`${SERVER_URL}${image}`} alt="Ảnh yêu cầu sửa chữa" /></a>)}</div>}{onStatus && nextStatus[item.status] && <button className="btn btn-outline btn-sm" onClick={() => onStatus(item._id, nextStatus[item.status])}>{actionLabel[item.status]}</button>}</article>)}</div>;
}
