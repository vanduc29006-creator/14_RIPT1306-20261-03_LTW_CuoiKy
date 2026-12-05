const labels = {
  vacant: 'Còn trống', occupied: 'Đang thuê', maintenance: 'Đang sửa',
  active: 'Hiệu lực', terminated: 'Đã kết thúc', new: 'Mới', in_progress: 'Đang xử lý', done: 'Đã xong',
  paid: 'Đã thu', unpaid: 'Chưa thu', contacted: 'Đã liên hệ', closed: 'Đã đóng'
};
export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status || 'default'}`}>{labels[status] || status || '—'}</span>;
}
