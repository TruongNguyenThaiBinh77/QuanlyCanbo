import { useEffect, useState } from "react";
import {
  Users,
  AlertTriangle,
  Briefcase,
  UserCheck,
  Award,
  BookOpen,
} from "lucide-react";
import axiosClient from "../api/axiosClient";

interface Statistics {
  totalEmployees: number;
  totalWorkGroups: number;
  totalAchievements: number;
  totalDisciplines: number;
  genderDistribution: Record<string, number>;
  partyMemberDistribution: Record<string, number>;
  educationLevelDistribution: Record<string, number>;
  politicalTheoryDistribution: Record<string, number>;
  workGroupDistribution: Record<string, number>;
}

// Compact bar chart using pure CSS
function BarChart({
  data,
  colorClass = "bg-blue-500",
}: {
  data: Record<string, number>;
  colorClass?: string;
}) {
  const total = Object.values(data).reduce((s, v) => s + v, 0);
  if (total === 0)
    return (
      <p className="text-gray-400 text-sm py-4 text-center">Không có dữ liệu</p>
    );

  const COLORS = [
    "bg-blue-500",
    "bg-emerald-500",
    "bg-violet-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-cyan-500",
    "bg-pink-500",
    "bg-indigo-500",
  ];

  return (
    <div className="space-y-3 mt-2">
      {Object.entries(data).map(([label, value], idx) => {
        const pct = total > 0 ? Math.round((value / total) * 100) : 0;
        return (
          <div key={label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-slate-700 font-medium truncate max-w-[70%]">
                {label}
              </span>
              <span className="text-slate-500 font-semibold">
                {value} ({pct}%)
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2.5">
              <div
                className={`${colorClass || COLORS[idx % COLORS.length]} h-2.5 rounded-full transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Donut-style pie using simple stacked ring (no lib needed)
function PieDonut({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((s, v) => s + v, 0);
  const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4"];

  if (total === 0)
    return (
      <p className="text-gray-400 text-sm py-4 text-center">Không có dữ liệu</p>
    );

  let cumulative = 0;
  const slices = Object.entries(data).map(([label, value], idx) => {
    const pct = value / total;
    const slice = { label, value, pct, color: COLORS[idx % COLORS.length], start: cumulative };
    cumulative += pct;
    return slice;
  });

  const radius = 60;
  const cx = 80;
  const cy = 80;
  const innerRadius = 36;

  const polarToCartesian = (angle: number, r: number) => ({
    x: cx + r * Math.cos(angle - Math.PI / 2),
    y: cy + r * Math.sin(angle - Math.PI / 2),
  });

  const describeArc = (startPct: number, endPct: number) => {
    const start = polarToCartesian(startPct * 2 * Math.PI, radius);
    const end = polarToCartesian(endPct * 2 * Math.PI, radius);
    const innerStart = polarToCartesian(startPct * 2 * Math.PI, innerRadius);
    const innerEnd = polarToCartesian(endPct * 2 * Math.PI, innerRadius);
    const largeArc = endPct - startPct > 0.5 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} L ${innerEnd.x} ${innerEnd.y} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y} Z`;
  };

  return (
    <div className="flex flex-col items-center gap-3 mt-2">
      <svg viewBox="0 0 160 160" className="w-36 h-36">
        {slices.map((s) => (
          <path
            key={s.label}
            d={describeArc(s.start, s.start + s.pct)}
            fill={s.color}
            opacity={0.9}
          />
        ))}
        <text x={cx} y={cy - 4} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1e293b">
          {total}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fontSize="8" fill="#64748b">
          Tổng số
        </text>
      </svg>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {slices.map((s) => (
          <div key={s.label} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span
              className="inline-block w-2.5 h-2.5 rounded-sm flex-shrink-0"
              style={{ backgroundColor: s.color }}
            />
            <span className="truncate max-w-[120px]">
              {s.label}: <strong>{s.value}</strong>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Stat card component
function StatCard({
  icon: Icon,
  label,
  value,
  color,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-3xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function Statistics() {
  const [stats, setStats] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = (await axiosClient.get("/statistics")) as any;
        setStats(data);
      } catch {
        setError("Không thể tải dữ liệu thống kê. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
          <p className="text-slate-500 text-sm">Đang tải thống kê...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-red-500">{error || "Có lỗi xảy ra"}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Thống kê Tổng quan</h2>
        <p className="text-slate-500 mt-1 text-sm">
          Tổng hợp dữ liệu cán bộ theo thời gian thực
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Tổng số Cán bộ"
          value={stats.totalEmployees}
          color="bg-blue-600"
          sub="Đang hoạt động trong hệ thống"
        />
        <StatCard
          icon={Briefcase}
          label="Tổ công tác"
          value={stats.totalWorkGroups}
          color="bg-violet-600"
          sub="Số tổ đã có cán bộ"
        />
        <StatCard
          icon={Award}
          label="Tổng thành tích"
          value={stats.totalAchievements}
          color="bg-emerald-600"
          sub="Danh hiệu & Khen thưởng"
        />
        <StatCard
          icon={AlertTriangle}
          label="Tổng kỷ luật"
          value={stats.totalDisciplines}
          color="bg-rose-600"
          sub="Kỷ luật cơ quan & Đảng"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Giới tính */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <UserCheck size={18} className="text-blue-500" />
            <h3 className="font-semibold text-slate-800 text-base">Giới tính</h3>
          </div>
          <p className="text-xs text-slate-400 mb-1">Phân bố giới tính toàn đơn vị</p>
          <PieDonut data={stats.genderDistribution} />
        </div>

        {/* Đảng viên */}
        <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <img
              src="/assets/logo-dang.png"
              alt="Logo Đảng"
              className="w-6 h-6 object-contain rounded"
            />
            <h3 className="font-semibold text-slate-800 text-base">Đảng viên</h3>
          </div>
          <p className="text-xs text-slate-400 mb-1">Tỷ lệ Đảng viên / Chưa vào Đảng</p>
          <PieDonut data={stats.partyMemberDistribution} />
        </div>

        {/* Lý luận chính trị */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <img
              src="/assets/logo-dang.png"
              alt="Logo Đảng"
              className="w-6 h-6 object-contain rounded"
            />
            <h3 className="font-semibold text-slate-800 text-base">Lý luận Chính trị</h3>
          </div>
          <p className="text-xs text-slate-400 mb-1">Trình độ lý luận chính trị</p>
          <BarChart data={stats.politicalTheoryDistribution} colorClass="bg-violet-500" />
        </div>

        {/* Trình độ học vấn */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen size={18} className="text-emerald-500" />
            <h3 className="font-semibold text-slate-800 text-base">Trình độ Học vấn</h3>
          </div>
          <p className="text-xs text-slate-400 mb-1">Phân bổ trình độ học vấn</p>
          <BarChart data={stats.educationLevelDistribution} colorClass="bg-emerald-500" />
        </div>

        {/* Tổ công tác */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:col-span-2 xl:col-span-2">
          <div className="flex items-center gap-2 mb-2">
            <Briefcase size={18} className="text-blue-500" />
            <h3 className="font-semibold text-slate-800 text-base">Phân bổ theo Tổ công tác</h3>
          </div>
          <p className="text-xs text-slate-400 mb-1">
            Số lượng cán bộ trong từng tổ
          </p>
          <BarChart data={stats.workGroupDistribution} colorClass="bg-blue-500" />
        </div>
      </div>
    </div>
  );
}
