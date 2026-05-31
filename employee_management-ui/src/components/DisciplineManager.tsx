import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { EmployeeDiscipline } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";
import { KY_LUAT } from "../data/vietnamOptions";

interface DisciplineManagerProps {
  employeeId: string;
  disciplines: EmployeeDiscipline[];
  onDisciplinesChange: (disciplines: EmployeeDiscipline[]) => void;
}

export default function DisciplineManager({
  employeeId,
  disciplines,
  onDisciplinesChange,
}: DisciplineManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<EmployeeDiscipline>>({
    disciplineType: "Kỷ luật tại cơ quan",
    disciplineTitle: "",
    disciplineYear: new Date().getFullYear(),
    reason: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/disciplines`,
        formData
      )) as any;
      onDisciplinesChange(response.disciplines || []);
      setIsAdding(false);
      setFormData({
        disciplineType: "Kỷ luật tại cơ quan",
        disciplineTitle: "",
        disciplineYear: new Date().getFullYear(),
        reason: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm kỷ luật thất bại.");
      toast.error(err.response?.data?.message || "Thêm kỷ luật thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (discId: string) => {
    showConfirmDelete(async () => {
      try {
        const response = (await axiosClient.delete(
          `/employees/${employeeId}/disciplines/${discId}`
        )) as any;
        onDisciplinesChange(response.disciplines || []);
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa kỷ luật thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa kỷ luật này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">
          Danh sách Kỷ luật
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} className="mr-2" />
          Tạo mới
        </button>
      </div>

      {isAdding && (
        <div className="bg-red-50 p-6 rounded-lg border border-red-200">
          <h4 className="text-md font-semibold text-red-900 mb-4">Thêm kỷ luật mới</h4>
          {error && (
            <div className="mb-4 p-3 bg-white border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-red-900 block mb-1">
                  Loại kỷ luật
                </label>
                <select
                  value={formData.disciplineType}
                  onChange={(e) =>
                    setFormData({ ...formData, disciplineType: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm bg-white"
                >
                  <option value="Kỷ luật tại cơ quan">Kỷ luật tại cơ quan</option>
                  <option value="Kỷ luật Đảng">Kỷ luật Đảng</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-red-900 block mb-1">
                  Hình thức kỷ luật
                </label>
                <select
                  required
                  value={formData.disciplineTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, disciplineTitle: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm bg-white"
                >
                  <option value="">-- Chọn hình thức --</option>
                  {KY_LUAT.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-red-900 block mb-1">
                  Năm
                </label>
                <input
                  type="number"
                  required
                  value={formData.disciplineYear}
                  onChange={(e) =>
                    setFormData({ ...formData, disciplineYear: parseInt(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm bg-white"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-red-900 block mb-1">
                  Lý do / Ghi chú
                </label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm bg-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-white border border-red-300 text-red-900 hover:bg-red-100 rounded-lg font-medium transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium transition-colors"
              >
                {loading ? "Đang lưu..." : "Lưu"}
              </button>
            </div>
          </form>
        </div>
      )}

      {disciplines && disciplines.filter(d => !d.isDeleted).length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-red-100 border-b-2 border-red-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-red-900">
                  STT
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-red-900">
                  Loại kỷ luật
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-red-900">
                  Hình thức
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-red-900">
                  Năm
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-red-900">
                  Lý do
                </th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-red-900">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {disciplines.filter(d => !d.isDeleted).map((discipline, idx) => (
                <tr
                  key={discipline.id}
                  className={`border-b border-red-200 transition-colors ${
                    discipline.isDeleted
                      ? "bg-gray-100 opacity-60"
                      : idx % 2 === 0
                      ? "bg-white hover:bg-red-50"
                      : "bg-red-50/50 hover:bg-red-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">
                    {idx + 1}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={`flex items-center gap-2 ${discipline.isDeleted ? "line-through text-gray-500" : "font-medium text-red-800"}`}>
                      {discipline.disciplineType === "Kỷ luật Đảng" && !discipline.isDeleted && (
                        <img
                          src="/assets/logo-dang.png"
                          alt="Đảng"
                          className="w-5 h-5 object-contain rounded flex-shrink-0"
                          title="Kỷ luật Đảng"
                        />
                      )}
                      {discipline.disciplineType || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={discipline.isDeleted ? "line-through text-gray-500" : ""}>
                      {discipline.disciplineTitle || "-"}
                    </span>
                    {discipline.isDeleted && (
                      <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                        Đã xóa
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    {discipline.disciplineYear || "-"}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    {discipline.reason || "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!discipline.isDeleted && (
                      <button
                        onClick={() => handleDelete(discipline.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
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
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-600">Không có kỷ luật nào</p>
        </div>
      )}
    </div>
  );
}
