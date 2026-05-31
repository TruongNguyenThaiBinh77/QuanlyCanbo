import { useState, useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  Users,
  Settings,
  LogOut,
  BarChart3,
  Download,
  ChevronRight,
  Clock,
} from "lucide-react";

const navItems = [
  {
    to: "/dashboard/statistics",
    icon: BarChart3,
    label: "Thống kê",
    activeColor: "bg-indigo-100 text-indigo-700",
    dotColor: "bg-indigo-500",
  },
  {
    to: "/dashboard/employees",
    icon: Users,
    label: "Quản lý Cán bộ",
    activeColor: "bg-blue-100 text-blue-700",
    dotColor: "bg-blue-500",
  },
  {
    to: "/dashboard/export",
    icon: Download,
    label: "Xuất file",
    activeColor: "bg-emerald-100 text-emerald-700",
    dotColor: "bg-emerald-500",
  },
  {
    to: "/dashboard/settings",
    icon: Settings,
    label: "Cài đặt",
    activeColor: "bg-slate-100 text-slate-700",
    dotColor: "bg-slate-400",
  },
];

// Map routes to header title
const routeTitleMap: Record<string, string> = {
  "/dashboard/statistics": "Thống kê Tổng quan",
  "/dashboard/employees": "Quản lý Cán bộ",
  "/dashboard/export": "Xuất File",
  "/dashboard/settings": "Cài đặt",
};

function getPageTitle(pathname: string): string {
  if (pathname.includes("/employees/")) {
    if (pathname.endsWith("/edit")) return "Chỉnh sửa Cán bộ";
    if (pathname.endsWith("/new")) return "Thêm mới Cán bộ";
    return "Chi tiết Cán bộ";
  }
  for (const [key, val] of Object.entries(routeTitleMap)) {
    if (pathname.startsWith(key)) return val;
  }
  return "Hệ thống Quản lý Cán bộ";
}

export default function Layout() {
  const logout = useAuthStore((state) => state.logout);
  const { fullName } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getInitials = (name: string | null): string => {
    if (!name) return "AD";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const displayName = fullName || "Quản trị viên";
  const initials = getInitials(displayName);
  const pageTitle = getPageTitle(location.pathname);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex h-screen w-full bg-gray-50 text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm">
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-gray-100">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center mr-3 flex-shrink-0">
            <img
              src="/assets/logo-cong-an.png"
              alt="Logo Công An"
              className="w-10 h-10 object-contain"
            />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-wide text-slate-900 leading-tight">
              CÔNG AN TÂY NINH
            </h1>
            <p className="text-xs text-slate-400">PC01</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-5 px-3 space-y-1 overflow-y-auto">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 pb-2">
            Chức năng
          </p>

          {navItems.map(({ to, icon: Icon, label, activeColor, dotColor }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex items-center px-3 py-2.5 rounded-xl transition-all duration-150 ${isActive
                  ? `${activeColor} font-semibold shadow-sm`
                  : "text-gray-500 hover:bg-gray-100 hover:text-slate-800"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`w-1.5 h-1.5 rounded-full mr-3 flex-shrink-0 ${isActive ? dotColor : "bg-transparent"
                      }`}
                  />
                  <Icon size={18} className="mr-3 flex-shrink-0" />
                  <span className="text-sm flex-1">{label}</span>
                  {isActive && (
                    <ChevronRight size={14} className="opacity-50 flex-shrink-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex w-full items-center px-3 py-2.5 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all text-sm font-medium"
          >
            <LogOut size={18} className="mr-3 flex-shrink-0" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header
          className="h-16 flex items-center justify-between px-8 z-10 flex-shrink-0 shadow-md relative overflow-hidden"
          style={{ backgroundColor: '#a6001a' }}
        >
          {/* Background pattern */}
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              backgroundImage: 'url(/assets/yellow_dong_son_bg.png)',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          />

          <div className="relative z-10 flex flex-col justify-center">
            <h2 className="text-lg font-bold text-white tracking-wide drop-shadow-lg leading-tight">
              Xin chào, <span className="text-yellow-400">{displayName}</span>
            </h2>
            <div className="flex items-center gap-1.5 mt-1 text-xs font-medium text-white/90 drop-shadow-md">
              <Clock size={13} className="text-yellow-400" />
              <span>
                {currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                {' - '}
                {currentTime.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4 relative z-10">
            <span className="text-sm font-medium text-white/90 bg-black/10 px-3 py-1.5 rounded-lg backdrop-blur-sm border border-white/10 shadow-sm">
              {pageTitle}
            </span>
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 flex items-center justify-center text-sm font-bold text-red-900 shadow-md border-2 border-yellow-200">
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div className="flex-1 overflow-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
