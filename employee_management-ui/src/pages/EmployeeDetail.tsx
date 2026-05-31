import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, FileText, Pencil, Trash2 } from "lucide-react";
import axiosClient from "../api/axiosClient";
import AttachmentManager from "../components/AttachmentManager";
import AchievementManager from "../components/AchievementManager";
import ClassificationManager from "../components/ClassificationManager";
import DisciplineManager from "../components/DisciplineManager";
import FamilyManager from "../components/FamilyManager";
import SalaryManager from "../components/SalaryManager";
import TrainingManager from "../components/TrainingManager";
import WorkHistoryManager from "../components/WorkHistoryManager";
import EvaluationManager from "../components/EvaluationManager";
import DecisionManager from "../components/DecisionManager";
import type { Employee } from "../types";
import toast from "react-hot-toast";
import DeleteEmployeeModal from "../components/DeleteEmployeeModal";

type TabType = "info" | "family" | "history" | "salary_training" | "rewards" | "classification" | "attachments";

export default function EmployeeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("info");

  useEffect(() => {
    const fetchEmployee = async () => {
      setLoading(true);
      try {
        const data = (await axiosClient.get(`/employees/${id}`)) as any;
        setEmployee(data);
      } catch (error) {
        console.error("Failed to fetch employee:", error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchEmployee();
    }
  }, [id]);

  const handleExportPdf = async () => {
    if (!employee) return;
    setExporting(true);
    try {
      const response = (await axiosClient.get(
        `/employees/${employee.id}/export-pdf`,
        {
          responseType: "blob",
        },
      )) as any;

      // axiosClient interceptor đã trả về response.data (chính là Blob)
      const downloadUrl = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = downloadUrl;
      const safeName = employee.fullName?.replace(/\s+/g, "_") || "CanBo";
      const code = employee.employeeCode || "KhongSoHieu";
      link.setAttribute("download", `${safeName}_${code}_SYLL.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success("Xuất file thành công");
    } catch (error) {
      console.error("Failed to export PDF:", error);
      toast.error("Xuất PDF thất bại");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteConfirm = async (reason: string) => {
    if (!employee) return;
    
    setDeleting(true);
    setShowDeleteModal(false);
    try {
      await axiosClient.put(`/employees/${employee.id}/delete?reason=${encodeURIComponent(reason)}`);
      toast.success("Xóa thành công");
      navigate("/dashboard/employees");
    } catch (error) {
      console.error("Failed to delete employee:", error);
      toast.error("Xóa cán bộ thất bại");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-slate-600 mb-4">Không tìm thấy cán bộ</p>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" />
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-slate-900 rounded-lg font-medium transition-colors"
          >
            <ArrowLeft size={18} className="mr-2" />
            Quay lại
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Chi tiết Cán bộ
            </h2>
            <div className="flex items-center gap-3 mt-1">
              <p className="text-slate-600 text-sm font-medium">{employee.fullName}</p>
              {employee.workStatus === "Nghỉ việc" || employee.workStatus === "Nghi viec" ? (
                <span className="bg-red-50 text-red-700 text-xs font-medium px-2 py-0.5 rounded border border-red-200">
                  Nghỉ việc
                </span>
              ) : employee.workStatus === "Chuyển công tác" || employee.workStatus === "Chuyen cong tac" ? (
                <span className="bg-orange-50 text-orange-700 text-xs font-medium px-2 py-0.5 rounded border border-orange-200">
                  Chuyển công tác
                </span>
              ) : employee.workStatus === "Nghỉ theo chế độ" || employee.workStatus === "Nghi theo che do" ? (
                <span className="bg-purple-50 text-purple-700 text-xs font-medium px-2 py-0.5 rounded border border-purple-200">
                  Nghỉ theo chế độ
                </span>
              ) : (
                <span className="bg-emerald-50 text-emerald-700 text-xs font-medium px-2 py-0.5 rounded border border-emerald-200">
                  Đang công tác
                </span>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={handleExportPdf}
          disabled={exporting}
          className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white rounded-lg font-medium transition-colors"
        >
          <FileText size={18} className="mr-2" />
          {exporting ? "Đang xuất..." : "Xuất PDF"}
        </button>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/dashboard/employees/${employee.id}/edit`)}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            <Pencil size={18} className="mr-2" />
            Chỉnh sửa
          </button>
          <button
            onClick={() => setShowDeleteModal(true)}
            disabled={deleting}
            className="flex items-center px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-medium transition-colors"
          >
            <Trash2 size={18} className="mr-2" />
            {deleting ? "Đang xóa..." : "Xóa cán bộ"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab("info")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "info"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Thông tin chung
        </button>
        <button
          onClick={() => setActiveTab("family")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "family"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Gia đình
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "history"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Công tác
        </button>
        <button
          onClick={() => setActiveTab("salary_training")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "salary_training"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Lương & Đào tạo
        </button>
        <button
          onClick={() => setActiveTab("rewards")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "rewards"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Khen thưởng & Kỷ luật
        </button>
        <button
          onClick={() => setActiveTab("classification")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "classification"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Phân loại Cán bộ
        </button>
        <button
          onClick={() => setActiveTab("attachments")}
          className={`whitespace-nowrap px-6 py-3 font-medium transition-colors ${
            activeTab === "attachments"
              ? "text-blue-600 border-b-2 border-blue-600"
              : "text-gray-600 hover:text-slate-900"
          }`}
        >
          Tài liệu đính kèm
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "info" && (
          <div className="space-y-6">
            {/* Section 1: Hình ảnh + Thông tin quan trọng */}
            <section className="flex gap-8">
              {/* Hình ảnh */}
              <div className="flex-shrink-0">
                {employee.image ? (
                  <div className="w-40 h-52 bg-gray-100 rounded-lg overflow-hidden border-2 border-blue-200">
                    <img
                      src={employee.image}
                      alt={employee.fullName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-40 h-52 bg-gray-200 rounded-lg border-2 border-gray-300 flex items-center justify-center text-gray-500 text-sm text-center p-2">
                    Không có ảnh
                  </div>
                )}
              </div>
              {/* Thông tin cơ bản */}
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Họ và tên
                    </label>
                    <p className="text-slate-900 font-bold mt-1 text-lg">
                      {employee.fullName}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Số hiệu
                    </label>
                    <p className="text-slate-900 mt-1">
                      {employee.employeeCode || "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Giới tính
                    </label>
                    <p className="text-slate-900 mt-1">{employee.gender || "-"}</p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Tổ công tác
                    </label>
                    <p className="text-slate-900 font-semibold mt-1">
                      {employee.workGroup || "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Chức vụ
                    </label>
                    <p className="text-slate-900 font-semibold mt-1">
                      {employee.positionName || "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Chức danh
                    </label>
                    <p className="text-slate-900 font-semibold mt-1">
                      {employee.titleName || "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Ngày vào cơ quan
                    </label>
                    <p className="text-slate-900 mt-1">
                      {employee.joinAgencyDate || "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Đảng viên từ năm
                    </label>
                    <p className="text-slate-900 mt-1">
                      {employee.joinPartyDateReserve
                        ? new Date(employee.joinPartyDateReserve).getFullYear()
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-600 text-sm font-medium">
                      Cấp bậc
                    </label>
                    <p className="text-slate-900 font-semibold mt-1">
                      {employee.highestMilitaryRank || "-"}
                    </p>
                  </div>
                  {employee.disciplines && employee.disciplines.some(d => !d.isDeleted) && (
                    <div>
                      <label className="text-gray-600 text-sm font-medium">
                        Kỷ luật
                      </label>
                      <p className="text-red-600 font-semibold mt-1">Có kỷ luật</p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Section 2: Thông tin cá nhân chi tiết */}
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Thông tin cá nhân
              </h4>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Ngày sinh
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.dateOfBirth || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Quốc tịch
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.nationality || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Dân tộc
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.ethnicGroup || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Tôn giáo
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.religion || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Quê quán (ấp/khu phố, xã/phường, tỉnh/thành phố)
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.hometown || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Nơi HKTT
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.residentialRegistration || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Chỗ ở hiện nay
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.currentResidence || "-"}
                  </p>
                </div>
                <div className="col-span-2">
                  <label className="text-gray-600 text-sm font-medium">
                    Địa chỉ hiện tại
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.currentAddress || "-"}
                  </p>
                </div>
                <div className="col-span-3">
                  <label className="text-gray-600 text-sm font-medium">
                    Địa chỉ thường trú
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.permanentAddress || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* Thông tin CCCD/CMND */}
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Thông tin CCCD/CMND
              </h4>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Số căn cước công dân
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.identityCardNumber || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Ngày cấp
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.identityCardIssueDate || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Nơi cấp
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.identityCardIssuePlace || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4: Lịch sử cấp bậc, chức vụ, chức danh */}
            {((employee.ranks?.length ?? 0) ||
              (employee.positions?.length ?? 0) ||
              (employee.titles?.length ?? 0)) > 0 && (
              <section>
                <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                  Lịch sử cấp bậc, chức vụ, chức danh
                </h4>
                <div className="grid grid-cols-1 gap-6">
                  {/* Cấp bậc */}
                  {employee.ranks && employee.ranks.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Cấp bậc</p>
                      <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100 border-b border-gray-200">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Tên cấp bậc</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Th/Năm xếp</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Số quyết định</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Ngày quyết định</th>
                            </tr>
                          </thead>
                          <tbody>
                            {employee.ranks.map((rank, idx) => (
                              <tr key={idx} className="border-b border-gray-200 last:border-0 hover:bg-white transition-colors">
                                <td className="px-4 py-2.5 font-medium text-slate-900">{rank.rankName || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600">{rank.assignmentMonthYear || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600 font-mono text-xs">{rank.decisionNumber || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600">{rank.decisionDate || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Chức vụ */}
                  {employee.positions && employee.positions.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Chức vụ</p>
                      <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100 border-b border-gray-200">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Tên chức vụ</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Th/Năm bổ nhiệm</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Số quyết định</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Ngày quyết định</th>
                            </tr>
                          </thead>
                          <tbody>
                            {employee.positions.map((pos, idx) => (
                              <tr key={idx} className="border-b border-gray-200 last:border-0 hover:bg-white transition-colors">
                                <td className="px-4 py-2.5 font-medium text-slate-900">{pos.positionName || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600">{pos.appointmentMonthYear || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600 font-mono text-xs">{pos.decisionNumber || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600">{pos.decisionDate || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Chức danh */}
                  {employee.titles && employee.titles.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Chức danh</p>
                      <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-100 border-b border-gray-200">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Tên chức danh</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Th/Năm bổ nhiệm</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Số quyết định</th>
                              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600">Ngày quyết định</th>
                            </tr>
                          </thead>
                          <tbody>
                            {employee.titles.map((title, idx) => (
                              <tr key={idx} className="border-b border-gray-200 last:border-0 hover:bg-white transition-colors">
                                <td className="px-4 py-2.5 font-medium text-slate-900">{title.titleName || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600">{title.appointmentMonthYear || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600 font-mono text-xs">{title.decisionNumber || "-"}</td>
                                <td className="px-4 py-2.5 text-slate-600">{title.decisionDate || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Section 5: Thông tin công tác & Đảng */}
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200 flex items-center gap-2">
                Thông tin công tác & Đảng
                <img
                  src="/assets/logo-dang.png"
                  alt="Đảng"
                  className="w-5 h-5 object-contain rounded"
                  title="Thông tin Đảng"
                />
              </h4>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Ngày vào ngành
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.joinDepartmentDate || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Ngày vào cơ quan
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.joinAgencyDate || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Ngày vào Đảng (dự bị)
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.joinPartyDateReserve || "-"}
                  </p>
                </div>
                <div className="col-span-3">
                  <label className="text-gray-600 text-sm font-medium">
                    Ngày vào Đảng (chính thức)
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.joinPartyDateOfficial || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* Trình độ */}
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Trình độ
              </h4>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Trình độ phổ thông
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.educationLevel || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Chuyên môn nghiệp vụ
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.professionalQualification || "-"}
                  </p>
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-gray-600 text-sm font-medium">
                    <img
                      src="/assets/bua-liem.png"
                      alt="Lý luận chính trị"
                      className="w-4 h-4 object-contain"
                    />
                    Lý luận chính trị
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.politicalTheory || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* Thông tin liên lạc & Lương */}
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Thông tin liên lạc & Lương
              </h4>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Số điện thoại
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.phoneNumber || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Email
                  </label>
                  <p className="text-slate-900 mt-1">{employee.email || "-"}</p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Lương hiện tại
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.currentSalary
                      ? employee.currentSalary.toLocaleString("vi-VN")
                      : "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* Thông tin ngân hàng */}
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Thông tin ngân hàng
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Số tài khoản
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.bankAccountNumber || "-"}
                  </p>
                </div>
                <div>
                  <label className="text-gray-600 text-sm font-medium">
                    Tên ngân hàng
                  </label>
                  <p className="text-slate-900 mt-1">
                    {employee.bankName || "-"}
                  </p>
                </div>
              </div>
            </section>

            {/* Kỷ luật (hiển thị loại mới nhất nếu có) */}
            {employee.disciplines && employee.disciplines.some(d => !d.isDeleted) && (
              <section>
                <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                  Kỷ luật
                </h4>
                <div className="space-y-2">
                  {employee.disciplines.filter(d => !d.isDeleted).map(d => (
                     <p key={d.id} className="text-red-600 whitespace-pre-wrap">
                       - {d.disciplineType}: {d.disciplineTitle} ({d.disciplineYear})
                     </p>
                  ))}
                </div>
              </section>
            )}


          </div>
        )}

        {activeTab === "family" && (
          <div className="space-y-4">
            <FamilyManager
              employeeId={id!}
              relationships={employee.familyRelationships || []}
              onRelationshipsChange={(familyRelationships) =>
                setEmployee({ ...employee, familyRelationships })
              }
            />
            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-6">
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Sức khỏe, Đặc điểm lịch sử & Gia đình
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div><label className="text-gray-600 text-sm font-medium">Tình trạng sức khỏe</label><p className="text-slate-900 mt-1">{employee.healthStatus || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chiều cao (cm)</label><p className="text-slate-900 mt-1">{employee.height || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Cân nặng (kg)</label><p className="text-slate-900 mt-1">{employee.weight || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Nhóm máu</label><p className="text-slate-900 mt-1">{employee.bloodGroup || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Số thẻ BHYT</label><p className="text-slate-900 mt-1">{employee.healthInsuranceNumber || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Thương binh (Loại)</label><p className="text-slate-900 mt-1">{employee.woundedSoldierType || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Gia đình liệt sỹ</label><p className="text-slate-900 mt-1">{employee.martyrFamily || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Học hàm</label><p className="text-slate-900 mt-1">{employee.academicRank || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Học vị cao nhất</label><p className="text-slate-900 mt-1">{employee.highestDegree || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chuyên ngành</label><p className="text-slate-900 mt-1">{employee.major || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngoại ngữ</label><p className="text-slate-900 mt-1">{employee.foreignLanguage || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Tin học</label><p className="text-slate-900 mt-1">{employee.itSkill || "-"}</p></div>

                <div className="col-span-2 md:col-span-3">
                  <label className="text-gray-600 text-sm font-medium">Bị bắt/bị tù</label>
                  <p className="text-slate-900 mt-1 whitespace-pre-wrap">{employee.historicalArrested || "-"}</p>
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className="text-gray-600 text-sm font-medium">Làm việc trong chế độ cũ</label>
                  <p className="text-slate-900 mt-1 whitespace-pre-wrap">{employee.historicalOldRegime || "-"}</p>
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className="text-gray-600 text-sm font-medium">Đã đi nước ngoài</label>
                  <p className="text-slate-900 mt-1 whitespace-pre-wrap">{employee.foreignTravel || "-"}</p>
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className="text-gray-600 text-sm font-medium">Quan hệ tổ chức nước ngoài</label>
                  <p className="text-slate-900 mt-1 whitespace-pre-wrap">{employee.foreignOrganization || "-"}</p>
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className="text-gray-600 text-sm font-medium">Thân nhân ở nước ngoài</label>
                  <p className="text-slate-900 mt-1 whitespace-pre-wrap">{employee.foreignRelatives || "-"}</p>
                </div>
                
                <h5 className="col-span-2 md:col-span-3 font-semibold mt-2">Hoàn cảnh kinh tế gia đình</h5>
                <div><label className="text-gray-600 text-sm font-medium">Nguồn thu nhập chính</label><p className="text-slate-900 mt-1">{employee.familyMainIncome || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Các nguồn khác</label><p className="text-slate-900 mt-1">{employee.otherIncomeSources || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Nhà ở tự xây</label><p className="text-slate-900 mt-1">{employee.selfBuiltHouse || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Đất ở được cho/tặng</label><p className="text-slate-900 mt-1">{employee.grantedLand || "-"}</p></div>
                <div className="col-span-2 md:col-span-1"><label className="text-gray-600 text-sm font-medium">Đất sản xuất, kinh doanh</label><p className="text-slate-900 mt-1">{employee.businessLand || "-"}</p></div>
              </div>
            </section>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-8">
            <WorkHistoryManager
              employeeId={id!}
              workHistories={employee.workHistories || []}
              onWorkHistoriesChange={(workHistories) =>
                setEmployee({ ...employee, workHistories })
              }
            />
            <DecisionManager
              employeeId={id!}
              decisions={employee.decisionHistories || []}
              onDecisionsChange={(decisionHistories) =>
                setEmployee({ ...employee, decisionHistories })
              }
            />

            <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mt-6">
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Chi tiết công tác & Đảng (Mẫu PC01)
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div><label className="text-gray-600 text-sm font-medium">Các tên gọi khác</label><p className="text-slate-900 mt-1">{employee.otherNames || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Nơi sinh (xã/phường, tỉnh/thành phố)</label><p className="text-slate-900 mt-1">{employee.placeOfBirth || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Thành phần GĐ xuất thân</label><p className="text-slate-900 mt-1">{employee.familyBackground || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Nghề nghiệp trước tuyển dụng</label><p className="text-slate-900 mt-1">{employee.preRecruitmentOccupation || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngày tuyển dụng</label><p className="text-slate-900 mt-1">{employee.recruitmentDate || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Cơ quan tuyển dụng</label><p className="text-slate-900 mt-1">{employee.recruitmentAgency || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Nơi tuyển dụng</label><p className="text-slate-900 mt-1">{employee.recruitmentLocation || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngày tham gia CM</label><p className="text-slate-900 mt-1">{employee.revolutionJoinDate || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Số thẻ đảng</label><p className="text-slate-900 mt-1">{employee.partyCardNumber || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngày tham gia tổ chức CT-XH</label><p className="text-slate-900 mt-1">{employee.politicalOrganizationJoinDate || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngày nhập ngũ</label><p className="text-slate-900 mt-1">{employee.militaryEnlistmentDate || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngày xuất ngũ</label><p className="text-slate-900 mt-1">{employee.militaryDischargeDate || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Quân hàm/Chức vụ cao nhất</label><p className="text-slate-900 mt-1">{employee.highestMilitaryRank || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Cấp ủy hiện tại</label><p className="text-slate-900 mt-1">{employee.currentPartyCommittee || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Cấp ủy kiêm nhiệm</label><p className="text-slate-900 mt-1">{employee.concurrentPartyCommittee || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chức vụ Đảng</label><p className="text-slate-900 mt-1">{employee.partyPosition || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chức vụ đoàn thể</label><p className="text-slate-900 mt-1">{employee.unionPosition || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chức vụ chính quyền</label><p className="text-slate-900 mt-1">{employee.governmentPosition || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chức vụ kiêm nhiệm</label><p className="text-slate-900 mt-1">{employee.concurrentPosition || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Phụ cấp chức vụ</label><p className="text-slate-900 mt-1">{employee.positionAllowance || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Chức danh hiện tại</label><p className="text-slate-900 mt-1">{employee.currentTitle || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngạch chức danh</label><p className="text-slate-900 mt-1">{employee.titleCategory || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Tháng/Năm bổ nhiệm chức danh</label><p className="text-slate-900 mt-1">{employee.titleAppointmentDate || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Số quyết định chức danh</label><p className="text-slate-900 mt-1">{employee.titleDecisionNumber || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Công tác chính đang làm</label><p className="text-slate-900 mt-1">{employee.mainCurrentJob || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Ngạch công chức</label><p className="text-slate-900 mt-1">{employee.civilServantCategory || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Mã số ngạch công chức</label><p className="text-slate-900 mt-1">{employee.civilServantCategoryCode || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Sở trường công tác</label><p className="text-slate-900 mt-1">{employee.forte || "-"}</p></div>
                <div><label className="text-gray-600 text-sm font-medium">Công việc làm lâu nhất</label><p className="text-slate-900 mt-1">{employee.longestJob || "-"}</p></div>
              </div>
            </section>
          </div>
        )}

        {activeTab === "salary_training" && (
          <div className="space-y-8">
            <SalaryManager
              employeeId={id!}
              salaries={employee.salaryHistories || []}
              onSalariesChange={(salaryHistories) =>
                setEmployee({ ...employee, salaryHistories })
              }
            />
            <TrainingManager
              employeeId={id!}
              trainings={employee.trainingHistories || []}
              onTrainingsChange={(trainingHistories) =>
                setEmployee({ ...employee, trainingHistories })
              }
            />
          </div>
        )}

        {activeTab === "rewards" && (
          <div className="space-y-8">
            <AchievementManager
              employeeId={id!}
              achievements={employee.achievements || []}
              onAchievementsChange={(achievements) =>
                setEmployee({ ...employee, achievements })
              }
            />
            <DisciplineManager
              employeeId={id!}
              disciplines={employee.disciplines || []}
              onDisciplinesChange={(disciplines) =>
                setEmployee({ ...employee, disciplines })
              }
            />
          </div>
        )}

        {activeTab === "classification" && (
          <div className="space-y-12">
            <ClassificationManager
              employeeId={id!}
              achievements={employee.achievements || []}
              onAchievementsChange={(achievements) =>
                setEmployee({ ...employee, achievements })
              }
            />
            <div className="border-t border-gray-200 pt-8">
              <EvaluationManager
                employeeId={id!}
                evaluations={employee.evaluationHistories || []}
                onEvaluationsChange={(evaluationHistories) =>
                  setEmployee({ ...employee, evaluationHistories })
                }
              />
            </div>
          </div>
        )}

        {activeTab === "attachments" && (
          <AttachmentManager
            employeeId={id!}
            attachments={employee.attachments || []}
            onAttachmentsChange={(attachments) =>
              setEmployee({ ...employee, attachments })
            }
          />
        )}
      </div>
      {showDeleteModal && (
        <DeleteEmployeeModal
          employeeName={employee.fullName}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
}
