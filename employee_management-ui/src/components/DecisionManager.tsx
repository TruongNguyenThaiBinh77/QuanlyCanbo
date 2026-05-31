import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { DecisionHistory } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface DecisionManagerProps {
  employeeId: string;
  decisions: DecisionHistory[];
  onDecisionsChange: (decisions: DecisionHistory[]) => void;
}

export default function DecisionManager({
  employeeId,
  decisions,
  onDecisionsChange,
}: DecisionManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<DecisionHistory>>({
    type: "CAP_BAC",
    decisionNumber: "",
    signedDate: "",
    effectiveMonthYear: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = {
        ...formData,
        signedDate: formData.signedDate || null,
        effectiveMonthYear: formData.effectiveMonthYear || null,
      };
      const response = (await axiosClient.post(
        `/employees/${employeeId}/decision-histories`,
        payload
      )) as any;
      onDecisionsChange([...decisions, response]);
      setIsAdding(false);
      setFormData({
        type: "CAP_BAC",
        decisionNumber: "",
        signedDate: "",
        effectiveMonthYear: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm quyết định thất bại.");
      toast.error(err.response?.data?.message || "Thêm quyết định thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (decId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(
          `/employees/${employeeId}/decision-histories/${decId}`
        );
        onDecisionsChange(decisions.map(dec => dec.id === decId ? { ...dec, isDeleted: true } : dec));
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa dữ liệu này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Quyết định</h3>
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
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm quyết định</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Số quyết định</label>
                <input
                  type="text"
                  required
                  value={formData.decisionNumber}
                  onChange={(e) => setFormData({ ...formData, decisionNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Loại quyết định</label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="CAP_BAC">Cấp bậc</option>
                  <option value="CHUC_VU">Chức vụ</option>
                  <option value="CHUC_DANH">Chức danh</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Ngày quyết định (Ngày ký)</label>
                <input
                  type="date"
                  required
                  value={formData.signedDate}
                  onChange={(e) => setFormData({ ...formData, signedDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Tháng/Năm hiệu lực (chọn ngày 01)</label>
                <input
                  type="date"
                  value={formData.effectiveMonthYear}
                  onChange={(e) => setFormData({ ...formData, effectiveMonthYear: e.target.value })}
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

      {decisions && decisions.filter(d => !d.isDeleted).length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 border-b-2 border-blue-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Số quyết định</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Loại QĐ</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Ngày QĐ</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Hiệu lực</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {decisions.filter(d => !d.isDeleted).map((dec, idx) => (
                <tr
                  key={dec.id}
                  className={`border-b border-gray-200 transition-colors ${
                    dec.isDeleted ? "bg-gray-100 opacity-60" : idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={dec.isDeleted ? "line-through text-gray-500" : ""}>{dec.decisionNumber || "-"}</span>
                    {dec.isDeleted && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Đã xóa</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    {dec.type === 'CAP_BAC' ? 'Cấp bậc' : dec.type === 'CHUC_VU' ? 'Chức vụ' : 'Chức danh'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">{dec.signedDate || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{dec.effectiveMonthYear || "-"}</td>
                  <td className="px-4 py-3 text-right">
                    {!dec.isDeleted && (
                      <button
                        onClick={() => handleDelete(dec.id)}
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
