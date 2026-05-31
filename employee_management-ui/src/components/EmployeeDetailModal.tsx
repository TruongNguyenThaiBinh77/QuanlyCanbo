import { X, FileText } from "lucide-react";
import type { Employee } from "../types";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";

interface EmployeeDetailModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EmployeeDetailModal({
  employee,
  isOpen,
  onClose,
}: EmployeeDetailModalProps) {
  if (!isOpen || !employee) return null;

  const handleExportPdf = async () => {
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
      link.setAttribute("download", `SoYeuLyLich_${employee.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success("Xuất file thành công");
    } catch (error) {
      console.error("Failed to export PDF:", error);
      toast.error("Xuất PDF thất bại");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl border border-gray-200 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-gradient-to-r from-blue-50 to-white">
          <h3 className="text-xl font-bold text-slate-900">Chi tiết Cán bộ</h3>
          <div className="flex gap-3">
            <button
              onClick={handleExportPdf}
              className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors shadow-md"
            >
              <FileText size={18} className="mr-2" />
              Xuất PDF
            </button>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-slate-900 p-1 rounded hover:bg-gray-200 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Thông tin cá nhân */}
          <section>
            <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
              Thông tin cá nhân
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-600 text-sm font-medium">
                  Họ và tên
                </label>
                <p className="text-slate-900 font-semibold mt-1">
                  {employee.fullName}
                </p>
              </div>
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
                  Giới tính
                </label>
                <p className="text-slate-900 mt-1">{employee.gender || "-"}</p>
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
                  Quê quán
                </label>
                <p className="text-slate-900 mt-1">
                  {employee.hometown || "-"}
                </p>
              </div>
              <div>
                <label className="text-gray-600 text-sm font-medium">
                  Địa chỉ hiện tại
                </label>
                <p className="text-slate-900 mt-1">
                  {employee.currentAddress || "-"}
                </p>
              </div>
              <div className="col-span-2">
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-600 text-sm font-medium">
                  Số CCCD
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
              <div className="col-span-2">
                <label className="text-gray-600 text-sm font-medium">
                  Nơi cấp
                </label>
                <p className="text-slate-900 mt-1">
                  {employee.identityCardIssuePlace || "-"}
                </p>
              </div>
            </div>
          </section>

          {/* Thông tin công tác & Đảng */}
          <section>
            <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
              Thông tin công tác & Đảng
            </h4>
            <div className="grid grid-cols-2 gap-4">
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
              <div>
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-600 text-sm font-medium">
                  Trình độ học vấn
                </label>
                <p className="text-slate-900 mt-1">
                  {employee.educationLevel || "-"}
                </p>
              </div>
              <div>
                <label className="text-gray-600 text-sm font-medium">
                  Trình độ chuyên môn
                </label>
                <p className="text-slate-900 mt-1">
                  {employee.professionalQualification || "-"}
                </p>
              </div>
              <div className="col-span-2">
                <label className="text-gray-600 text-sm font-medium">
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
            <div className="grid grid-cols-2 gap-4">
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

          {/* Lịch sử công tác */}
          {employee.workHistories && employee.workHistories.length > 0 && (
            <section>
              <h4 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b-2 border-blue-200">
                Lịch sử công tác
              </h4>
              <div className="space-y-3">
                {employee.workHistories.map((history: any, idx: number) => (
                  <div
                    key={idx}
                    className="bg-gray-50 p-4 rounded-lg border border-gray-200"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-gray-600 text-sm font-medium">
                          Vị trí
                        </label>
                        <p className="text-slate-900 mt-1">
                          {history.position || "-"}
                        </p>
                      </div>
                      <div>
                        <label className="text-gray-600 text-sm font-medium">
                          Phòng ban
                        </label>
                        <p className="text-slate-900 mt-1">
                          {history.department || "-"}
                        </p>
                      </div>
                      <div>
                        <label className="text-gray-600 text-sm font-medium">
                          Ngày bắt đầu
                        </label>
                        <p className="text-slate-900 mt-1">
                          {history.startDate || "-"}
                        </p>
                      </div>
                      <div>
                        <label className="text-gray-600 text-sm font-medium">
                          Ngày kết thúc
                        </label>
                        <p className="text-slate-900 mt-1">
                          {history.endDate || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
