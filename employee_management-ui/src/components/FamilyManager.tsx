import { useState } from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import axiosClient from "../api/axiosClient";
import type { FamilyRelationship } from "../types";
import toast from "react-hot-toast";
import { showConfirmDelete } from "../utils/confirmDelete";

interface FamilyManagerProps {
  employeeId: string;
  relationships: FamilyRelationship[];
  onRelationshipsChange: (relationships: FamilyRelationship[]) => void;
}

export default function FamilyManager({
  employeeId,
  relationships,
  onRelationshipsChange,
}: FamilyManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<FamilyRelationship>>({
    relationType: "",
    relationshipGroup: "Bản thân",
    fullName: "",
    birthYear: new Date().getFullYear(),
    occupation: "",
    residence: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = (await axiosClient.post(
        `/employees/${employeeId}/family-relationships`,
        formData
      )) as any;
      onRelationshipsChange([...relationships, response]);
      setIsAdding(false);
      setFormData({
        relationType: "",
        relationshipGroup: "Bản thân",
        fullName: "",
        birthYear: new Date().getFullYear(),
        occupation: "",
        residence: "",
      });
      toast.success("Thêm mới thành công");
    } catch (err: any) {
      setError(err.response?.data?.message || "Thêm quan hệ gia đình thất bại.");
      toast.error(err.response?.data?.message || "Thêm quan hệ gia đình thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (relId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(
          `/employees/${employeeId}/family-relationships/${relId}`
        );
        onRelationshipsChange(relationships.filter((rel) => rel.id !== relId));
        toast.success("Xóa thành công");
      } catch (err) {
        toast.error("Xóa thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa dữ liệu quan hệ gia đình này?");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-slate-900">Quan hệ gia đình</h3>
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
          <h4 className="text-md font-semibold mb-4 text-slate-900">Thêm quan hệ mới</h4>
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
          <form onSubmit={handleAdd} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Mối quan hệ</label>
                <input
                  type="text"
                  required
                  value={formData.relationType}
                  onChange={(e) => setFormData({ ...formData, relationType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Nhóm quan hệ</label>
                <select
                  value={formData.relationshipGroup || "Bản thân"}
                  onChange={(e) => setFormData({ ...formData, relationshipGroup: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="Bản thân">Bản thân (bố, mẹ, anh, em, con)</option>
                  <option value="Bên vợ/chồng">Bên vợ/chồng (bố, mẹ, anh, em)</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Họ tên</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Năm sinh</label>
                <input
                  type="number"
                  required
                  value={formData.birthYear}
                  onChange={(e) => setFormData({ ...formData, birthYear: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Nghề nghiệp, chức vụ...</label>
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 block mb-1">Quê quán, đơn vị công tác, nơi ở...</label>
                <input
                  type="text"
                  value={formData.residence}
                  onChange={(e) => setFormData({ ...formData, residence: e.target.value })}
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

      {relationships && relationships.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-blue-100 border-b-2 border-blue-300">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">STT</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Quan hệ</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Nhóm</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Họ tên</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Năm sinh</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-900">Quê quán, nghề nghiệp, chức danh, chức vụ, đơn vị công tác, học tập, nơi ở..</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-slate-900">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {relationships.map((rel, idx) => (
                <tr
                  key={rel.id}
                  className={`border-b border-gray-200 transition-colors ${rel.isDeleted ? "bg-gray-100 opacity-60" : idx % 2 === 0 ? "bg-white hover:bg-blue-50" : "bg-gray-50 hover:bg-blue-50"
                    }`}
                >
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">{idx + 1}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className={rel.isDeleted ? "line-through text-gray-500" : ""}>{rel.relationType || "-"}</span>
                    {rel.isDeleted && <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">Đã xóa</span>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                      {rel.relationshipGroup || "Bản thân"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900">{rel.fullName || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">{rel.birthYear || "-"}</td>
                  <td className="px-4 py-3 text-sm text-slate-900">
                    {[rel.occupation, rel.residence].filter(Boolean).join(', ') || "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {!rel.isDeleted && (
                      <button
                        onClick={() => handleDelete(rel.id)}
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
