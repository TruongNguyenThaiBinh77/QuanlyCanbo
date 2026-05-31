import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { TrainingHistory } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface TrainingManagerProps {
  employeeId: string;
  trainings: TrainingHistory[];
  onTrainingsChange: (trainings: TrainingHistory[]) => void;
}

export default function TrainingManager({
  employeeId,
  trainings,
  onTrainingsChange,
}: TrainingManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<TrainingHistory>>({
    courseName: "",
    trainingInstitution: "",
    startDate: "",
    endDate: "",
    studyMode: "",
    certificate: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/training-histories`,
        formData
      )) as any;
      onTrainingsChange([...trainings, response]);
      setIsAdding(false);
      setFormData({
        courseName: "",
        trainingInstitution: "",
        startDate: "",
        endDate: "",
        studyMode: "",
        certificate: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm quá trình đào tạo thất bại.");
      toast.error(err.response?.data?.message || "Thêm quá trình đào tạo thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (trnId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(
          `/employees/${employeeId}/training-histories/${trnId}`
        );
        onTrainingsChange(trainings.filter((trn) => trn.id !== trnId));
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa quá trình đào tạo này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Quá trình đào tạo</h3>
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
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm quá trình đào tạo</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Tên trường/Cơ sở đào tạo</label>
                <input
                  type="text"
                  required
                  value={formData.trainingInstitution}
                  onChange={(e) => setFormData({ ...formData, trainingInstitution: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Khóa học/Chương trình</label>
                <input
                  type="text"
                  required
                  value={formData.courseName}
                  onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Hình thức học</label>
                <input
                  type="text"
                  value={formData.studyMode}
                  onChange={(e) => setFormData({ ...formData, studyMode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Chứng chỉ/Văn bằng</label>
                <input
                  type="text"
                  value={formData.certificate}
                  onChange={(e) => setFormData({ ...formData, certificate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Ngày bắt đầu</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Ngày kết thúc</label>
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

      {trainings && trainings.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 border-b-2 border-blue-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Tên trường</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Khóa học</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Hình thức học</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Chứng chỉ</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Từ ngày</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Đến ngày</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {trainings.map((trn, idx) => (
                <tr
                  key={trn.id}
                  className={`border-b border-gray-200 transition-colors ${
                    trn.isDeleted ? "bg-gray-100 opacity-60" : idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
                  }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{trn.trainingInstitution || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={trn.isDeleted ? "line-through text-gray-500" : ""}>{trn.courseName || "-"}</span>
                    {trn.isDeleted && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Đã xóa</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">{trn.studyMode || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{trn.certificate || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{trn.startDate || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{trn.endDate || "-"}</td>
                  <td className="px-4 py-3 text-right">
                    {!trn.isDeleted && (
                      <button
                        onClick={() => handleDelete(trn.id)}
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
