import { useState } from "react";
import {
  User,
  Lock,
  Bell,
  Shield,
  ChevronRight,
  CheckCircle,
  Eye,
  EyeOff,
  Info,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";
import axiosClient from "../api/axiosClient";

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
        <Icon size={18} className="text-blue-600" />
        <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm text-slate-500 font-medium">{label}</span>
      <span className="text-sm text-slate-800 font-semibold">{value}</span>
    </div>
  );
}

export default function SettingsPage() {
  const { token, logout } = useAuthStore();

  // Decode username from JWT payload
  const decodeUsername = (jwt: string | null): string => {
    if (!jwt) return "Người dùng";
    try {
      const payload = JSON.parse(atob(jwt.split(".")[1]));
      return payload.sub || "Người dùng";
    } catch {
      return "Người dùng";
    }
  };

  const username = decodeUsername(token);

  // Change password state
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: "error", text: "Mật khẩu mới và xác nhận không khớp." });
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg({ type: "error", text: "Mật khẩu mới phải có ít nhất 6 ký tự." });
      return;
    }

    setPwLoading(true);
    try {
      await axiosClient.put("/auth/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwMsg({ type: "success", text: "Đổi mật khẩu thành công!" });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data ||
        "Đổi mật khẩu thất bại. Vui lòng kiểm tra mật khẩu hiện tại.";
      setPwMsg({ type: "error", text: typeof msg === "string" ? msg : "Có lỗi xảy ra." });
    } finally {
      setPwLoading(false);
    }
  };

  // Notification toggle (local UI only)
  const [notifEnabled, setNotifEnabled] = useState(true);

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Cài đặt</h2>
        <p className="text-slate-500 mt-1 text-sm">
          Quản lý tài khoản, bảo mật và tuỳ chỉnh hệ thống
        </p>
      </div>

      {/* Account info */}
      <Section title="Thông tin Tài khoản" icon={User}>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            {username.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-900">{username}</p>
            <span className="inline-block mt-1 px-3 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 font-semibold">
              Quản trị viên
            </span>
          </div>
        </div>
        <InfoRow label="Tên đăng nhập" value={username} />
        <InfoRow label="Vai trò" value="Quản trị viên (Admin)" />
        <InfoRow label="Hệ thống" value="QLCB PV02" />
        <InfoRow label="Phiên bản" value="1.0.0" />
      </Section>

      {/* Change password */}
      <Section title="Bảo mật – Đổi mật khẩu" icon={Lock}>
        <form onSubmit={handleChangePassword} className="space-y-4">
          {pwMsg && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${
                pwMsg.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {pwMsg.type === "success" ? (
                <CheckCircle size={16} />
              ) : (
                <Info size={16} />
              )}
              {pwMsg.text}
            </div>
          )}

          {(
            [
              { key: "currentPassword", label: "Mật khẩu hiện tại", show: showPw.current, toggle: () => setShowPw((s) => ({ ...s, current: !s.current })) },
              { key: "newPassword", label: "Mật khẩu mới", show: showPw.newPw, toggle: () => setShowPw((s) => ({ ...s, newPw: !s.newPw })) },
              { key: "confirmPassword", label: "Xác nhận mật khẩu mới", show: showPw.confirm, toggle: () => setShowPw((s) => ({ ...s, confirm: !s.confirm })) },
            ] as const
          ).map(({ key, label, show, toggle }) => (
            <div key={key}>
              <label className="text-sm font-medium text-slate-700 block mb-1">{label}</label>
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  required
                  value={(pwForm as any)[key]}
                  onChange={(e) => setPwForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder={label}
                />
                <button
                  type="button"
                  onClick={toggle}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={pwLoading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg text-sm font-semibold transition-colors"
            >
              {pwLoading ? "Đang lưu..." : "Đổi mật khẩu"}
            </button>
          </div>
        </form>
      </Section>

      {/* Notifications */}
      <Section title="Thông báo" icon={Bell}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Thông báo hệ thống
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Nhận thông báo khi có thay đổi quan trọng trong hệ thống
            </p>
          </div>
          <button
            onClick={() => setNotifEnabled((v) => !v)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              notifEnabled ? "bg-blue-600" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                notifEnabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </Section>

      {/* System info */}
      <Section title="Thông tin Hệ thống" icon={Shield}>
        <InfoRow label="Tên hệ thống" value="Quản lý Cán bộ PV02" />
        <InfoRow label="Phiên bản" value="1.0.0" />
        <InfoRow label="Backend" value="Spring Boot 3 · PostgreSQL" />
        <InfoRow label="Frontend" value="React 19 · Electron 42" />
        <InfoRow label="Ngày cập nhật" value={new Date().toLocaleDateString("vi-VN")} />

        <div className="mt-6 pt-4 border-t border-gray-100">
          <button
            onClick={() => {
              if (window.confirm("Bạn có chắc chắn muốn đăng xuất không?")) logout();
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 transition-colors font-medium text-sm"
          >
            <span>Đăng xuất khỏi hệ thống</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </Section>
    </div>
  );
}
