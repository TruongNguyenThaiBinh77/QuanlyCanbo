import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import axiosClient from "../api/axiosClient";
import { Lock, User, LogIn, UserPlus, Type } from "lucide-react";
import toast from "react-hot-toast";

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        const response: any = await axiosClient.post("/auth/register", {
          username,
          password,
          fullName,
        });
        setAuth(response.token, response.fullName);
        toast.success("Đăng ký thành công");
        navigate("/dashboard");
      } else {
        const response: any = await axiosClient.post("/auth/login", {
          username,
          password,
        });
        setAuth(response.token, response.fullName);
        toast.success("Đăng nhập thành công");
        navigate("/dashboard");
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || (isRegistering ? "Đăng ký thất bại. Vui lòng thử lại." : "Đăng nhập thất bại. Vui lòng thử lại.");
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex h-screen w-full items-center justify-center bg-cover bg-center bg-no-repeat text-slate-900"
      style={{ backgroundImage: 'url("/assets/hinh.tapthePC01jpg.jpg")' }}
    >
      {/* Dark overlay with slight blur to make the image beautiful but not overwhelming */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] pointer-events-none" />

      {/* Glassmorphism Form container */}
      <div className="relative w-full max-w-md rounded-3xl bg-white/80 backdrop-blur-xl p-8 shadow-[0_8px_32px_rgba(0,0,0,0.4)] border border-white/60">
        {/* Header with logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center">
            <div className="rounded-full bg-white p-3">
              <img
                src="/assets/logo-cong-an.png"
                alt="Logo Công An"
                className="h-20 w-20 object-contain "
              />
            </div>
          </div>
          <h1 className="text-xs font-bold tracking-widest text-red-700 uppercase mb-1">
            CÔNG AN TỈNH TÂY NINH
          </h1>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Hệ thống quản lý Cán bộ
          </h2>
          <p className="mt-2 text-sm text-slate-600 font-medium tracking-wide uppercase">Văn phòng cơ quan CSĐT</p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegistering && (
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Họ và tên
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Type size={18} />
                </div>
                <input
                  type="text"
                  required
                  className="block w-full rounded-xl border border-white/50 bg-white/60 p-3 pl-10 text-slate-900 placeholder-slate-500 focus:border-red-500 focus:bg-white/90 focus:ring-2 focus:ring-red-200 outline-none transition-all shadow-sm backdrop-blur-sm"
                  placeholder="Nhập họ và tên"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Tên đăng nhập
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <User size={18} />
              </div>
              <input
                type="text"
                required
                className="block w-full rounded-xl border border-white/50 bg-white/60 p-3 pl-10 text-slate-900 placeholder-slate-500 focus:border-red-500 focus:bg-white/90 focus:ring-2 focus:ring-red-200 outline-none transition-all shadow-sm backdrop-blur-sm"
                placeholder="Nhập tên đăng nhập"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Mật khẩu
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Lock size={18} />
              </div>
              <input
                type="password"
                required
                className="block w-full rounded-xl border border-white/50 bg-white/60 p-3 pl-10 text-slate-900 placeholder-slate-500 focus:border-red-500 focus:bg-white/90 focus:ring-2 focus:ring-red-200 outline-none transition-all shadow-sm backdrop-blur-sm"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-800 hover:to-red-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/30 hover:shadow-red-500/50 focus:outline-none focus:ring-4 focus:ring-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                  Đang xử lý...
                </span>
              ) : isRegistering ? (
                <>
                  <UserPlus size={18} className="mr-2" />
                  Tạo tài khoản
                </>
              ) : (
                <>
                  <LogIn size={18} className="mr-2" />
                  Đăng nhập
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError("");
              }}
              className="flex w-full items-center justify-center rounded-xl bg-white border-2 border-red-100 hover:border-red-200 hover:bg-red-50 px-5 py-2.5 text-sm font-bold text-red-700 shadow-sm focus:outline-none transition-all"
            >
              {isRegistering
                ? "Đã có tài khoản? Đăng nhập ngay"
                : "Cấp tài khoản mới"}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-xs font-medium text-slate-600 drop-shadow-sm">
          © {new Date().getFullYear()} Hệ thống QLCB · Bảo mật nội bộ
        </p>
      </div>
    </div>
  );
}
