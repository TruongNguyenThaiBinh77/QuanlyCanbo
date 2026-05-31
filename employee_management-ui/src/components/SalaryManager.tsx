import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { SalaryHistory } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface SalaryManagerProps {
  employeeId: string;
  salaries: SalaryHistory[];
  onSalariesChange: (salaries: SalaryHistory[]) => void;
}

export default function SalaryManager({
  employeeId,
  salaries,
  onSalariesChange,
}: SalaryManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<SalaryHistory>>({
    effectiveDate: "",
    salaryCoefficient: 0,
    allowances: "",
    salaryLevel: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/salary-histories`,
        formData
      )) as any;
      onSalariesChange([...salaries, response]);
      setIsAdding(false);
      setFormData({
        effectiveDate: "",
        salaryCoefficient: 0,
        allowances: "",
        salaryLevel: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm diễn biến lương thất bại.");
      toast.error(err.response?.data?.message || "Thêm diễn biến lương thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (salId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(
          `/employees/${employeeId}/salary-histories/${salId}`
        );
        onSalariesChange(salaries.filter((sal) => sal.id !== salId));
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa quá trình lương này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Diễn biến lương</h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} className="mr-2" />
          Thêm mới
        </button>
      </div>

      {isAdding && (
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm">
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm diễn biến lương</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Ngày hiệu lực</label>
                <input
                  type="date"
                  required
                  value={formData.effectiveDate}
                  onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Hệ số lương</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.salaryCoefficient}
                  onChange={(e) => setFormData({ ...formData, salaryCoefficient: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Phụ cấp</label>
                <input
                  type="text"
                  value={formData.allowances}
                  onChange={(e) => setFormData({ ...formData, allowances: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Ngạch/bậc</label>
                <input
                  type="text"
                  value={formData.salaryLevel}
                  onChange={(e) => setFormData({ ...formData, salaryLevel: e.target.value })}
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

      {salaries && salaries.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 border-b-2 border-blue-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Ngày hiệu lực</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Hệ số lương</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Phụ cấp</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Ngạch/bậc</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {salaries.map((sal, idx) => (
                <tr
                  key={sal.id}
                  className={`border-b border-gray-200 transition-colors ${
                    sal.isDeleted ? "bg-gray-100 opacity-60" : idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={sal.isDeleted ? "line-through text-gray-500" : ""}>{sal.effectiveDate || "-"}</span>
                    {sal.isDeleted && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Đã xóa</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">{sal.salaryCoefficient || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{sal.allowances || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{sal.salaryLevel || "-"}</td>
                  <td className="px-4 py-3 text-right">
                    {!sal.isDeleted && (
                      <button
                        onClick={() => handleDelete(sal.id)}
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
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-600">Không có dữ liệu</p>
        </div>
      )}
    </div>
  );
}
