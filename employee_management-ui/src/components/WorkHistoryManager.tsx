import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { WorkHistory } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface WorkHistoryManagerProps {
  employeeId: string;
  workHistories: WorkHistory[];
  onWorkHistoriesChange: (workHistories: WorkHistory[]) => void;
}

export default function WorkHistoryManager({
  employeeId,
  workHistories,
  onWorkHistoriesChange,
}: WorkHistoryManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<WorkHistory>>({
    startDate: "",
    endDate: "",
    position: "",
    title: "",
    department: "",
    jobDescription: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/work-histories`,
        formData
      )) as any;
      onWorkHistoriesChange([...workHistories, response]);
      setIsAdding(false);
      setFormData({
        startDate: "",
        endDate: "",
        position: "",
        title: "",
        department: "",
        jobDescription: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm quá trình công tác thất bại.");
      toast.error(err.response?.data?.message || "Thêm quá trình công tác thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (whId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(
          `/employees/${employeeId}/work-histories/${whId}`
        );
        onWorkHistoriesChange(workHistories.filter((wh) => wh.id !== whId));
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa quá trình công tác này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Quá trình công tác</h3>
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
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm quá trình công tác</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Chức vụ</label>
                <input
                  type="text"
                  required
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Chức danh</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Phòng ban/Đơn vị</label>
                <input
                  type="text"
                  required
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Mô tả công việc</label>
                <input
                  type="text"
                  value={formData.jobDescription}
                  onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Từ ngày</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Đến ngày</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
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

      {workHistories && workHistories.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 border-b-2 border-blue-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Từ ngày</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Đến ngày</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Chức danh</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Chức vụ</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Phòng ban</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {workHistories.map((wh, idx) => (
                <tr
                  key={wh.id}
                  className={`border-b border-gray-200 transition-colors ${
                    wh.isDeleted ? "bg-gray-100 opacity-60" : idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={wh.isDeleted ? "line-through text-gray-500" : ""}>{wh.startDate || "-"}</span>
                    {wh.isDeleted && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Đã xóa</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">{wh.endDate || "nay"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{wh.title || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{wh.position || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{wh.department || "-"}</td>
                  <td className="px-4 py-3 text-right">
                    {!wh.isDeleted && (
                      <button
                        onClick={() => handleDelete(wh.id)}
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
