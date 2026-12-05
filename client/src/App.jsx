import React, { useState, useMemo, useEffect } from 'react';
import {
  Home, Building2, UserCheck, Sun, Moon, Calendar,
  CheckCircle2, Zap, FileText, Wrench, AlertTriangle,
  Printer, Camera, TrendingUp, Phone, X, Mail, Lock,
  FileCheck2, DollarSign, Layers, Ban, LogIn, LogOut,
  UserPlus, KeyRound, Send, RotateCcw, Sparkles, ArrowRight
} from 'lucide-react';

// ==================== DỮ LIỆU KHỞI TẠO CHUẨN ĐỀ 4 ====================
const INITIAL_USERS = [
  {
    id: 'u-landlord',
    name: 'Nguyễn Minh Tuấn',
    email: 'chutro@anbinh.vn',
    password: '123456',
    phone: '0900000001',
    cccd: '000000000000',
    role: 'landlord'
  },
  {
    id: 'u-duc',
    name: 'Nguyễn Văn Đức',
    email: 'duc@ptit.edu.vn',
    password: '123456',
    phone: '0900000002',
    cccd: '000000000000',
    role: 'tenant'
  },
  {
    id: 'u-nam',
    name: 'Trần Văn Nam',
    email: 'nam@gmail.com',
    password: '123456',
    phone: '0900000003',
    cccd: '000000000000',
    role: 'tenant'
  }
];

const INITIAL_BLOCKS = [
  { id: 'block-a', name: 'Dãy A - Trần Phú Hà Đông', address: 'Số 18 Ngõ 102 Trần Phú, Hà Đông, Hà Nội' },
  { id: 'block-b', name: 'Dãy B - Nguyễn Trãi Thanh Xuân', address: 'Số 68 Ngõ 214 Nguyễn Trãi, Thanh Xuân, Hà Nội' }
];

const INITIAL_ROOMS = [
  {
    id: 'P.101', blockId: 'block-a', area: 25, price: 3200000, status: 'available',
    amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công', 'Wifi tốc độ cao'],
    description: 'Phòng khép kín tầng 1 thoáng mát, ban công phơi đồ riêng, cách cổng PTIT 300m.',
    img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80'
  },
  {
    id: 'P.102', blockId: 'block-a', area: 22, price: 2800000, status: 'occupied',
    amenities: ['Điều hòa', 'Nóng lạnh', 'Khóa vân tay'],
    description: 'Phòng đầy đủ nội thất cơ bản, khóa vân tay 2 lớp, camera an ninh 24/7.',
    img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&q=80'
  },
  {
    id: 'P.201', blockId: 'block-a', area: 30, price: 3900000, status: 'available',
    amenities: ['Điều hòa', 'Nóng lạnh', 'Gác xép', 'Tủ lạnh', 'Máy giặt'],
    description: 'Phòng rộng có gác xép cao, phù hợp ở 2-3 người, giờ giấc tự do không chung chủ.',
    img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80'
  },
  {
    id: 'P.202', blockId: 'block-a', area: 28, price: 3500000, status: 'occupied',
    amenities: ['Điều hòa', 'Nóng lạnh', 'Ban công', 'Tủ lạnh'],
    description: 'Phòng tầng 2 cửa sổ lớn đón nắng tự nhiên, đầy đủ tiện nghi.',
    img: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&q=80'
  },
  {
    id: 'P.301', blockId: 'block-a', area: 24, price: 3000000, status: 'maintenance',
    amenities: ['Điều hòa', 'Nóng lạnh'],
    description: 'Đang sơn sửa và nâng cấp thiết bị vệ sinh mới.',
    img: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=600&q=80'
  },
  {
    id: 'B.101', blockId: 'block-b', area: 26, price: 3400000, status: 'available',
    amenities: ['Điều hòa', 'Nóng lạnh', 'Kệ bếp', 'Chỗ để xe tầng 1'],
    description: 'Khu trọ mới xây gần ĐH Khoa học Tự nhiên & Xã hội Nhân văn, kệ bếp nấu ăn riêng.',
    img: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=600&q=80'
  }
];

const INITIAL_CONTRACTS = [
  {
    id: 'HDG-001', roomId: 'P.102', tenantId: 'u-nam',
    startDate: '2026-06-01', endDate: '2027-06-01',
    deposit: 2800000, status: 'active'
  },
  {
    id: 'HDG-002', roomId: 'P.202', tenantId: 'u-duc',
    startDate: '2026-09-01', endDate: '2027-09-01',
    deposit: 3500000, status: 'active'
  }
];

const INITIAL_INVOICES = [
  {
    id: 'INV-1026-202', roomId: 'P.202', tenantId: 'u-duc',
    month: '2026-10', roomPrice: 3500000, oldElec: 1120, newElec: 1240, elecAmount: 420000,
    oldWater: 78, newWater: 85, waterAmount: 140000, serviceFee: 150000,
    totalAmount: 4210000, isTieredElec: false, status: 'paid'
  },
  {
    id: 'INV-1126-202', roomId: 'P.202', tenantId: 'u-duc',
    month: '2026-11', roomPrice: 3500000, oldElec: 1240, newElec: 1360, elecAmount: 420000,
    oldWater: 85, newWater: 93, waterAmount: 160000, serviceFee: 150000,
    totalAmount: 4230000, isTieredElec: false, status: 'paid'
  },
  {
    id: 'INV-1226-202', roomId: 'P.202', tenantId: 'u-duc',
    month: '2026-12', roomPrice: 3500000, oldElec: 1360, newElec: 1495, elecAmount: 472500,
    oldWater: 93, newWater: 102, waterAmount: 180000, serviceFee: 150000,
    totalAmount: 4302500, isTieredElec: false, status: 'unpaid'
  },
  {
    id: 'INV-1126-102', roomId: 'P.102', tenantId: 'u-nam',
    month: '2026-11', roomPrice: 2800000, oldElec: 740, newElec: 840, elecAmount: 350000,
    oldWater: 44, newWater: 50, waterAmount: 120000, serviceFee: 150000,
    totalAmount: 3420000, isTieredElec: false, status: 'paid'
  },
  {
    id: 'INV-1226-102', roomId: 'P.102', tenantId: 'u-nam',
    month: '2026-12', roomPrice: 2800000, oldElec: 840, newElec: 950, elecAmount: 385000,
    oldWater: 50, newWater: 57, waterAmount: 140000, serviceFee: 150000,
    totalAmount: 3475000, isTieredElec: false, status: 'unpaid'
  }
];

const HISTORICAL_REVENUE_2026 = {
  '2026-01': 9800000,
  '2026-02': 9650000,
  '2026-03': 10200000,
  '2026-04': 10450000,
  '2026-05': 11100000,
  '2026-06': 11500000,
  '2026-07': 10900000,
  '2026-08': 11800000,
  '2026-09': 12100000
};

const INITIAL_TICKETS = [
  {
    id: 'SC-01', roomId: 'P.202', tenantId: 'u-duc',
    title: 'Vòi nước bồn rửa mặt bị rỉ nhẹ',
    desc: 'Rỉ nước ở khớp nối dưới chậu rửa khi mở van hết cỡ.',
    status: 'in_progress', date: '03/12/2026',
    imageUrl: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&q=80'
  },
  {
    id: 'SC-02', roomId: 'P.102', tenantId: 'u-nam',
    title: 'Đèn LED hành lang trước cửa phòng nhấp nháy',
    desc: 'Bóng đèn tuýp bị chập chờn vào buổi tối, nhờ chủ trọ thay giúp.',
    status: 'new', date: '05/12/2026',
    imageUrl: ''
  }
];

const INITIAL_INQUIRIES = [
  {
    id: 101,
    type: 'visit',
    roomId: 'P.101',
    guestName: 'Lê Thị Hoa',
    guestPhone: '0900000004',
    guestEmail: 'hoa.le@gmail.com',
    visitDate: '2026-12-06',
    durationMonths: 12,
    note: 'Muốn xem phòng vào 14h chiều mai, ở 2 bạn nữ.',
    status: 'pending'
  }
];

const SAMPLE_REPAIR_IMAGES = [
  {
    label: 'Ảnh mẫu: Rò rỉ ống nước',
    url: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&q=80'
  },
  {
    label: 'Ảnh mẫu: Hỏng ổ điện',
    url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'
  }
];

const STORAGE_KEY = 'nhatro_anbinh_v5_state';

// ==================== HÀM TIỆN ÍCH ====================
function calcTieredElectricity(kwh) {
  if (kwh <= 0) return 0;
  if (kwh <= 50) return kwh * 1800;
  if (kwh <= 100) return 50 * 1800 + (kwh - 50) * 2200;
  return 50 * 1800 + 50 * 2200 + (kwh - 100) * 3500;
}

function addMonthsToDateStr(dateStr, months) {
  const d = new Date(dateStr || '2026-12-05');
  if (Number.isNaN(d.getTime())) return '2027-12-05';
  d.setMonth(d.getMonth() + Number(months || 12));
  return d.toISOString().slice(0, 10);
}

function createDemoJwt(user) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    unescape(
      encodeURIComponent(
        JSON.stringify({
          sub: user.id,
          email: user.email,
          role: user.role,
          iat: Math.floor(Date.now() / 1000)
        })
      )
    )
  );
  return `${header}.${payload}.anbinh_sig_2026`;
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  // State dữ liệu bền vững qua localStorage
  const [users, setUsers] = useState(saved?.users || INITIAL_USERS);
  const [blocks, setBlocks] = useState(saved?.blocks || INITIAL_BLOCKS);
  const [rooms, setRooms] = useState(saved?.rooms || INITIAL_ROOMS);
  const [contracts, setContracts] = useState(saved?.contracts || INITIAL_CONTRACTS);
  const [invoices, setInvoices] = useState(saved?.invoices || INITIAL_INVOICES);
  const [tickets, setTickets] = useState(saved?.tickets || INITIAL_TICKETS);
  const [inquiries, setInquiries] = useState(saved?.inquiries || INITIAL_INQUIRIES);

  const [currentUser, setCurrentUser] = useState(saved?.currentUser || null);
  const [jwtToken, setJwtToken] = useState(saved?.jwtToken || '');
  const [darkMode, setDarkMode] = useState(Boolean(saved?.darkMode));
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          users, blocks, rooms, contracts, invoices, tickets, inquiries,
          currentUser, jwtToken, darkMode
        })
      );
    } catch {
      // Bỏ qua lỗi quota trình duyệt
    }
  }, [users, blocks, rooms, contracts, invoices, tickets, inquiries, currentUser, jwtToken, darkMode]);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ==================== HỆ THỐNG ĐĂNG NHẬP / ĐĂNG KÝ ====================
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [registerForm, setRegisterForm] = useState({
    name: '', email: '', phone: '', password: '', selectedRoomId: ''
  });
  const [registerError, setRegisterError] = useState('');

  const vacantRooms = useMemo(() => rooms.filter((r) => r.status === 'available'), [rooms]);

  const openAuthModal = (defaultTab = 'login') => {
    setAuthTab(defaultTab);
    setLoginError('');
    setRegisterError('');
    setAuthModalOpen(true);
  };

  const completeLogin = (userObj) => {
    const token = createDemoJwt(userObj);
    setCurrentUser(userObj);
    setJwtToken(token);
    setAuthModalOpen(false);
    setLoginForm({ email: '', password: '' });
    setLoginError('');
    showToast(`Đăng nhập thành công! Xin chào ${userObj.name}`);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === loginForm.email.trim().toLowerCase() &&
        u.password === loginForm.password
    );
    if (!found) {
      setLoginError('Email hoặc mật khẩu không chính xác. Bạn có thể dùng 3 nút đăng nhập nhanh 1 chạm bên dưới.');
      return;
    }
    completeLogin(found);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setRegisterError('');
    const emailClean = registerForm.email.trim().toLowerCase();
    if (!registerForm.name.trim() || !emailClean || !registerForm.phone.trim() || !registerForm.password) {
      setRegisterError('Vui lòng nhập đầy đủ Họ tên, Email, SĐT và Mật khẩu.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === emailClean)) {
      setRegisterError('Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.');
      return;
    }

    const newUser = {
      id: `u-${Date.now()}`,
      name: registerForm.name.trim(),
      email: emailClean,
      password: registerForm.password,
      phone: registerForm.phone.trim(),
      cccd: '000000000000',
      role: 'tenant'
    };
    setUsers((prev) => [...prev, newUser]);

    // Nếu người dùng chọn phòng trống muốn thuê ngay khi đăng ký
    if (registerForm.selectedRoomId) {
      const chosenRoom = rooms.find((r) => r.id === registerForm.selectedRoomId && r.status === 'available');
      if (chosenRoom) {
        const newContract = {
          id: `HDG-${Math.floor(100 + Math.random() * 900)}`,
          roomId: chosenRoom.id,
          tenantId: newUser.id,
          startDate: '2026-12-05',
          endDate: '2027-12-05',
          deposit: chosenRoom.price,
          status: 'active'
        };
        setContracts((prev) => [newContract, ...prev]);
        setRooms((prev) => prev.map((r) => (r.id === chosenRoom.id ? { ...r, status: 'occupied' } : r)));
        setRegisterForm({ name: '', email: '', phone: '', password: '', selectedRoomId: '' });
        completeLogin(newUser);
        showToast(`Đăng ký & ký hợp đồng thuê phòng ${chosenRoom.id} thành công!`);
        return;
      }
    }

    setRegisterForm({ name: '', email: '', phone: '', password: '', selectedRoomId: '' });
    completeLogin(newUser);
    showToast(`Đăng ký thành công! Bạn có thể chọn ngay một phòng trống để thuê.`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setJwtToken('');
    setSecurityAlert(null);
    showToast('Đã đăng xuất về giao diện Khách.');
  };

  const handleResetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUsers(INITIAL_USERS);
    setBlocks(INITIAL_BLOCKS);
    setRooms(INITIAL_ROOMS);
    setContracts(INITIAL_CONTRACTS);
    setInvoices(INITIAL_INVOICES);
    setTickets(INITIAL_TICKETS);
    setInquiries(INITIAL_INQUIRIES);
    setCurrentUser(null);
    setJwtToken('');
    setSecurityAlert(null);
    showToast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu!');
  };

  // ==================== LUỒNG THUÊ PHÒNG TRỰC TIẾP & LIÊN HỆ XEM PHÒNG ====================
  const [rentModalRoom, setRentModalRoom] = useState(null);
  const [rentForm, setRentForm] = useState({
    name: '',
    phone: '',
    email: '',
    startDate: '2026-12-05',
    durationMonths: 12,
    deposit: 3200000,
    mode: 'instant' // 'instant' | 'approval'
  });

  const openRentModal = (room) => {
    if (room.status !== 'available') {
      showToast(`Phòng ${room.id} hiện không còn trống!`, 'error');
      return;
    }
    setRentModalRoom(room);
    setRentForm({
      name: currentUser ? currentUser.name : '',
      phone: currentUser ? currentUser.phone : '',
      email: currentUser ? currentUser.email : '',
      startDate: '2026-12-05',
      durationMonths: 12,
      deposit: room.price,
      mode: 'instant'
    });
  };

  const handleSubmitRentRoom = (e) => {
    e.preventDefault();
    if (!rentModalRoom) return;

    // Kiểm tra phòng vẫn đang trống
    const latestRoom = rooms.find((r) => r.id === rentModalRoom.id);
    if (!latestRoom || latestRoom.status !== 'available') {
      showToast(`Phòng ${rentModalRoom.id} vừa có người khác thuê!`, 'error');
      setRentModalRoom(null);
      return;
    }

    const emailClean = rentForm.email.trim().toLowerCase();

    if (rentForm.mode === 'approval') {
      // Hình thức 2: Gửi yêu cầu chờ Chủ trọ duyệt
      setInquiries((prev) => [
        {
          id: Date.now(),
          type: 'rent_request',
          roomId: latestRoom.id,
          guestName: rentForm.name.trim(),
          guestPhone: rentForm.phone.trim(),
          guestEmail: emailClean,
          visitDate: rentForm.startDate,
          durationMonths: Number(rentForm.durationMonths),
          note: `Đăng ký thuê ${rentForm.durationMonths} tháng • Tiền cọc dự kiến: ${Number(rentForm.deposit).toLocaleString('vi-VN')}đ`,
          status: 'pending'
        },
        ...prev
      ]);
      const rId = latestRoom.id;
      setRentModalRoom(null);
      showToast(`Đã gửi yêu cầu thuê phòng ${rId} tới Chủ trọ! Bạn có thể đăng nhập Chủ trọ (Tab 6) để duyệt.`);
      return;
    }

    // Hình thức 1: Ký hợp đồng & Nhận phòng ngay (Demo nhanh)
    let tenantAccount = null;

    if (currentUser && currentUser.role === 'tenant') {
      tenantAccount = currentUser;
    } else {
      const existingByEmail = users.find((u) => u.email.toLowerCase() === emailClean);
      if (existingByEmail) {
        if (existingByEmail.role === 'landlord') {
          showToast('Email này thuộc tài khoản Chủ trọ, vui lòng nhập email người thuê khác!', 'error');
          return;
        }
        tenantAccount = existingByEmail;
      } else {
        tenantAccount = {
          id: `u-${Date.now()}`,
          name: rentForm.name.trim(),
          email: emailClean,
          password: '123456',
          phone: rentForm.phone.trim(),
          cccd: '000000000000',
          role: 'tenant'
        };
        setUsers((prev) => [...prev, tenantAccount]);
      }
    }

    // Kiểm tra người thuê này đã có hợp đồng hiệu lực chưa
    const alreadyHasActive = contracts.find((c) => c.tenantId === tenantAccount.id && c.status === 'active');
    if (alreadyHasActive) {
      showToast(`Tài khoản ${tenantAccount.name} đang thuê phòng ${alreadyHasActive.roomId}. Hãy kết thúc HĐ cũ trước!`, 'error');
      return;
    }

    const newContract = {
      id: `HDG-${Math.floor(100 + Math.random() * 900)}`,
      roomId: latestRoom.id,
      tenantId: tenantAccount.id,
      startDate: rentForm.startDate,
      endDate: addMonthsToDateStr(rentForm.startDate, rentForm.durationMonths),
      deposit: Number(rentForm.deposit),
      status: 'active'
    };

    setContracts((prev) => [newContract, ...prev]);
    setRooms((prev) => prev.map((r) => (r.id === latestRoom.id ? { ...r, status: 'occupied' } : r)));

    // Tự động đăng nhập chuyển thẳng vào giao diện Người thuê của phòng vừa thuê
    const token = createDemoJwt(tenantAccount);
    setCurrentUser(tenantAccount);
    setJwtToken(token);
    setRentModalRoom(null);
    showToast(`Chúc mừng! Bạn đã nhận phòng ${latestRoom.id} thành công (Mã HĐ: ${newContract.id}).`);
  };

  // Modal Liên hệ xem phòng
  const [visitModalRoom, setVisitModalRoom] = useState(null);
  const [visitForm, setVisitForm] = useState({
    guestName: '', guestPhone: '', visitDate: '2026-12-07', note: ''
  });

  const handleSubmitVisit = (e) => {
    e.preventDefault();
    if (!visitModalRoom) return;
    setInquiries((prev) => [
      {
        id: Date.now(),
        type: 'visit',
        roomId: visitModalRoom.id,
        guestName: visitForm.guestName.trim(),
        guestPhone: visitForm.guestPhone.trim(),
        guestEmail: '',
        visitDate: visitForm.visitDate,
        durationMonths: 12,
        note: visitForm.note.trim(),
        status: 'pending'
      },
      ...prev
    ]);
    const rId = visitModalRoom.id;
    setVisitModalRoom(null);
    setVisitForm({ guestName: '', guestPhone: '', visitDate: '2026-12-07', note: '' });
    showToast(`Đã gửi lịch hẹn xem phòng ${rId} tới Chủ trọ!`);
  };

  // ==================== BỘ LỌC TRANG CHỦ KHÁCH ====================
  const [guestBlockFilter, setGuestBlockFilter] = useState('all');
  const [guestStatusFilter, setGuestStatusFilter] = useState('all');
  const [guestMaxPrice, setGuestMaxPrice] = useState(5000000);
  const [guestMinArea, setGuestMinArea] = useState(0);

  const filteredHomeRooms = useMemo(() => {
    return rooms.filter((r) => {
      if (guestBlockFilter !== 'all' && r.blockId !== guestBlockFilter) return false;
      if (guestStatusFilter !== 'all' && r.status !== guestStatusFilter) return false;
      if (r.price > guestMaxPrice) return false;
      if (r.area < guestMinArea) return false;
      return true;
    });
  }, [rooms, guestBlockFilter, guestStatusFilter, guestMaxPrice, guestMinArea]);

  // ==================== PHÂN HỆ CHỦ TRỌ (6 TAB) ====================
  const [landlordTab, setLandlordTab] = useState('dashboard');

  // Tab 2: Dãy trọ & Phòng
  const [landlordRoomBlockFilter, setLandlordRoomBlockFilter] = useState('all');
  const [newBlockForm, setNewBlockForm] = useState({ name: '', address: '' });
  const [newRoomForm, setNewRoomForm] = useState({
    id: '', blockId: 'block-a', area: 25, price: 3200000, amenities: 'Điều hòa, Nóng lạnh, Wifi'
  });

  // Tab 3: Hợp đồng
  const [contractForm, setContractForm] = useState({
    roomId: '',
    tenantName: '',
    tenantEmail: '',
    tenantPhone: '',
    startDate: '2026-12-05',
    endDate: '2027-12-05',
    deposit: 3200000
  });

  useEffect(() => {
    if (vacantRooms.length > 0 && !vacantRooms.some((r) => r.id === contractForm.roomId)) {
      setContractForm((prev) => ({
        ...prev,
        roomId: vacantRooms[0].id,
        deposit: vacantRooms[0].price
      }));
    } else if (vacantRooms.length === 0) {
      setContractForm((prev) => ({ ...prev, roomId: '' }));
    }
  }, [vacantRooms, contractForm.roomId]);

  // Tab 4: Chốt điện nước hàng loạt
  const [billingMonth, setBillingMonth] = useState('2027-01');
  const [isTieredElec, setIsTieredElec] = useState(false);
  const [batchMeters, setBatchMeters] = useState({});

  const occupiedRooms = useMemo(() => rooms.filter((r) => r.status === 'occupied'), [rooms]);

  useEffect(() => {
    setBatchMeters((prev) => {
      const next = { ...prev };
      occupiedRooms.forEach((room) => {
        const roomInvs = invoices.filter((inv) => inv.roomId === room.id);
        const lastInv = roomInvs[0];
        const baseOldE = lastInv ? lastInv.newElec : 100;
        const baseOldW = lastInv ? lastInv.newWater : 20;
        if (!next[room.id]) {
          next[room.id] = {
            oldElec: baseOldE,
            newElec: baseOldE + 85,
            oldWater: baseOldW,
            newWater: baseOldW + 6,
            serviceFee: 150000
          };
        }
      });
      return next;
    });
  }, [occupiedRooms, invoices]);

  // Tab 5: Hóa đơn & Thu tiền
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('all');
  const [emailPreviewModal, setEmailPreviewModal] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const getBlockName = (blockId) => blocks.find((b) => b.id === blockId)?.name || blockId;
  const getUserById = (userId) => users.find((u) => u.id === userId);
  const getActiveTenantOfRoom = (roomId) => {
    const activeC = contracts.find((c) => c.roomId === roomId && c.status === 'active');
    return activeC ? getUserById(activeC.tenantId) : null;
  };

  // Thống kê Dashboard & Biểu đồ 12 tháng (Tab 1)
  const dashboardStats = useMemo(() => {
    const totalRooms = rooms.length;
    const vacantCount = rooms.filter((r) => r.status === 'available').length;
    const occupiedCount = rooms.filter((r) => r.status === 'occupied').length;
    const maintenanceCount = rooms.filter((r) => r.status === 'maintenance').length;

    const currentMonthRev = invoices
      .filter((inv) => inv.status === 'paid' && inv.month === '2026-12')
      .reduce((sum, inv) => sum + inv.totalAmount, 0);

    const monthlySeries = Array.from({ length: 12 }, (_, idx) => {
      const mKey = `2026-${String(idx + 1).padStart(2, '0')}`;
      const paidSum = invoices
        .filter((inv) => inv.status === 'paid' && inv.month === mKey)
        .reduce((s, inv) => s + inv.totalAmount, 0);
      const baseHist = HISTORICAL_REVENUE_2026[mKey] || 0;
      return {
        label: `T${String(idx + 1).padStart(2, '0')}`,
        monthKey: mKey,
        revenue: baseHist + paidSum
      };
    });
    const maxRevenue = Math.max(...monthlySeries.map((m) => m.revenue), 1);

    const unpaidInvoices = invoices.filter((inv) => inv.status === 'unpaid');
    const debtMap = {};
    unpaidInvoices.forEach((inv) => {
      if (!debtMap[inv.roomId]) {
        debtMap[inv.roomId] = {
          roomId: inv.roomId,
          tenantId: inv.tenantId,
          months: [],
          totalDebt: 0,
          latestInvoice: inv
        };
      }
      debtMap[inv.roomId].months.push(inv.month);
      debtMap[inv.roomId].totalDebt += inv.totalAmount;
    });
    const debtRooms = Object.values(debtMap);

    return {
      totalRooms,
      vacantCount,
      occupiedCount,
      maintenanceCount,
      currentMonthRev,
      monthlySeries,
      maxRevenue,
      debtRooms
    };
  }, [rooms, invoices]);

  // Tab 2 handlers
  const handleCreateBlock = (e) => {
    e.preventDefault();
    if (!newBlockForm.name.trim() || !newBlockForm.address.trim()) return;
    const created = {
      id: `block-${Date.now()}`,
      name: newBlockForm.name.trim(),
      address: newBlockForm.address.trim()
    };
    setBlocks((prev) => [...prev, created]);
    setNewBlockForm({ name: '', address: '' });
    showToast(`Đã thêm dãy trọ: ${created.name}`);
  };

  const handleCreateRoom = (e) => {
    e.preventDefault();
    const roomCode = newRoomForm.id.trim().toUpperCase();
    if (!roomCode) return;
    if (rooms.some((r) => r.id === roomCode)) {
      showToast(`Phòng ${roomCode} đã tồn tại!`, 'error');
      return;
    }
    const created = {
      id: roomCode,
      blockId: newRoomForm.blockId || blocks[0]?.id,
      area: Number(newRoomForm.area),
      price: Number(newRoomForm.price),
      status: 'available',
      amenities: newRoomForm.amenities.split(',').map((s) => s.trim()).filter(Boolean),
      description: 'Phòng mới cập nhật trên hệ thống Nhà Trọ An Bình.',
      img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80'
    };
    setRooms((prev) => [...prev, created]);
    setNewRoomForm({ id: '', blockId: blocks[0]?.id || 'block-a', area: 25, price: 3200000, amenities: 'Điều hòa, Nóng lạnh, Wifi' });
    showToast(`Đã thêm phòng ${roomCode}!`);
  };

  const handleChangeRoomStatus = (roomId, nextStatus) => {
    const activeC = contracts.find((c) => c.roomId === roomId && c.status === 'active');
    if (activeC && nextStatus !== 'occupied') {
      showToast(`Phòng ${roomId} đang có hợp đồng hiệu lực (${activeC.id}), hãy kết thúc hợp đồng trước!`, 'error');
      return;
    }
    setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: nextStatus } : r)));
  };

  // Tab 3 handlers
  const handleLandlordCreateContract = (e) => {
    e.preventDefault();
    const { roomId, tenantName, tenantEmail, tenantPhone, startDate, endDate, deposit } = contractForm;
    if (!roomId || !tenantName.trim() || !tenantEmail.trim()) {
      showToast('Vui lòng điền đầy đủ thông tin phòng và người thuê!', 'error');
      return;
    }

    const activeExist = contracts.find((c) => c.roomId === roomId && c.status === 'active');
    if (activeExist) {
      showToast(`Lỗi nghiệp vụ: Phòng ${roomId} đang có hợp đồng hiệu lực!`, 'error');
      return;
    }

    const emailClean = tenantEmail.trim().toLowerCase();
    let tenantObj = users.find((u) => u.email.toLowerCase() === emailClean);
    if (!tenantObj) {
      tenantObj = {
        id: `u-${Date.now()}`,
        name: tenantName.trim(),
        email: emailClean,
        password: '123456',
        phone: tenantPhone.trim() || '0900000003',
        cccd: '000000000000',
        role: 'tenant'
      };
      setUsers((prev) => [...prev, tenantObj]);
    }

    const newContract = {
      id: `HDG-${Math.floor(100 + Math.random() * 900)}`,
      roomId,
      tenantId: tenantObj.id,
      startDate,
      endDate,
      deposit: Number(deposit),
      status: 'active'
    };

    setContracts((prev) => [newContract, ...prev]);
    setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: 'occupied' } : r)));
    setContractForm((prev) => ({
      ...prev,
      tenantName: '',
      tenantEmail: '',
      tenantPhone: ''
    }));
    showToast(`Đã tạo hợp đồng ${newContract.id} và tự động chuyển phòng ${roomId} sang Đang thuê!`);
  };

  const handleTerminateContract = (contractId) => {
    const target = contracts.find((c) => c.id === contractId);
    if (!target) return;
    setContracts((prev) =>
      prev.map((c) => (c.id === contractId ? { ...c, status: 'terminated' } : c))
    );
    setRooms((prev) =>
      prev.map((r) => (r.id === target.roomId ? { ...r, status: 'available' } : r))
    );
    showToast(`Đã kết thúc hợp đồng ${contractId} và tự động trả phòng ${target.roomId} về Trống!`);
  };

  // Tab 4 validation & batch issue
  const batchValidation = useMemo(() => {
    const errors = {};
    let hasAnyError = false;
    occupiedRooms.forEach((room) => {
      const m = batchMeters[room.id];
      if (!m) return;
      const dup = invoices.some((inv) => inv.roomId === room.id && inv.month === billingMonth);
      if (dup) {
        errors[room.id] = 'Đã có hóa đơn tháng này';
        hasAnyError = true;
      } else if (Number(m.newElec) < Number(m.oldElec)) {
        errors[room.id] = 'Điện mới < Điện cũ';
        hasAnyError = true;
      } else if (Number(m.newWater) < Number(m.oldWater)) {
        errors[room.id] = 'Nước mới < Nước cũ';
        hasAnyError = true;
      }
    });
    return { errors, hasAnyError };
  }, [occupiedRooms, batchMeters, invoices, billingMonth]);

  const handleIssueBatchInvoices = (e) => {
    e.preventDefault();
    if (batchValidation.hasAnyError || occupiedRooms.length === 0) {
      showToast('Vui lòng sửa các dòng báo lỗi trước khi phát hành hóa đơn!', 'error');
      return;
    }

    const createdList = occupiedRooms.map((room) => {
      const m = batchMeters[room.id];
      const activeC = contracts.find((c) => c.roomId === room.id && c.status === 'active');
      const usedE = Number(m.newElec) - Number(m.oldElec);
      const usedW = Number(m.newWater) - Number(m.oldWater);
      const elecAmount = isTieredElec ? calcTieredElectricity(usedE) : usedE * 3500;
      const waterAmount = usedW * 20000;
      const serviceFee = Number(m.serviceFee || 150000);
      const totalAmount = room.price + elecAmount + waterAmount + serviceFee;

      return {
        id: `INV-${billingMonth.replace('-', '')}-${room.id.replace('.', '')}`,
        roomId: room.id,
        tenantId: activeC?.tenantId || 'u-duc',
        month: billingMonth,
        roomPrice: room.price,
        oldElec: Number(m.oldElec),
        newElec: Number(m.newElec),
        elecAmount,
        oldWater: Number(m.oldWater),
        newWater: Number(m.newWater),
        waterAmount,
        serviceFee,
        totalAmount,
        isTieredElec,
        status: 'unpaid'
      };
    });

    setInvoices((prev) => [...createdList, ...prev]);
    setBatchMeters((prev) => {
      const next = { ...prev };
      createdList.forEach((inv) => {
        next[inv.roomId] = {
          oldElec: inv.newElec,
          newElec: inv.newElec,
          oldWater: inv.newWater,
          newWater: inv.newWater,
          serviceFee: inv.serviceFee
        };
      });
      return next;
    });
    showToast(`Đã phát hành thành công ${createdList.length} hóa đơn cho kỳ ${billingMonth}!`);
  };

  // Tab 6: Duyệt yêu cầu từ khách 1 chạm
  const handleApproveInquiryToContract = (inq) => {
    const targetRoom = rooms.find((r) => r.id === inq.roomId);
    if (!targetRoom || targetRoom.status !== 'available') {
      showToast(`Phòng ${inq.roomId} hiện không còn trống để duyệt!`, 'error');
      return;
    }

    const emailClean = (inq.guestEmail || `khach.${inq.id}@gmail.com`).toLowerCase();
    let tenantObj = users.find((u) => u.email.toLowerCase() === emailClean);
    if (!tenantObj) {
      tenantObj = {
        id: `u-${Date.now()}`,
        name: inq.guestName,
        email: emailClean,
        password: '123456',
        phone: inq.guestPhone,
        cccd: '000000000000',
        role: 'tenant'
      };
      setUsers((prev) => [...prev, tenantObj]);
    }

    const newContract = {
      id: `HDG-${Math.floor(100 + Math.random() * 900)}`,
      roomId: targetRoom.id,
      tenantId: tenantObj.id,
      startDate: inq.visitDate || '2026-12-05',
      endDate: addMonthsToDateStr(inq.visitDate || '2026-12-05', inq.durationMonths || 12),
      deposit: targetRoom.price,
      status: 'active'
    };

    setContracts((prev) => [newContract, ...prev]);
    setRooms((prev) => prev.map((r) => (r.id === targetRoom.id ? { ...r, status: 'occupied' } : r)));
    setInquiries((prev) => prev.map((item) => (item.id === inq.id ? { ...item, status: 'approved' } : item)));
    showToast(`Đã duyệt & tạo hợp đồng ${newContract.id} cho khách ${inq.guestName} tại phòng ${targetRoom.id}!`);
  };

  // ==================== PHÂN HỆ NGƯỜI THUÊ ====================
  const myActiveContract = useMemo(() => {
    if (!currentUser || currentUser.role !== 'tenant') return null;
    return contracts.find((c) => c.tenantId === currentUser.id && c.status === 'active') || null;
  }, [currentUser, contracts]);

  const myRoom = useMemo(() => {
    if (!myActiveContract) return null;
    return rooms.find((r) => r.id === myActiveContract.roomId) || null;
  }, [myActiveContract, rooms]);

  const myInvoices = useMemo(() => {
    if (!currentUser || currentUser.role !== 'tenant') return [];
    return invoices.filter((inv) => inv.tenantId === currentUser.id);
  }, [currentUser, invoices]);

  const myTickets = useMemo(() => {
    if (!currentUser || currentUser.role !== 'tenant') return [];
    return tickets.filter((tk) => tk.tenantId === currentUser.id);
  }, [currentUser, tickets]);

  const [repairForm, setRepairForm] = useState({ title: '', desc: '', imageUrl: '' });
  const [objectUrlRef, setObjectUrlRef] = useState('');
  const [securityAlert, setSecurityAlert] = useState(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef) URL.revokeObjectURL(objectUrlRef);
    };
  }, [objectUrlRef]);

  const handleSelectRepairFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrlRef) URL.revokeObjectURL(objectUrlRef);
    const url = URL.createObjectURL(file);
    setObjectUrlRef(url);
    setRepairForm((prev) => ({ ...prev, imageUrl: url }));
  };

  const handleSubmitRepair = (e) => {
    e.preventDefault();
    if (!myActiveContract || !repairForm.title.trim()) return;
    const created = {
      id: `SC-0${tickets.length + 1}`,
      roomId: myActiveContract.roomId,
      tenantId: currentUser.id,
      title: repairForm.title.trim(),
      desc: repairForm.desc.trim() || 'Đề nghị chủ trọ kiểm tra và xử lý giúp.',
      status: 'new',
      date: '05/12/2026',
      imageUrl: repairForm.imageUrl
    };
    setTickets((prev) => [created, ...prev]);
    setRepairForm({ title: '', desc: '', imageUrl: '' });
    setObjectUrlRef('');
    showToast('Đã gửi yêu cầu sửa chữa tới Chủ trọ!');
  };

  const handleSimulate403 = () => {
    const otherInv = invoices.find((inv) => inv.tenantId !== currentUser?.id) || {
      id: 'INV-1226-102',
      roomId: 'P.102'
    };
    setSecurityAlert({
      status: 403,
      endpoint: `GET /api/invoices/room-other (${otherInv.id} — Phòng ${otherInv.roomId})`,
      detail: `HTTP 403 Forbidden: Truy cập bị từ chối! Người thuê "${currentUser?.name}" (sub: ${currentUser?.id}) không sở hữu hợp đồng phòng ${otherInv.roomId}.`
    });
  };

  const filteredLandlordInvoices = useMemo(() => {
    if (invoiceStatusFilter === 'all') return invoices;
    return invoices.filter((inv) => inv.status === invoiceStatusFilter);
  }, [invoices, invoiceStatusFilter]);

  const filteredLandlordRooms = useMemo(() => {
    if (landlordRoomBlockFilter === 'all') return rooms;
    return rooms.filter((r) => r.blockId === landlordRoomBlockFilter);
  }, [rooms, landlordRoomBlockFilter]);

  return (
    <div className={darkMode ? 'dark bg-slate-950 text-slate-100 min-h-screen' : 'bg-slate-50 text-slate-900 min-h-screen'}>
      {/* Toast thông báo */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl text-sm font-bold text-white flex items-center gap-2 max-w-md ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
          }`}
        >
          {toast.type === 'error' ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* ==================== 1. THANH HEADER ==================== */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Logo + Nút chuyển nhanh vai trò xem thử */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-emerald-600 dark:text-emerald-400">
                Nhà Trọ An Bình
              </span>
            </div>

            {/* Thanh chuyển nhanh vai trò xem thử */}
            <div className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
              <button
                onClick={handleLogout}
                className={`px-2.5 py-1 rounded-lg transition ${
                  !currentUser ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Khách
              </button>
              <button
                onClick={() => completeLogin(users.find((u) => u.email === 'chutro@anbinh.vn'))}
                className={`px-2.5 py-1 rounded-lg transition ${
                  currentUser?.role === 'landlord' ? 'bg-purple-600 text-white shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Chủ trọ
              </button>
              <button
                onClick={() => completeLogin(users.find((u) => u.email === 'duc@ptit.edu.vn'))}
                className={`px-2.5 py-1 rounded-lg transition ${
                  currentUser?.email === 'duc@ptit.edu.vn' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Người thuê P.202
              </button>
            </div>
          </div>

          {/* Khu vực Tài khoản + Sáng/Tối + Reset */}
          <div className="flex flex-wrap items-center gap-2">
            {!currentUser ? (
              <>
                <button
                  onClick={() => openAuthModal('login')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
                >
                  <LogIn className="w-4 h-4" /> Đăng nhập
                </button>
                <button
                  onClick={() => openAuthModal('register')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-emerald-600 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs sm:text-sm font-bold transition"
                >
                  <UserPlus className="w-4 h-4" /> Đăng ký thuê trọ
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-right">
                  <div className="text-xs sm:text-sm font-extrabold leading-tight">{currentUser.name}</div>
                  <div className="flex items-center justify-end gap-1.5 mt-0.5">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.2 rounded-full ${
                        currentUser.role === 'landlord'
                          ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                      }`}
                    >
                      {currentUser.role === 'landlord'
                        ? 'Chủ trọ'
                        : `Người thuê - ${myActiveContract ? `Phòng ${myActiveContract.roomId}` : 'Chưa có phòng'}`}
                    </span>
                    <span
                      title={jwtToken}
                      className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400"
                    >
                      <KeyRound className="w-3 h-3" /> JWT Active
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
                >
                  <LogOut className="w-4 h-4" /> Đăng xuất
                </button>
              </div>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Chế độ Sáng / Tối"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>

            <button
              onClick={handleResetDemoData}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 transition"
              title="Khôi phục dữ liệu mẫu"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset dữ liệu</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* ==================== 2. TRANG CHỦ KHÁCH HOẶC NGƯỜI THUÊ CHƯA CÓ PHÒNG ==================== */}
        {(!currentUser || (currentUser.role === 'tenant' && !myActiveContract)) && (
          <div className="space-y-6">
            {/* Banner hướng dẫn rõ ràng theo trạng thái người dùng */}
            {currentUser?.role === 'tenant' && !myActiveContract ? (
              <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 text-xs font-extrabold">
                    Tài khoản Người thuê chưa có hợp đồng phòng
                  </div>
                  <h2 className="text-xl font-extrabold">
                    Xin chào {currentUser.name}, bạn chưa thuê phòng nào!
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Hãy bấm nút <strong>“Đăng ký thuê phòng”</strong> ở bất kỳ phòng nào đang <strong>Còn trống</strong> bên dưới để ký hợp đồng và nhận phòng ngay lập tức.
                  </p>
                </div>
                {vacantRooms.length > 0 && (
                  <button
                    onClick={() => openRentModal(vacantRooms[0])}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow transition"
                  >
                    Chọn phòng trống để thuê ngay ({vacantRooms[0].id}) <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-6 md:p-8 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" /> Hệ thống quản lý chuỗi nhà trọ trực tuyến
                  </span>
                  <h1 className="text-2xl md:text-3xl font-extrabold">
                    Thuê phòng trọ chính chủ — Ký hợp đồng online nhận phòng ngay
                  </h1>
                  <p className="text-emerald-50 text-sm">
                    Chọn phòng trống bên dưới và bấm <strong>“Đăng ký thuê phòng”</strong> để nhận phòng ngay, hoặc đăng nhập tài khoản Demo để trải nghiệm phân hệ Chủ trọ & Người thuê.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  {vacantRooms.length > 0 && (
                    <button
                      onClick={() => openRentModal(vacantRooms[0])}
                      className="px-5 py-3 rounded-xl bg-white text-emerald-700 hover:bg-emerald-50 font-extrabold text-sm shadow transition"
                    >
                      Thuê ngay phòng {vacantRooms[0].id}
                    </button>
                  )}
                  <button
                    onClick={() => openAuthModal('login')}
                    className="px-4 py-3 rounded-xl bg-emerald-900/40 hover:bg-emerald-900/60 border border-white/30 text-white font-bold text-sm transition"
                  >
                    Đăng nhập Demo
                  </button>
                </div>
              </div>
            )}

            {/* Thanh bộ lọc Dãy trọ, Trạng thái, Giá tối đa, Diện tích tối thiểu */}
            <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Dãy trọ</label>
                <select
                  value={guestBlockFilter}
                  onChange={(e) => setGuestBlockFilter(e.target.value)}
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                >
                  <option value="all">Tất cả dãy ({blocks.length})</option>
                  {blocks.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Trạng thái phòng</label>
                <select
                  value={guestStatusFilter}
                  onChange={(e) => setGuestStatusFilter(e.target.value)}
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="available">Còn trống ({vacantRooms.length})</option>
                  <option value="occupied">Đang thuê</option>
                  <option value="maintenance">Đang sửa</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-500">Giá tối đa:</span>
                  <span className="text-emerald-600">{(guestMaxPrice / 1000000).toFixed(1)} triệu/tháng</span>
                </div>
                <input
                  type="range" min="2000000" max="5000000" step="100000"
                  value={guestMaxPrice}
                  onChange={(e) => setGuestMaxPrice(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Diện tích tối thiểu</label>
                <select
                  value={guestMinArea}
                  onChange={(e) => setGuestMinArea(Number(e.target.value))}
                  className="w-full p-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                >
                  <option value={0}>Tất cả diện tích</option>
                  <option value={22}>Từ 22 m² trở lên</option>
                  <option value={25}>Từ 25 m² trở lên</option>
                  <option value={28}>Từ 28 m² trở lên</option>
                </select>
              </div>
            </div>

            {/* Lưới danh sách phòng */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredHomeRooms.map((room) => {
                const isAvailable = room.status === 'available';
                return (
                  <div
                    key={room.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <div className="relative h-48">
                      <img src={room.img} alt={room.id} className="w-full h-full object-cover" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-xs font-semibold">
                        {getBlockName(room.blockId)}
                      </span>
                      <span
                        className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-extrabold ${
                          isAvailable
                            ? 'bg-emerald-500 text-white'
                            : room.status === 'occupied'
                            ? 'bg-slate-700 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {isAvailable ? 'Còn trống' : room.status === 'occupied' ? 'Đang thuê' : 'Đang sửa'}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <h3 className="text-lg font-extrabold">Phòng {room.id}</h3>
                          <span className="text-sm font-bold text-slate-500">{room.area} m²</span>
                        </div>
                        <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                          {room.price.toLocaleString('vi-VN')} đ
                          <span className="text-xs font-normal text-slate-500">/tháng</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{room.description}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {room.amenities.map((a) => (
                            <span
                              key={a}
                              className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      {isAvailable ? (
                        <div className="space-y-2 pt-2">
                          <button
                            onClick={() => openRentModal(room)}
                            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-sm flex items-center justify-center gap-1.5 transition"
                          >
                            <FileCheck2 className="w-4 h-4" /> Đăng ký thuê phòng
                          </button>
                          <button
                            onClick={() => setVisitModalRoom(room)}
                            className="w-full py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                          >
                            <Calendar className="w-3.5 h-3.5" /> Liên hệ xem phòng
                          </button>
                        </div>
                      ) : (
                        <div className="pt-2">
                          <button
                            disabled
                            className="w-full py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-500 text-xs font-bold cursor-not-allowed"
                          >
                            {room.status === 'occupied' ? 'Phòng đã có người thuê' : 'Phòng đang bảo trì'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 3. PHÂN HỆ CHỦ TRỌ (6 TAB) ==================== */}
        {currentUser?.role === 'landlord' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              {[
                { id: 'dashboard', label: '1. Dashboard & Thống kê', icon: TrendingUp },
                { id: 'rooms', label: '2. Dãy trọ & Phòng', icon: Layers },
                { id: 'contracts', label: '3. Hợp đồng', icon: FileCheck2 },
                { id: 'utilities', label: '4. Chốt điện nước', icon: Zap },
                { id: 'invoices', label: '5. Hóa đơn & Thu tiền', icon: FileText },
                { id: 'repairs_leads', label: '6. Sửa chữa & Liên hệ', icon: Wrench }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setLandlordTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                      landlordTab === tab.id
                        ? 'bg-emerald-600 text-white shadow'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* ---------- TAB 1: DASHBOARD & THỐNG KÊ ---------- */}
            {landlordTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">Tổng số phòng</p>
                    <p className="text-2xl font-extrabold mt-1">{dashboardStats.totalRooms}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">Phòng trống</p>
                    <p className="text-2xl font-extrabold mt-1 text-emerald-600">{dashboardStats.vacantCount}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">Phòng đang thuê</p>
                    <p className="text-2xl font-extrabold mt-1 text-blue-600">{dashboardStats.occupiedCount}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">Phòng đang sửa</p>
                    <p className="text-2xl font-extrabold mt-1 text-amber-500">{dashboardStats.maintenanceCount}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">Phòng đang nợ tiền</p>
                    <p className="text-2xl font-extrabold mt-1 text-rose-600">{dashboardStats.debtRooms.length}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 font-semibold">Doanh thu T12/2026</p>
                    <p className="text-lg font-extrabold mt-1 text-emerald-600">
                      {dashboardStats.currentMonthRev.toLocaleString('vi-VN')} đ
                    </p>
                  </div>
                </div>

                {/* Biểu đồ cột doanh thu 12 tháng */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
                    <div>
                      <h3 className="text-base font-extrabold">Biểu đồ doanh thu 12 tháng (Năm 2026)</h3>
                      <p className="text-xs text-slate-500">
                        Tính động từ các hóa đơn đã thanh toán ($match status: 'paid' → $group theo tháng)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 gap-2 sm:gap-3 items-end h-56 pt-6 px-2 border-b border-slate-200 dark:border-slate-800">
                    {dashboardStats.monthlySeries.map((item) => {
                      const heightPct =
                        item.revenue > 0
                          ? Math.max(10, Math.round((item.revenue / dashboardStats.maxRevenue) * 100))
                          : 4;
                      return (
                        <div key={item.monthKey} className="flex flex-col items-center h-full justify-end gap-1.5 group">
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            {item.revenue > 0 ? `${(item.revenue / 1000000).toFixed(1)}tr` : '0'}
                          </span>
                          <div
                            style={{ height: `${heightPct}%` }}
                            title={`${item.monthKey}: ${item.revenue.toLocaleString('vi-VN')} đ`}
                            className={`w-full max-w-[38px] rounded-t-lg transition-all duration-300 ${
                              item.revenue > 0
                                ? 'bg-gradient-to-t from-emerald-600 to-teal-400 group-hover:brightness-110'
                                : 'bg-slate-200 dark:bg-slate-800'
                            }`}
                          />
                          <span className="text-xs font-bold text-slate-500">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Danh sách phòng đang nợ tiền */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="font-extrabold text-base flex items-center gap-2 text-rose-600">
                    <DollarSign className="w-5 h-5" /> Danh sách phòng đang nợ tiền ({dashboardStats.debtRooms.length})
                  </h3>

                  {dashboardStats.debtRooms.length === 0 ? (
                    <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 text-sm font-bold text-center">
                      Tất cả các phòng đã thanh toán đầy đủ!
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-800 text-slate-500">
                          <tr>
                            <th className="p-3">Phòng</th>
                            <th className="p-3">Khách thuê</th>
                            <th className="p-3">Các tháng nợ</th>
                            <th className="p-3">Tổng tiền nợ</th>
                            <th className="p-3">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {dashboardStats.debtRooms.map((item) => {
                            const tenant = getUserById(item.tenantId);
                            return (
                              <tr key={item.roomId}>
                                <td className="p-3 font-extrabold text-base">{item.roomId}</td>
                                <td className="p-3">
                                  <div className="font-bold">{tenant?.name}</div>
                                  <div className="text-xs text-slate-400">{tenant?.email} • {tenant?.phone}</div>
                                </td>
                                <td className="p-3">
                                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                                    {item.months.join(', ')}
                                  </span>
                                </td>
                                <td className="p-3 font-extrabold text-rose-600 text-base">
                                  {item.totalDebt.toLocaleString('vi-VN')} đ
                                </td>
                                <td className="p-3">
                                  <div className="flex flex-wrap gap-2">
                                    <button
                                      onClick={() =>
                                        setEmailPreviewModal({
                                          invoice: item.latestInvoice,
                                          tenant,
                                          totalDebt: item.totalDebt,
                                          months: item.months
                                        })
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                                    >
                                      <Mail className="w-3.5 h-3.5" /> Gửi Email nhắc nợ
                                    </button>
                                    <button
                                      onClick={() => {
                                        setInvoices((prev) =>
                                          prev.map((inv) =>
                                            inv.roomId === item.roomId && inv.status === 'unpaid'
                                              ? { ...inv, status: 'paid' }
                                              : inv
                                          )
                                        );
                                        showToast(`Đã xác nhận thu tiền phòng ${item.roomId}!`);
                                      }}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" /> Xác nhận đã thu tiền
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------- TAB 2: DÃY TRỌ & PHÒNG ---------- */}
            {landlordTab === 'rooms' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                    <h3 className="font-extrabold text-base">Quản lý Dãy trọ ({blocks.length})</h3>
                    <div className="space-y-2">
                      {blocks.map((b) => (
                        <div key={b.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                          <div className="font-bold text-sm text-emerald-600">{b.name}</div>
                          <div className="text-xs text-slate-500">{b.address}</div>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={handleCreateBlock} className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="text-xs font-extrabold uppercase text-slate-500">Thêm Dãy trọ mới</div>
                      <input
                        type="text" required placeholder="Tên dãy (VD: Dãy C - Cầu Giấy)"
                        value={newBlockForm.name}
                        onChange={(e) => setNewBlockForm({ ...newBlockForm, name: e.target.value })}
                        className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                      />
                      <input
                        type="text" required placeholder="Địa chỉ chi tiết..."
                        value={newBlockForm.address}
                        onChange={(e) => setNewBlockForm({ ...newBlockForm, address: e.target.value })}
                        className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                      />
                      <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
                        + Thêm Dãy trọ
                      </button>
                    </form>
                  </div>

                  <form
                    onSubmit={handleCreateRoom}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <h3 className="font-extrabold text-base">Thêm Phòng mới</h3>
                    <div>
                      <label className="block text-xs font-bold mb-1">Chọn dãy *</label>
                      <select
                        value={newRoomForm.blockId}
                        onChange={(e) => setNewRoomForm({ ...newRoomForm, blockId: e.target.value })}
                        className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                      >
                        {blocks.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold mb-1">Số phòng *</label>
                        <input
                          type="text" required placeholder="B.102"
                          value={newRoomForm.id}
                          onChange={(e) => setNewRoomForm({ ...newRoomForm, id: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Diện tích (m²) *</label>
                        <input
                          type="number" required min="10"
                          value={newRoomForm.area}
                          onChange={(e) => setNewRoomForm({ ...newRoomForm, area: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold mb-1">Giá thuê (đ) *</label>
                        <input
                          type="number" required step="100000"
                          value={newRoomForm.price}
                          onChange={(e) => setNewRoomForm({ ...newRoomForm, price: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">Tiện ích</label>
                      <input
                        type="text"
                        value={newRoomForm.amenities}
                        onChange={(e) => setNewRoomForm({ ...newRoomForm, amenities: e.target.value })}
                        className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                      />
                    </div>
                    <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
                      + Thêm Phòng mới
                    </button>
                  </form>
                </div>

                {/* Danh sách phòng có lọc theo dãy */}
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 overflow-x-auto">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <h3 className="font-extrabold text-base">Danh sách Phòng ({filteredLandlordRooms.length})</h3>
                    <select
                      value={landlordRoomBlockFilter}
                      onChange={(e) => setLandlordRoomBlockFilter(e.target.value)}
                      className="p-2 text-xs font-bold rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                    >
                      <option value="all">Tất cả dãy trọ</option>
                      {blocks.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>

                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-800 text-slate-500">
                      <tr>
                        <th className="p-3">Số phòng</th>
                        <th className="p-3">Dãy trọ</th>
                        <th className="p-3">Diện tích</th>
                        <th className="p-3">Giá thuê</th>
                        <th className="p-3">Khách đang thuê</th>
                        <th className="p-3">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredLandlordRooms.map((r) => {
                        const activeTenant = getActiveTenantOfRoom(r.id);
                        return (
                          <tr key={r.id}>
                            <td className="p-3 font-extrabold">{r.id}</td>
                            <td className="p-3 text-xs">{getBlockName(r.blockId)}</td>
                            <td className="p-3">{r.area} m²</td>
                            <td className="p-3 font-bold">{r.price.toLocaleString('vi-VN')} đ</td>
                            <td className="p-3 text-xs font-semibold">{activeTenant ? activeTenant.name : '—'}</td>
                            <td className="p-3">
                              <select
                                value={r.status}
                                onChange={(e) => handleChangeRoomStatus(r.id, e.target.value)}
                                className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                                  r.status === 'available'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : r.status === 'occupied'
                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                }`}
                              >
                                <option value="available">Trống</option>
                                <option value="occupied">Đang thuê</option>
                                <option value="maintenance">Đang sửa</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ---------- TAB 3: HỢP ĐỒNG ---------- */}
            {landlordTab === 'contracts' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleLandlordCreateContract}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
                >
                  <div>
                    <h3 className="font-extrabold text-base">Tạo hợp đồng thuê mới</h3>
                    <p className="text-xs text-slate-500">
                      Dropdown phòng chỉ hiển thị phòng <strong>Trống</strong>. Sau khi tạo hợp đồng, phòng tự động chuyển sang <strong>Đang thuê</strong>.
                    </p>
                  </div>

                  {vacantRooms.length === 0 ? (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-bold">
                      Hiện tại tất cả phòng đều đã có hợp đồng hoặc đang bảo trì (không còn phòng Trống).
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                      <div>
                        <label className="block text-xs font-bold mb-1">Phòng trống *</label>
                        <select
                          value={contractForm.roomId}
                          onChange={(e) => {
                            const rm = vacantRooms.find((r) => r.id === e.target.value);
                            setContractForm({
                              ...contractForm,
                              roomId: e.target.value,
                              deposit: rm ? rm.price : 3200000
                            });
                          }}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700 font-bold"
                        >
                          {vacantRooms.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.id} — {r.price.toLocaleString('vi-VN')} đ
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Tên khách thuê *</label>
                        <input
                          type="text" required placeholder="Nguyễn Thị Lan"
                          value={contractForm.tenantName}
                          onChange={(e) => setContractForm({ ...contractForm, tenantName: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Email khách thuê *</label>
                        <input
                          type="email" required placeholder="lan@gmail.com"
                          value={contractForm.tenantEmail}
                          onChange={(e) => setContractForm({ ...contractForm, tenantEmail: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Số điện thoại *</label>
                        <input
                          type="tel" required placeholder="0912345678"
                          value={contractForm.tenantPhone}
                          onChange={(e) => setContractForm({ ...contractForm, tenantPhone: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Ngày bắt đầu *</label>
                        <input
                          type="date" required
                          value={contractForm.startDate}
                          onChange={(e) => setContractForm({ ...contractForm, startDate: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Ngày kết thúc *</label>
                        <input
                          type="date" required
                          value={contractForm.endDate}
                          onChange={(e) => setContractForm({ ...contractForm, endDate: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">Tiền cọc (VNĐ) *</label>
                        <input
                          type="number" required
                          value={contractForm.deposit}
                          onChange={(e) => setContractForm({ ...contractForm, deposit: e.target.value })}
                          className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                        />
                      </div>

                      <button
                        type="submit"
                        className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                      >
                        Tạo hợp đồng
                      </button>
                    </div>
                  )}
                </form>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  <h3 className="font-extrabold text-base mb-4">Danh sách hợp đồng ({contracts.length})</h3>
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-800 text-slate-500">
                      <tr>
                        <th className="p-3">Mã HĐ</th>
                        <th className="p-3">Phòng</th>
                        <th className="p-3">Khách thuê</th>
                        <th className="p-3">Thời hạn</th>
                        <th className="p-3">Tiền cọc</th>
                        <th className="p-3">Trạng thái</th>
                        <th className="p-3">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {contracts.map((c) => {
                        const tenant = getUserById(c.tenantId);
                        return (
                          <tr key={c.id}>
                            <td className="p-3 font-bold">{c.id}</td>
                            <td className="p-3 font-extrabold text-emerald-600">{c.roomId}</td>
                            <td className="p-3">
                              <div className="font-bold">{tenant?.name}</div>
                              <div className="text-xs text-slate-400">{tenant?.email} • {tenant?.phone}</div>
                            </td>
                            <td className="p-3 text-xs">{c.startDate} → {c.endDate}</td>
                            <td className="p-3 font-semibold">{c.deposit.toLocaleString('vi-VN')} đ</td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                  c.status === 'active'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {c.status === 'active' ? 'Hiệu lực' : 'Đã kết thúc'}
                              </span>
                            </td>
                            <td className="p-3">
                              {c.status === 'active' && (
                                <button
                                  onClick={() => handleTerminateContract(c.id)}
                                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                                >
                                  Kết thúc hợp đồng
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ---------- TAB 4: CHỐT ĐIỆN NƯỚC ---------- */}
            {landlordTab === 'utilities' && (
              <form
                onSubmit={handleIssueBatchInvoices}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5"
              >
                <div className="flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <h3 className="font-extrabold text-lg">Bảng chốt chỉ số điện nước hàng loạt</h3>
                    <p className="text-xs text-slate-500">
                      Kiểm tra từng dòng theo thời gian thực: Điện mới &lt; Điện cũ, Nước mới &lt; Nước cũ hoặc trùng tháng sẽ báo lỗi ngay tại dòng đó và khóa nút phát hành.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800">
                      <input
                        type="checkbox"
                        checked={isTieredElec}
                        onChange={(e) => setIsTieredElec(e.target.checked)}
                        className="accent-amber-600 w-4 h-4"
                      />
                      Áp dụng giá điện bậc thang (1.800đ / 2.200đ / 3.500đ)
                    </label>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">Kỳ hóa đơn:</span>
                      <input
                        type="month"
                        value={billingMonth}
                        onChange={(e) => setBillingMonth(e.target.value)}
                        className="p-2 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700 font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-800 text-slate-500">
                      <tr>
                        <th className="p-3">Phòng</th>
                        <th className="p-3">Khách thuê</th>
                        <th className="p-3">Điện cũ</th>
                        <th className="p-3">Điện mới</th>
                        <th className="p-3">Nước cũ</th>
                        <th className="p-3">Nước mới</th>
                        <th className="p-3">Phí DV</th>
                        <th className="p-3">Tạm tính</th>
                        <th className="p-3">Trạng thái kiểm tra</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {occupiedRooms.map((room) => {
                        const tenant = getActiveTenantOfRoom(room.id);
                        const m = batchMeters[room.id] || {
                          oldElec: 0, newElec: 0, oldWater: 0, newWater: 0, serviceFee: 150000
                        };
                        const errText = batchValidation.errors[room.id];
                        const elecInvalid = Number(m.newElec) < Number(m.oldElec);
                        const waterInvalid = Number(m.newWater) < Number(m.oldWater);
                        const usedE = Math.max(0, Number(m.newElec) - Number(m.oldElec));
                        const usedW = Math.max(0, Number(m.newWater) - Number(m.oldWater));
                        const eCost = isTieredElec ? calcTieredElectricity(usedE) : usedE * 3500;
                        const wCost = usedW * 20000;
                        const previewTotal = room.price + eCost + wCost + Number(m.serviceFee || 0);

                        return (
                          <tr key={room.id} className={errText ? 'bg-rose-50 dark:bg-rose-950/40' : ''}>
                            <td className="p-3 font-extrabold">{room.id}</td>
                            <td className="p-3 text-xs font-semibold">{tenant?.name || '—'}</td>
                            <td className="p-3 font-mono text-xs">{m.oldElec}</td>
                            <td className="p-3">
                              <input
                                type="number"
                                value={m.newElec}
                                onChange={(e) =>
                                  setBatchMeters({ ...batchMeters, [room.id]: { ...m, newElec: e.target.value } })
                                }
                                className={`w-24 p-2 rounded-lg border dark:bg-slate-800 ${
                                  elecInvalid ? 'border-2 border-rose-500 ring-2 ring-rose-200' : 'dark:border-slate-700'
                                }`}
                              />
                            </td>
                            <td className="p-3 font-mono text-xs">{m.oldWater}</td>
                            <td className="p-3">
                              <input
                                type="number"
                                value={m.newWater}
                                onChange={(e) =>
                                  setBatchMeters({ ...batchMeters, [room.id]: { ...m, newWater: e.target.value } })
                                }
                                className={`w-20 p-2 rounded-lg border dark:bg-slate-800 ${
                                  waterInvalid ? 'border-2 border-rose-500 ring-2 ring-rose-200' : 'dark:border-slate-700'
                                }`}
                              />
                            </td>
                            <td className="p-3">
                              <input
                                type="number"
                                step="10000"
                                value={m.serviceFee}
                                onChange={(e) =>
                                  setBatchMeters({ ...batchMeters, [room.id]: { ...m, serviceFee: e.target.value } })
                                }
                                className="w-28 p-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700"
                              />
                            </td>
                            <td className="p-3 font-extrabold text-emerald-600">
                              {previewTotal.toLocaleString('vi-VN')} đ
                            </td>
                            <td className="p-3">
                              {errText ? (
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-600">
                                  <AlertTriangle className="w-4 h-4 shrink-0" /> {errText}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                                  <CheckCircle2 className="w-4 h-4 shrink-0" /> Hợp lệ
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={batchValidation.hasAnyError || occupiedRooms.length === 0}
                    className="py-2.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-bold text-sm transition"
                  >
                    Phát hành hóa đơn hàng loạt ({occupiedRooms.length} phòng)
                  </button>
                </div>
              </form>
            )}

            {/* ---------- TAB 5: HÓA ĐƠN & THU TIỀN ---------- */}
            {landlordTab === 'invoices' && (
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <h3 className="font-extrabold text-base">Quản lý Hóa đơn & Thu tiền ({filteredLandlordInvoices.length})</h3>
                  <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
                    {[
                      { id: 'all', label: 'Tất cả' },
                      { id: 'unpaid', label: 'Chưa thu tiền' },
                      { id: 'paid', label: 'Đã thanh toán' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setInvoiceStatusFilter(st.id)}
                        className={`px-3 py-1.5 rounded-lg transition ${
                          invoiceStatusFilter === st.id
                            ? 'bg-emerald-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-800 text-slate-500">
                      <tr>
                        <th className="p-3">Mã HĐ</th>
                        <th className="p-3">Kỳ</th>
                        <th className="p-3">Phòng</th>
                        <th className="p-3">Khách thuê</th>
                        <th className="p-3">Tổng tiền</th>
                        <th className="p-3">Trạng thái</th>
                        <th className="p-3">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {filteredLandlordInvoices.map((inv) => {
                        const tenant = getUserById(inv.tenantId);
                        return (
                          <tr key={inv.id}>
                            <td className="p-3 font-bold">{inv.id}</td>
                            <td className="p-3 font-semibold">{inv.month}</td>
                            <td className="p-3 font-extrabold">{inv.roomId}</td>
                            <td className="p-3 text-xs">{tenant?.name}</td>
                            <td className="p-3 font-extrabold text-emerald-600">
                              {inv.totalAmount.toLocaleString('vi-VN')} đ
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                  inv.status === 'paid'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {inv.status === 'paid' ? 'Đã thanh toán' : 'Chưa thu tiền'}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => setSelectedReceipt(inv)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold"
                                >
                                  <Printer className="w-3.5 h-3.5" /> In biên lai PDF
                                </button>
                                {inv.status === 'unpaid' && (
                                  <>
                                    <button
                                      onClick={() => {
                                        setInvoices((prev) =>
                                          prev.map((i) => (i.id === inv.id ? { ...i, status: 'paid' } : i))
                                        );
                                        showToast(`Đã xác nhận thu tiền hóa đơn ${inv.id}!`);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã thu tiền
                                    </button>
                                    <button
                                      onClick={() =>
                                        setEmailPreviewModal({
                                          invoice: inv,
                                          tenant,
                                          totalDebt: inv.totalAmount,
                                          months: [inv.month]
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                                    >
                                      <Mail className="w-3.5 h-3.5" /> Gửi Email nhắc nợ
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ---------- TAB 6: SỬA CHỮA & LIÊN HỆ ---------- */}
            {landlordTab === 'repairs_leads' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-amber-500" /> Yêu cầu sửa chữa từ người thuê ({tickets.length})
                  </h3>
                  <div className="space-y-3">
                    {tickets.map((tk) => {
                      const tenant = getUserById(tk.tenantId);
                      return (
                        <div
                          key={tk.id}
                          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap justify-between items-center gap-3"
                        >
                          <div className="flex items-start gap-3">
                            {tk.imageUrl && (
                              <img src={tk.imageUrl} alt="Sự cố" className="w-16 h-16 rounded-xl object-cover border shrink-0" />
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                                  Phòng {tk.roomId}
                                </span>
                                <span className="font-bold text-sm">{tk.title}</span>
                              </div>
                              <p className="text-xs text-slate-500 mt-1">{tk.desc}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {tenant?.name} • {tk.date}
                              </p>
                            </div>
                          </div>

                          <select
                            value={tk.status}
                            onChange={(e) => {
                              setTickets((prev) =>
                                prev.map((t) => (t.id === tk.id ? { ...t, status: e.target.value } : t))
                              );
                              showToast(`Đã cập nhật trạng thái sự cố ${tk.id}`);
                            }}
                            className="text-xs font-bold p-2 rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                          >
                            <option value="new">Mới</option>
                            <option value="in_progress">Đang xử lý</option>
                            <option value="done">Xong</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Phone className="w-5 h-5 text-emerald-600" /> Khách liên hệ & Yêu cầu thuê phòng ({inquiries.length})
                  </h3>
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap justify-between items-center gap-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              Phòng {inq.roomId}
                            </span>
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${inq.type === 'rent_request' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                              {inq.type === 'rent_request' ? 'Yêu cầu thuê phòng' : 'Hẹn xem phòng'}
                            </span>
                            <span className="font-bold text-sm">{inq.guestName}</span>
                            <span className="text-xs font-semibold text-emerald-600">{inq.guestPhone}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Ngày dự kiến: <strong>{inq.visitDate}</strong> • {inq.note || 'Không có ghi chú'}
                          </p>
                        </div>

                        {inq.status === 'approved' ? (
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                            ✓ Đã tạo hợp đồng
                          </span>
                        ) : (
                          <button
                            onClick={() => handleApproveInquiryToContract(inq)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                          >
                            Duyệt & Tạo hợp đồng
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== 4. PHÂN HỆ NGƯỜI THUÊ (ĐÃ CÓ HỢP ĐỒNG) ==================== */}
        {currentUser?.role === 'tenant' && myActiveContract && myRoom && (
          <div className="space-y-6">
            {/* Thẻ thông tin Phòng & Hợp đồng */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                    Hợp đồng hiệu lực ({myActiveContract.id})
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{getBlockName(myRoom.blockId)}</span>
                </div>
                <h2 className="text-xl font-extrabold">
                  Phòng {myRoom.id} — Khách thuê: {currentUser.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Diện tích: <strong>{myRoom.area} m²</strong> • Tiền thuê: <strong>{myRoom.price.toLocaleString('vi-VN')} đ/tháng</strong> • Tiền cọc: <strong>{myActiveContract.deposit.toLocaleString('vi-VN')} đ</strong>
                </p>
                <p className="text-xs text-slate-400">
                  Thời hạn HĐ: {myActiveContract.startDate} → {myActiveContract.endDate} • Đơn giá điện: 3.500đ/kWh • Nước: 20.000đ/m³
                </p>
              </div>

              <button
                onClick={handleSimulate403}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold shadow transition"
              >
                <Lock className="w-4 h-4" />
                Kiểm thử bảo mật phân quyền (HTTP 403 Forbidden)
              </button>
            </div>

            {securityAlert && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border-2 border-rose-500 text-rose-800 dark:text-rose-200 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Ban className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-extrabold text-sm">
                      HTTP {securityAlert.status} Forbidden — Chặn truy cập hóa đơn phòng khác
                    </div>
                    <div className="text-xs font-mono mt-0.5 opacity-80">{securityAlert.endpoint}</div>
                    <p className="text-sm mt-1 font-semibold">{securityAlert.detail}</p>
                  </div>
                </div>
                <button onClick={() => setSecurityAlert(null)} className="p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Danh sách hóa đơn của phòng mình */}
              <div className="space-y-4">
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" /> Hóa đơn tiền trọ phòng {myRoom.id} ({myInvoices.length})
                </h3>

                {myInvoices.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
                    Chưa có hóa đơn phát hành cho phòng {myRoom.id}.
                  </div>
                ) : (
                  myInvoices.map((inv) => {
                    const usedE = inv.newElec - inv.oldElec;
                    const usedW = inv.newWater - inv.oldWater;
                    return (
                      <div
                        key={inv.id}
                        className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-extrabold text-base">Kỳ {inv.month}</span>
                            <span className="text-xs text-slate-400 ml-2">({inv.id})</span>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              inv.status === 'paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {inv.status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                          </span>
                        </div>

                        <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl">
                          <div className="flex justify-between">
                            <span>Tiền thuê phòng:</span>
                            <strong>{inv.roomPrice.toLocaleString('vi-VN')} đ</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>
                              Điện tiêu thụ ({inv.oldElec} → {inv.newElec} = {usedE} kWh {inv.isTieredElec ? '• Bậc thang' : ''}):
                            </span>
                            <strong>{inv.elecAmount.toLocaleString('vi-VN')} đ</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>
                              Nước tiêu thụ ({inv.oldWater} → {inv.newWater} = {usedW} m³):
                            </span>
                            <strong>{inv.waterAmount.toLocaleString('vi-VN')} đ</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Phí dịch vụ chung:</span>
                            <strong>{inv.serviceFee.toLocaleString('vi-VN')} đ</strong>
                          </div>
                        </div>

                        <div className="pt-1 flex justify-between items-center">
                          <div>
                            <span className="text-xs text-slate-500 block">Tổng cộng:</span>
                            <span className="text-lg font-extrabold text-emerald-600">
                              {inv.totalAmount.toLocaleString('vi-VN')} đ
                            </span>
                          </div>
                          <button
                            onClick={() => setSelectedReceipt(inv)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition"
                          >
                            <Printer className="w-4 h-4" /> Xuất hóa đơn PDF
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Form gửi yêu cầu sửa chữa & Theo dõi 3 bước */}
              <div className="space-y-5">
                <form
                  onSubmit={handleSubmitRepair}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm"
                >
                  <h3 className="font-extrabold text-base flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-amber-500" /> Gửi yêu cầu sửa chữa
                  </h3>
                  <input
                    type="text" required
                    placeholder="Tiêu đề sự cố (VD: Hỏng vòi nước / Điều hòa không mát)"
                    value={repairForm.title}
                    onChange={(e) => setRepairForm({ ...repairForm, title: e.target.value })}
                    className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                  />
                  <textarea
                    rows="2"
                    placeholder="Mô tả chi tiết tình trạng hư hỏng..."
                    value={repairForm.desc}
                    onChange={(e) => setRepairForm({ ...repairForm, desc: e.target.value })}
                    className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                      <Camera className="w-4 h-4 text-emerald-600" />
                      <span>Tải ảnh từ máy tính</span>
                      <input type="file" accept="image/*" onChange={handleSelectRepairFile} className="hidden" />
                    </label>
                    {SAMPLE_REPAIR_IMAGES.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => setRepairForm({ ...repairForm, imageUrl: sample.url })}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold hover:bg-slate-200"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>

                  {repairForm.imageUrl && (
                    <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <img src={repairForm.imageUrl} alt="Preview" className="w-14 h-14 rounded-lg object-cover border" />
                      <button
                        type="button"
                        onClick={() => {
                          if (objectUrlRef) URL.revokeObjectURL(objectUrlRef);
                          setObjectUrlRef('');
                          setRepairForm({ ...repairForm, imageUrl: '' });
                        }}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition"
                  >
                    Gửi yêu cầu sửa chữa
                  </button>
                </form>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h4 className="font-extrabold text-sm">Theo dõi trạng thái sửa chữa ({myTickets.length})</h4>
                  {myTickets.map((tk) => {
                    const stepIndex = tk.status === 'new' ? 1 : tk.status === 'in_progress' ? 2 : 3;
                    return (
                      <div
                        key={tk.id}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          {tk.imageUrl && (
                            <img src={tk.imageUrl} alt="Sự cố" className="w-14 h-14 rounded-lg object-cover shrink-0" />
                          )}
                          <div>
                            <div className="font-bold text-sm">{tk.title}</div>
                            <p className="text-xs text-slate-500">{tk.desc} • {tk.date}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px] font-bold">
                          <div className={`py-1.5 rounded-lg ${stepIndex >= 1 ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                            Mới
                          </div>
                          <div className={`py-1.5 rounded-lg ${stepIndex >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                            Đang xử lý
                          </div>
                          <div className={`py-1.5 rounded-lg ${stepIndex >= 3 ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                            Xong
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== MODAL ĐĂNG KÝ THUÊ PHÒNG TRỰC TIẾP ==================== */}
      {rentModalRoom && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitRentRoom}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {getBlockName(rentModalRoom.blockId)}
                </span>
                <h3 className="font-extrabold text-lg mt-1">
                  Đăng ký thuê Phòng {rentModalRoom.id} ({rentModalRoom.area} m²)
                </h3>
                <p className="text-sm font-bold text-emerald-600">
                  Giá thuê: {rentModalRoom.price.toLocaleString('vi-VN')} đ/tháng
                </p>
              </div>
              <button type="button" onClick={() => setRentModalRoom(null)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Họ và tên người thuê *</label>
                <input
                  type="text" required placeholder="Nguyễn Văn An"
                  value={rentForm.name}
                  onChange={(e) => setRentForm({ ...rentForm, name: e.target.value })}
                  className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Số điện thoại *</label>
                <input
                  type="tel" required placeholder="0912345678"
                  value={rentForm.phone}
                  onChange={(e) => setRentForm({ ...rentForm, phone: e.target.value })}
                  className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Email (Dùng để đăng nhập quản lý hóa đơn) *</label>
              <input
                type="email" required placeholder="an.nguyen@gmail.com"
                value={rentForm.email}
                onChange={(e) => setRentForm({ ...rentForm, email: e.target.value })}
                className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Ngày bắt đầu thuê *</label>
                <input
                  type="date" required
                  value={rentForm.startDate}
                  onChange={(e) => setRentForm({ ...rentForm, startDate: e.target.value })}
                  className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Thời hạn thuê *</label>
                <select
                  value={rentForm.durationMonths}
                  onChange={(e) => setRentForm({ ...rentForm, durationMonths: Number(e.target.value) })}
                  className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700 font-semibold"
                >
                  <option value={6}>6 tháng</option>
                  <option value={12}>12 tháng (1 năm)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Tiền cọc (VNĐ) *</label>
                <input
                  type="number" required
                  value={rentForm.deposit}
                  onChange={(e) => setRentForm({ ...rentForm, deposit: e.target.value })}
                  className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700 font-bold"
                />
              </div>
            </div>

            {/* Lựa chọn 1 trong 2 hình thức xử lý */}
            <div className="space-y-2 pt-1">
              <label className="block text-xs font-extrabold uppercase text-slate-500">Chọn hình thức xử lý:</label>

              <label
                className={`block p-3.5 rounded-xl border-2 cursor-pointer transition ${
                  rentForm.mode === 'instant'
                    ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="rentMode"
                    checked={rentForm.mode === 'instant'}
                    onChange={() => setRentForm({ ...rentForm, mode: 'instant' })}
                    className="mt-1 accent-emerald-600"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                      Ký hợp đồng & Nhận phòng ngay (Demo nhanh)
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Tự động tạo hợp đồng hiệu lực, chuyển phòng sang “Đang thuê” và đăng nhập thẳng vào giao diện Người thuê của phòng {rentModalRoom.id}.
                    </div>
                  </div>
                </div>
              </label>

              <label
                className={`block p-3.5 rounded-xl border-2 cursor-pointer transition ${
                  rentForm.mode === 'approval'
                    ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="rentMode"
                    checked={rentForm.mode === 'approval'}
                    onChange={() => setRentForm({ ...rentForm, mode: 'approval' })}
                    className="mt-1 accent-amber-500"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-amber-700 dark:text-amber-400">
                      Gửi yêu cầu chờ Chủ trọ duyệt
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      Lưu hồ sơ đăng ký thuê vào danh sách chờ duyệt của Chủ trọ (Tab 6: Sửa chữa & Liên hệ).
                    </div>
                  </div>
                </div>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow transition"
            >
              {rentForm.mode === 'instant'
                ? `Xác nhận ký hợp đồng & Nhận phòng ${rentModalRoom.id} ngay`
                : `Gửi yêu cầu thuê phòng ${rentModalRoom.id}`}
            </button>
          </form>
        </div>
      )}

      {/* ==================== MODAL LIÊN HỆ XEM PHÒNG ==================== */}
      {visitModalRoom && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitVisit}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800"
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-lg">Liên hệ xem phòng {visitModalRoom.id}</h3>
                <p className="text-xs text-slate-500">{getBlockName(visitModalRoom.blockId)}</p>
              </div>
              <button type="button" onClick={() => setVisitModalRoom(null)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text" required placeholder="Họ và tên *"
              value={visitForm.guestName}
              onChange={(e) => setVisitForm({ ...visitForm, guestName: e.target.value })}
              className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
            />
            <input
              type="tel" required placeholder="Số điện thoại *"
              value={visitForm.guestPhone}
              onChange={(e) => setVisitForm({ ...visitForm, guestPhone: e.target.value })}
              className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
            />
            <div>
              <label className="block text-xs font-bold mb-1">Ngày hẹn xem phòng *</label>
              <input
                type="date" required
                value={visitForm.visitDate}
                onChange={(e) => setVisitForm({ ...visitForm, visitDate: e.target.value })}
                className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
            <textarea
              rows="2" placeholder="Ghi chú cho chủ trọ..."
              value={visitForm.note}
              onChange={(e) => setVisitForm({ ...visitForm, note: e.target.value })}
              className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
              Gửi lịch hẹn xem phòng
            </button>
          </form>
        </div>
      )}

      {/* ==================== MODAL ĐĂNG NHẬP / ĐĂNG KÝ ==================== */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 font-extrabold text-lg text-emerald-600">
                <Building2 className="w-6 h-6" />
                <span>Tài khoản Nhà Trọ An Bình</span>
              </div>
              <button onClick={() => setAuthModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-sm font-bold">
              <button
                onClick={() => setAuthTab('login')}
                className={`py-2 rounded-lg transition ${
                  authTab === 'login' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Đăng nhập
              </button>
              <button
                onClick={() => setAuthTab('register')}
                className={`py-2 rounded-lg transition ${
                  authTab === 'register' ? 'bg-emerald-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Đăng ký thuê trọ
              </button>
            </div>

            {authTab === 'login' ? (
              <div className="space-y-5">
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  {loginError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      {loginError}
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold mb-1">Email *</label>
                    <input
                      type="email" required placeholder="chutro@anbinh.vn"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Mật khẩu *</label>
                    <input
                      type="password" required placeholder="••••••"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
                    Đăng nhập
                  </button>
                </form>

                {/* 3 Nút đăng nhập nhanh 1 chạm */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-extrabold uppercase text-slate-500">
                    Đăng nhập nhanh 1 chạm (Mật khẩu mẫu: 123456)
                  </div>

                  <button
                    type="button"
                    onClick={() => completeLogin(users.find((u) => u.email === 'chutro@anbinh.vn'))}
                    className="w-full p-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/30 hover:bg-purple-100 text-left flex items-center justify-between transition"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-purple-800 dark:text-purple-300">
                        1. Chủ trọ (chutro@anbinh.vn)
                      </div>
                      <div className="text-[11px] text-slate-500">Nguyễn Minh Tuấn • Toàn quyền 6 phân hệ quản lý</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold">Vào ngay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => completeLogin(users.find((u) => u.email === 'duc@ptit.edu.vn'))}
                    className="w-full p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 text-left flex items-center justify-between transition"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                        2. Người thuê P.202 - Nguyễn Văn Đức (duc@ptit.edu.vn)
                      </div>
                      <div className="text-[11px] text-slate-500">Xem hợp đồng P.202, hóa đơn, báo hỏng & test 403</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">Vào ngay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => completeLogin(users.find((u) => u.email === 'nam@gmail.com'))}
                    className="w-full p-3 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100 text-left flex items-center justify-between transition"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-blue-800 dark:text-blue-300">
                        3. Người thuê P.102 - Trần Văn Nam (nam@gmail.com)
                      </div>
                      <div className="text-[11px] text-slate-500">Xem hợp đồng P.102, hóa đơn & test 403</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold">Vào ngay</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                {registerError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {registerError}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold mb-1">Họ tên *</label>
                  <input
                    type="text" required placeholder="Nguyễn Thị Lan"
                    value={registerForm.name}
                    onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                    className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">Email *</label>
                    <input
                      type="email" required placeholder="lan@gmail.com"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">SĐT *</label>
                    <input
                      type="tel" required placeholder="0912345678"
                      value={registerForm.phone}
                      onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                      className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Mật khẩu *</label>
                  <input
                    type="password" required minLength={4} placeholder="••••••"
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Chọn phòng trống muốn thuê ngay (không bắt buộc)
                  </label>
                  <select
                    value={registerForm.selectedRoomId}
                    onChange={(e) => setRegisterForm({ ...registerForm, selectedRoomId: e.target.value })}
                    className="w-full p-2.5 text-sm rounded-xl border dark:bg-slate-800 dark:border-slate-700 font-semibold"
                  >
                    <option value="">-- Chỉ tạo tài khoản, chưa chọn phòng ngay --</option>
                    {vacantRooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Phòng {r.id} ({getBlockName(r.blockId)} • {r.price.toLocaleString('vi-VN')} đ/tháng)
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm">
                  Hoàn tất đăng ký
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODAL XEM TRƯỚC EMAIL NHẮC NỢ ==================== */}
      {emailPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-base flex items-center gap-2 text-amber-600">
                <Mail className="w-5 h-5" /> Xem trước Email nhắc thanh toán tiền trọ
              </h3>
              <button onClick={() => setEmailPreviewModal(null)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-2 bg-slate-50 dark:bg-slate-800/70 p-4 rounded-xl">
              <div><strong>Người nhận:</strong> {emailPreviewModal.tenant?.name} ({emailPreviewModal.tenant?.email})</div>
              <div>
                <strong>Tiêu đề:</strong> [Nhà Trọ An Bình] Nhắc thanh toán tiền trọ kỳ {emailPreviewModal.months.join(', ')} — Phòng {emailPreviewModal.invoice.roomId}
              </div>
              <hr className="border-slate-200 dark:border-slate-700 my-2" />
              <p>Chào bạn <strong>{emailPreviewModal.tenant?.name}</strong>,</p>
              <p>
                Ban quản lý Nhà Trọ An Bình xin nhắc thanh toán hóa đơn kỳ <strong>{emailPreviewModal.months.join(', ')}</strong> của phòng <strong>{emailPreviewModal.invoice.roomId}</strong> với tổng số tiền:{' '}
                <strong className="text-rose-600">{emailPreviewModal.totalDebt.toLocaleString('vi-VN')} VNĐ</strong>.
              </p>
              <p>Vui lòng hoàn tất thanh toán đúng hạn. Xin cảm ơn!</p>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEmailPreviewModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  const targetEmail = emailPreviewModal.tenant?.email;
                  setEmailPreviewModal(null);
                  showToast(`Đã gửi email nhắc nợ tới ${targetEmail}!`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
              >
                <Send className="w-3.5 h-3.5" /> Xác nhận gửi Email
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL BIÊN LAI HÓA ĐƠN PDF ==================== */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b-2 border-emerald-600 pb-3">
              <div>
                <h3 className="font-extrabold text-lg text-emerald-700">PHIẾU BÁO & BIÊN LAI TIỀN TRỌ</h3>
                <p className="text-xs text-slate-500">Nhà Trọ An Bình • Mã hóa đơn: {selectedReceipt.id}</p>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
              <div>Phòng thuê: <strong>{selectedReceipt.roomId}</strong></div>
              <div>Kỳ thanh toán: <strong>{selectedReceipt.month}</strong></div>
              <div>Khách thuê: <strong>{getUserById(selectedReceipt.tenantId)?.name || 'Khách thuê'}</strong></div>
              <div>
                Trạng thái:{' '}
                <strong className={selectedReceipt.status === 'paid' ? 'text-emerald-600' : 'text-rose-600'}>
                  {selectedReceipt.status === 'paid' ? 'ĐÃ THANH TOÁN' : 'CHƯA THANH TOÁN'}
                </strong>
              </div>
            </div>

            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-emerald-700 text-white">
                  <th className="p-2 border border-slate-300 text-left">Khoản mục</th>
                  <th className="p-2 border border-slate-300 text-left">Chi tiết</th>
                  <th className="p-2 border border-slate-300 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-2 border border-slate-300">Tiền phòng</td>
                  <td className="p-2 border border-slate-300">Cố định theo hợp đồng</td>
                  <td className="p-2 border border-slate-300 text-right font-semibold">
                    {selectedReceipt.roomPrice.toLocaleString('vi-VN')} đ
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-300">Tiền điện</td>
                  <td className="p-2 border border-slate-300">
                    {selectedReceipt.oldElec} → {selectedReceipt.newElec} ({selectedReceipt.newElec - selectedReceipt.oldElec} kWh {selectedReceipt.isTieredElec ? '• Bậc thang' : ''})
                  </td>
                  <td className="p-2 border border-slate-300 text-right font-semibold">
                    {selectedReceipt.elecAmount.toLocaleString('vi-VN')} đ
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-300">Tiền nước</td>
                  <td className="p-2 border border-slate-300">
                    {selectedReceipt.oldWater} → {selectedReceipt.newWater} ({selectedReceipt.newWater - selectedReceipt.oldWater} m³)
                  </td>
                  <td className="p-2 border border-slate-300 text-right font-semibold">
                    {selectedReceipt.waterAmount.toLocaleString('vi-VN')} đ
                  </td>
                </tr>
                <tr>
                  <td className="p-2 border border-slate-300">Phí dịch vụ</td>
                  <td className="p-2 border border-slate-300">Internet, vệ sinh, rác</td>
                  <td className="p-2 border border-slate-300 text-right font-semibold">
                    {selectedReceipt.serviceFee.toLocaleString('vi-VN')} đ
                  </td>
                </tr>
                <tr className="bg-emerald-50 font-extrabold text-sm">
                  <td colSpan="2" className="p-2.5 border border-slate-300">TỔNG CỘNG THANH TOÁN</td>
                  <td className="p-2.5 border border-slate-300 text-right text-emerald-700">
                    {selectedReceipt.totalAmount.toLocaleString('vi-VN')} đ
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold"
              >
                Đóng
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <Printer className="w-4 h-4" /> In phiếu / Lưu PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
