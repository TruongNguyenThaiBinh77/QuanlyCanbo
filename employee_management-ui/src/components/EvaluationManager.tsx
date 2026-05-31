import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { EvaluationHistory } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface EvaluationManagerProps {
  employeeId: string;
  evaluations: EvaluationHistory[];
  onEvaluationsChange: (evaluations: EvaluationHistory[]) => void;
}

const PHAN_LOAI_OPTIONS = [
  "Hoàn thành xuất sắc nhiệm vụ",
  "Hoàn thành tốt nhiệm vụ",
  "Hoàn thành nhiệm vụ",
  "Không hoàn thành nhiệm vụ",
];

export default function EvaluationManager({
  employeeId,
  evaluations,
  onEvaluationsChange,
}: EvaluationManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<EvaluationHistory>>({
    year: new Date().getFullYear(),
    type: "PHAN_LOAI",
    classification: "",
    note: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/evaluation-histories`,
        formData
      )) as any;
      onEvaluationsChange([...evaluations, response]);
      setIsAdding(false);
      setFormData({
        year: new Date().getFullYear(),
        type: "PHAN_LOAI",
        classification: "",
        note: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm đánh giá thất bại.");
      toast.error(err.response?.data?.message || "Thêm đánh giá thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (evalId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(
          `/employees/${employeeId}/evaluation-histories/${evalId}`
        );
        onEvaluationsChange(evaluations.filter((ev) => ev.id !== evalId));
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa đánh giá này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Đánh giá cán bộ</h3>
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
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm đánh giá</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Năm đánh giá</label>
                <input
                  type="number"
                  required
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Mức xếp loại</label>
                <select
                  value={formData.classification}
                  onChange={(e) => setFormData({ ...formData, classification: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="">-- Chọn xếp loại --</option>
                  {PHAN_LOAI_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 block mb-1">Ghi chú</label>
                <input
                  type="text"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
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

      {evaluations && evaluations.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 border-b-2 border-blue-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Năm</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Mức xếp loại</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Ghi chú</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((ev, idx) => (
                <tr
                  key={ev.id}
                  className={`border-b border-gray-200 transition-colors ${
                    ev.isDeleted ? "bg-gray-100 opacity-60" : idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={ev.isDeleted ? "line-through text-gray-500" : ""}>{ev.year || "-"}</span>
                    {ev.isDeleted && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Đã xóa</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">{ev.classification || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{ev.note || "-"}</td>
                  <td className="px-4 py-3 text-right">
                    {!ev.isDeleted && (
                      <button
                        onClick={() => handleDelete(ev.id)}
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
