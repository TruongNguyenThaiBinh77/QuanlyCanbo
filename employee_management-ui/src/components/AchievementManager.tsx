import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { EmployeeAchievement } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface AchievementManagerProps {
  employeeId: string;
  achievements: EmployeeAchievement[];
  onAchievementsChange: (achievements: EmployeeAchievement[]) => void;
}

import { KHEN_THUONG, DANH_HIEU_THI_DUA } from "../data/vietnamOptions";



export default function AchievementManager({
  employeeId,
  achievements,
  onAchievementsChange,
}: AchievementManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [achType, setAchType] = useState("KHEN_THUONG");

  const [formData, setFormData] = useState<Partial<EmployeeAchievement>>({
    awardTitle: "",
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
        awardTitle: "",
        employeeClassification: "",
        awardYear: new Date().getFullYear(),
        commendation: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm thành tích thất bại.");
      toast.error(err.response?.data?.message || "Thêm thành tích thất bại.");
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
        toast.error("Xóa thành tích thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa thành tích này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">
          Danh sách Thành tích
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} className="mr-2" />
          Tạo mới
        </button>
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm thành tích mới</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            {/* Thông tin thành tích cơ bản */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Loại
                </label>
                <select
                  value={achType}
                  onChange={(e) => {
                    setAchType(e.target.value);
                    setFormData({ ...formData, awardTitle: "" });
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="KHEN_THUONG">Khen thưởng</option>
                  <option value="DANH_HIEU">Danh hiệu thi đua</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Thành tích (Danh hiệu)
                </label>
                <select
                  required
                  value={formData.awardTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, awardTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="">-- Chọn thành tích --</option>
                  {(achType === "KHEN_THUONG" ? KHEN_THUONG : DANH_HIEU_THI_DUA).map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Năm
                </label>
                <input
                  type="number"
                  required
                  value={formData.awardYear}
                  onChange={(e) =>
                    setFormData({ ...formData, awardYear: parseInt(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Xếp loại
                </label>
                {formData.awardTitle?.trim().toLowerCase().includes("chiến sĩ thi đua") ? (
                  <select
                    value={formData.employeeClassification || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        employeeClassification: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-1 focus:ring-blue-500 outline-none"
                  >
                    <option value="">-- Chọn xếp loại --</option>
                    <option value="Hoàn thành xuất sắc nhiệm vụ">Hoàn thành xuất sắc nhiệm vụ</option>
                    <option value="Hoàn thành tốt nhiệm vụ">Hoàn thành tốt nhiệm vụ</option>
                    <option value="Hoàn thành nhiệm vụ">Hoàn thành nhiệm vụ</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={formData.employeeClassification || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        employeeClassification: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Nội dung khen thưởng (Số QĐ, Ngày/tháng)
                </label>
                <input
                  type="text"
                  value={formData.commendation}
                  onChange={(e) =>
                    setFormData({ ...formData, commendation: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>



            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-slate-900 rounded-lg font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
              >
                {loading ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </div>
      )}

      {achievements && achievements.filter(a => !a.isDeleted).length > 0 ? (
        <div className="space-y-4">
          {/* Main achievements table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-100 border-b-2 border-blue-300">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Thành tích</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Xếp loại</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Năm</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Ghi chú</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {achievements.filter(a => !a.isDeleted).map((achievement, idx) => (
                  <tr
                    key={achievement.id}
                    className={`border-b border-gray-200 transition-colors ${
                      achievement.isDeleted
                        ? "bg-gray-100 opacity-60"
                        : idx % 2 === 0
                        ? "bg-white hover:bg-blue-50"
                        : "bg-gray-50 hover:bg-blue-50"
                    }`}
                  >
                    <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      <span className={achievement.isDeleted ? "line-through text-gray-500" : ""}>
                        {achievement.awardTitle || "-"}
                      </span>
                      {achievement.isDeleted && (
                        <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                          Đã xóa
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {achievement.employeeClassification || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {achievement.awardYear || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {achievement.commendation || "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!achievement.isDeleted && (
                        <button
                          onClick={() => handleDelete(achievement.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Xóa"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>


        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-600">Không có thành tích thi đua nào</p>
        </div>
      )}
    </div>
  );
}
