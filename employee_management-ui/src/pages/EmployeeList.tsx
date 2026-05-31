import { useEffect, useState, FormEvent } from "react";
import { Search, Plus, User, MoreVertical, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import type { Employee } from "../types";
import toast from "react-hot-toast";

export default function EmployeeList() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [workStatus, setWorkStatus] = useState("");
  const [workGroup, setWorkGroup] = useState("");
  const [exporting, setExporting] = useState(false);

  // Dynamic dropdown lists
  const [workStatusOptions, setWorkStatusOptions] = useState<string[]>([]);
  const [workGroupOptions, setWorkGroupOptions] = useState<string[]>([]);

  // Fetch dropdown options on mount
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const statuses = await axiosClient.get("/employees/work-statuses") as any;
        const groups = await axiosClient.get("/employees/work-groups") as any;
        setWorkStatusOptions(Array.isArray(statuses) ? statuses : []);
        setWorkGroupOptions(Array.isArray(groups) ? groups : []);
      } catch (err) {
        console.error("Failed to fetch dropdown options", err);
      }
    };
    fetchOptions();
  }, []);

  const fetchEmployees = async (searchKw = "", ws = "", wg = "") => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("size", "20");
      if (searchKw) params.append("keyword", searchKw);
      if (ws) params.append("workStatus", ws);
      if (wg) params.append("workGroup", wg);

      const url = `/employees/search?${params.toString()}`;
      const data = (await axiosClient.get(url)) as any;
      
      setEmployees(data.content || []);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees(keyword, workStatus, workGroup);
    }, 400);

    return () => clearTimeout(timer);
  }, [keyword, workStatus, workGroup]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    fetchEmployees(keyword, workStatus, workGroup);
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      let url = "/employees/export-excel";
      if (keyword || workStatus || workGroup) {
        const params = new URLSearchParams();
        if (keyword) params.append("keyword", keyword);
        if (workStatus) params.append("workStatus", workStatus);
        if (workGroup) params.append("workGroup", workGroup);
        url = `/employees/export-excel/search?${params.toString()}`;
      }

      const response = (await axiosClient.get(url, {
        responseType: "blob",
      })) as any;

      // axiosClient interceptor đã trả về response.data (chính là Blob)
      // Không cần .data nữa
      const downloadUrl = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute(
        "download",
        `DanhSachCanBo_${new Date().getTime()}.xlsx`,
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toast.success("Xuất file thành công");
    } catch (error) {
      console.error("Failed to export Excel:", error);
      toast.error("Xuất Excel thất bại");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6 bg-gray-50 p-6 rounded-lg">
      {/* Header & Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Danh sách Cán bộ
          </h2>
          <p className="text-slate-600 mt-1 text-sm">
            Quản lý hồ sơ, lịch sử công tác và đánh giá
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportExcel}
            disabled={exporting}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white rounded-lg font-medium transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Download size={18} className="mr-2" />
            {exporting ? "Đang xuất..." : "Xuất Excel"}
          </button>
          <button
            onClick={() => navigate("/dashboard/employees/new")}
            className="flex items-center px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-sky-500/20"
          >
            <Plus size={18} className="mr-2" />
            Thêm mới
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <form onSubmit={handleSearch} className="relative flex-1 w-full max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên hoặc số CCCD..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full bg-white border border-gray-300 text-slate-900 text-sm rounded-lg pl-10 p-2.5 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all placeholder-gray-400"
          />
        </form>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <select
            value={workStatus}
            onChange={(e) => setWorkStatus(e.target.value)}
            className="bg-white border border-gray-300 text-slate-900 text-sm rounded-lg p-2.5 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          >
            <option value="">Tất cả trạng thái</option>
            {workStatusOptions.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={workGroup}
            onChange={(e) => setWorkGroup(e.target.value)}
            className="bg-white border border-gray-300 text-slate-900 text-sm rounded-lg p-2.5 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          >
            <option value="">Tất cả tổ công tác</option>
            {workGroupOptions.map(group => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex-1 flex flex-col shadow-sm">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-sm text-left text-slate-700">
            <thead className="text-xs text-slate-600 uppercase bg-gray-50 border-b border-gray-200">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">
                  Họ và tên
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  Số hiệu
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  CCCD
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  Ngày sinh
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  Tổ công tác
                </th>
                <th scope="col" className="px-6 py-4 font-semibold">
                  Trạng thái
                </th>
                <th scope="col" className="px-6 py-4 font-semibold text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                      <span className="ml-3">Đang tải dữ liệu...</span>
                    </div>
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-gray-500"
                  >
                    Không tìm thấy dữ liệu.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3 flex-shrink-0">
                          <User size={16} className="text-blue-600" />
                        </div>
                        {emp.fullName}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">
                        {emp.employeeCode || "-"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {emp.identityCardNumber || "-"}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {emp.dateOfBirth || "-"}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {emp.workGroup ? (
                        <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200">
                          {emp.workGroup}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">Chưa phân công</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {emp.workStatus === "Nghỉ việc" || emp.workStatus === "Nghi viec" ? (
                        <span className="bg-red-50 text-red-700 text-xs font-medium px-2.5 py-1 rounded-full border border-red-200">
                          Nghỉ việc
                        </span>
                      ) : emp.workStatus === "Chuyển công tác" || emp.workStatus === "Chuyen cong tac" ? (
                        <span className="bg-orange-50 text-orange-700 text-xs font-medium px-2.5 py-1 rounded-full border border-orange-200">
                          Chuyển công tác
                        </span>
                      ) : emp.workStatus === "Nghỉ theo chế độ" || emp.workStatus === "Nghi theo che do" ? (
                        <span className="bg-purple-50 text-purple-700 text-xs font-medium px-2.5 py-1 rounded-full border border-purple-200">
                          Nghỉ theo chế độ
                        </span>
                      ) : (
                        <span className="bg-emerald-50 text-emerald-700 text-xs font-medium px-2.5 py-1 rounded-full border border-emerald-200">
                          Đang công tác
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          navigate(`/dashboard/employees/${emp.id}`);
                        }}
                        className="text-gray-600 hover:text-slate-900 p-1 rounded hover:bg-gray-200 transition-colors"
                      >
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination placeholder */}
        <div className="border-t border-gray-200 p-4 flex items-center justify-between bg-gray-50 text-sm text-slate-600 font-medium"></div>
      </div>
    </div>
  );
}
