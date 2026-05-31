import React, { useState } from "react";
import { Plus, Trash2, AlertCircle, Save } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { EmployeeAchievement } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface ClassificationManagerProps {
  employeeId: string;
  achievements: EmployeeAchievement[];
  onAchievementsChange: (achievements: EmployeeAchievement[]) => void;
}

const YEARS = [2023, 2024, 2025];
const PHAN_LOAI_OPTIONS = [
  "Hoàn thành xuất sắc nhiệm vụ",
  "Hoàn thành tốt nhiệm vụ",
  "Hoàn thành nhiệm vụ",
  "Không hoàn thành nhiệm vụ",
];

export default function ClassificationManager({
  employeeId,
  achievements,
  onAchievementsChange,
}: ClassificationManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<EmployeeAchievement>>({
    awardTitle: "Phân loại cán bộ & Đảng viên",
    employeeClassification: "",
    awardYear: new Date().getFullYear(),
    commendation: "",
    staffClassification2023: "",
    staffClassification2024: "",
    staffClassification2025: "",
    partyClassification2023: "",
    partyClassification2024: "",
    partyClassification2025: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/achievements`,
        formData
      )) as any;
      onAchievementsChange(response.achievements || []);
      setIsAdding(false);
      setFormData({
        awardTitle: "Phân loại cán bộ & Đảng viên",
        employeeClassification: "",
        awardYear: new Date().getFullYear(),
        commendation: "",
        staffClassification2023: "",
        staffClassification2024: "",
        staffClassification2025: "",
        partyClassification2023: "",
        partyClassification2024: "",
        partyClassification2025: "",
      });
      toast.success("Thêm phân loại thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm phân loại thất bại.");
      toast.error(err.response?.data?.message || "Thêm phân loại thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (achId: string) => {
    showConfirmDelete(async () => {
      try {
        const response = (await axiosClient.delete(
          `/employees/${employeeId}/achievements/${achId}`
        )) as any;
        onAchievementsChange(response.achievements || []);
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa phân loại cán bộ này?");
  };

  const classifications = achievements.filter(
    (a) =>
      !a.isDeleted &&
      (a.staffClassification2023 ||
      a.staffClassification2024 ||
      a.staffClassification2025 ||
      a.partyClassification2023 ||
      a.partyClassification2024 ||
      a.partyClassification2025)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">
          Phân loại Cán bộ & Đảng viên (3 năm gần nhất)
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} className="mr-2" />
          Thêm phân loại mới
        </button>
      </div>

      {isAdding && (
        <div className="bg-amber-50 p-6 rounded-xl border border-amber-200 shadow-sm">
          <h4 className="text-md font-semibold mb-4 text-amber-900">
            Cập nhật Phân loại (03 năm gần nhất)
          </h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="overflow-x-auto bg-white rounded border border-amber-100 p-2">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="px-3 py-2 text-left font-semibold text-gray-700 w-40">Loại phân loại</th>
                    {YEARS.map((y) => (
                      <th key={y} className="px-3 py-2 text-center font-semibold text-gray-700">{y}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="px-3 py-3 font-medium text-gray-700">Cán bộ</td>
                    {YEARS.map((y) => (
                      <td key={y} className="px-3 py-2">
                        <select
                          value={(formData as any)[`staffClassification${y}`] || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [`staffClassification${y}`]: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                        >
                          <option value="">-- Chọn --</option>
                          {PHAN_LOAI_OPTIONS.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-3 py-3 font-medium text-gray-700 flex items-center gap-2">
                      <img src="/assets/bua-liem.png" alt="" className="w-4 h-4 object-contain" />
                      Đảng viên
                    </td>
                    {YEARS.map((y) => (
                      <td key={y} className="px-3 py-2">
                        <select
                          value={(formData as any)[`partyClassification${y}`] || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [`partyClassification${y}`]: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm bg-white focus:ring-1 focus:ring-amber-500 outline-none"
                        >
                          <option value="">-- Chọn --</option>
                          {PHAN_LOAI_OPTIONS.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 rounded-lg font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium flex items-center"
              >
                <Save size={18} className="mr-2" />
                {loading ? "Đang lưu..." : "Lưu phân loại"}
              </button>
            </div>
          </form>
        </div>
      )}

      {classifications.length > 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-amber-50 border-b border-amber-200">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-amber-900 w-16">STT</th>
                  <th className="px-4 py-3 text-left font-semibold text-amber-900">Loại</th>
                  {YEARS.map((y) => (
                    <th key={y} className="px-4 py-3 text-center font-semibold text-amber-900">
                      Năm {y}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-semibold text-amber-900">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {classifications.map((a, idx) => (
                  <React.Fragment key={a.id}>
                    <tr key={`staff-${idx}`} className={`border-b border-gray-100 hover:bg-gray-50 ${a.isDeleted ? 'opacity-50' : ''}`}>
                      <td className="px-4 py-3 text-gray-500 font-medium" rowSpan={2}>{idx + 1}</td>
                      <td className="px-4 py-3 font-medium text-gray-700">
                        Cán bộ
                      </td>
                      {YEARS.map((y) => (
                        <td key={y} className="px-4 py-3 text-center text-slate-700">
                          {(a as any)[`staffClassification${y}`] || (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right" rowSpan={2}>
                        {!a.isDeleted && (
                          <button
                            onClick={() => handleDelete(a.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Xóa"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                        {a.isDeleted && <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-1 rounded">Đã xóa</span>}
                      </td>
                    </tr>
                    <tr key={`party-${idx}`} className={`border-b border-gray-200 hover:bg-gray-50 ${a.isDeleted ? 'opacity-50' : ''}`}>
                      <td className="px-4 py-3 flex items-center gap-2">
                        <img src="/assets/bua-liem.png" alt="" className="w-4 h-4 object-contain" />
                        <span className="font-medium text-gray-700">Đảng viên</span>
                      </td>
                      {YEARS.map((y) => (
                        <td key={y} className="px-4 py-3 text-center text-slate-700">
                          {(a as any)[`partyClassification${y}`] || (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-600">Chưa có dữ liệu phân loại</p>
        </div>
      )}
    </div>
  );
}
