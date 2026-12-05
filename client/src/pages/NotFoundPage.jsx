import { Link } from 'react-router-dom';
export default function NotFoundPage() { return <div className="not-found"><span>404</span><div className="eyebrow">LẠC LỐI MỘT CHÚT</div><h1>Trang này không có ở đây.</h1><p className="muted">Có thể đường dẫn đã thay đổi.</p><Link className="btn btn-dark" to="/">Về trang chủ <span>↗</span></Link></div>; }
