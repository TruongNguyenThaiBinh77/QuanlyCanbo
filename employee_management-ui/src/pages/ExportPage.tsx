import { useState, useCallback, useEffect } from "react";
import {
  FileSpreadsheet,
  FileText,
  Download,
  Search,
  CheckCircle,
  AlertCircle,
  X,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import toast from "react-hot-toast";

type ExportStatus = "idle" | "loading" | "success" | "error";

interface ExportItem {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  borderColor: string;
  action: () => Promise<void>;
  actionLabel: string;
}

// ── PDF Preview Modal ────────────────────────────────────────────────────────
interface PdfPreviewModalProps {
  pdfBlobs: { name: string; blob: Blob }[];
  currentIndex: number;
  onClose: () => void;
  onDownloadCurrent: () => void;
  onDownloadAll: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function PdfPreviewModal({
  pdfBlobs,
  currentIndex,
  onClose,
  onDownloadCurrent,
  onDownloadAll,
  onPrev,
  onNext,
}: PdfPreviewModalProps) {
  const current = pdfBlobs[currentIndex];
  const objectUrl = URL.createObjectURL(current.blob);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative bg-white rounded-2xl shadow-2xl flex flex-col"
           style={{ width: "90vw", height: "90vh", maxWidth: "1100px" }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <FileText size={20} className="text-red-600" />
            <div>
              <p className="font-semibold text-slate-800 text-sm">{current.name}</p>
              {pdfBlobs.length > 1 && (
                <p className="text-xs text-slate-400">
                  {currentIndex + 1} / {pdfBlobs.length} hồ sơ
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {pdfBlobs.length > 1 && (
              <>
                <button
                  onClick={onPrev}
                  disabled={currentIndex === 0}
                  className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
                  title="Hồ sơ trước"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={onNext}
                  disabled={currentIndex === pdfBlobs.length - 1}
                  className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
                  title="Hồ sơ tiếp"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
            <button
              onClick={onDownloadCurrent}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-lg text-xs font-semibold transition-colors"
              title="Tải hồ sơ này"
            >
              <Download size={14} /> Tải hồ sơ này
            </button>
            {pdfBlobs.length > 1 && (
              <button
                onClick={onDownloadAll}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition-colors"
                title="Tải tất cả"
              >
                <Download size={14} /> Tải tất cả ({pdfBlobs.length})
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors ml-1"
              title="Đóng"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 overflow-hidden rounded-b-2xl">
          <iframe
            key={objectUrl}
            src={objectUrl + "#toolbar=1&navpanes=0"}
            className="w-full h-full border-0"
            title="PDF Preview"
          />
        </div>
      </div>
    </div>
  );
}
// ── Excel Column Select Modal ──────────────────────────────────────────────────
const EXCEL_COLUMNS = [
  "STT", "Họ và tên", "CCCD", "Ngày sinh", "Quê quán", 
  "Địa chỉ hiện tại", "Địa chỉ thường trú", 
  "Nơi cấp CCCD", "Ngày cấp CCCD", 
  "Ngày vào cơ quan", "Ngày vào Đảng (dự bị)", "Ngày vào Đảng (chính thức)",
  "Trình độ học vấn", "Trình độ chuyên môn", "Lý luận chính trị",
  "Điện thoại", "Email", "Giới tính", "Quốc tịch", 
  "Dân tộc", "Tôn giáo", "Lương hiện tại", 
  "Số tài khoản ngân hàng", "Tên ngân hàng"
];

interface ExcelColumnSelectModalProps {
  onClose: () => void;
  onConfirm: (selectedColumns: number[]) => void;
}

function ExcelColumnSelectModal({ onClose, onConfirm }: ExcelColumnSelectModalProps) {
  const [selected, setSelected] = useState<number[]>(EXCEL_COLUMNS.map((_, i) => i));

  const toggleSelect = (index: number) => {
    setSelected(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };

  const toggleAll = () => {
    if (selected.length === EXCEL_COLUMNS.length) {
      setSelected([]);
    } else {
      setSelected(EXCEL_COLUMNS.map((_, i) => i));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative bg-white rounded-2xl shadow-2xl flex flex-col w-[600px] max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <FileSpreadsheet size={22} className="text-emerald-600" />
            <h3 className="font-bold text-slate-800 text-lg">Chọn cột xuất Excel</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-600">Đã chọn: <strong className="text-emerald-600">{selected.length}/{EXCEL_COLUMNS.length}</strong> cột</span>
            <button onClick={toggleAll} className="text-sm font-medium text-blue-600 hover:text-blue-800">
              {selected.length === EXCEL_COLUMNS.length ? "Bỏ chọn tất cả" : "Chọn tất cả"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {EXCEL_COLUMNS.map((col, index) => (
              <label key={index} className="flex items-center gap-3 p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="checkbox" 
                  checked={selected.includes(index)} 
                  onChange={() => toggleSelect(index)}
                  className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                />
                <span className="text-sm text-slate-700">{col}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50 rounded-b-2xl">
          <button onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 text-slate-700 rounded-lg text-sm font-semibold hover:bg-gray-50">
            Hủy
          </button>
          <button 
            onClick={() => onConfirm(selected)} 
            disabled={selected.length === 0}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Download size={16} /> Bắt đầu xuất
          </button>
        </div>
      </div>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────────
export default function ExportPage() {
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, ExportStatus>>({});

  // Search state
  const [keyword, setKeyword] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [workStatus, setWorkStatus] = useState("");
  const [workGroup, setWorkGroup] = useState("");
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

  // PDF Preview state
  const [pdfPreviewBlobs, setPdfPreviewBlobs] = useState<{ name: string; blob: Blob }[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);

  // Column Select State
  const [showColumnSelect, setShowColumnSelect] = useState(false);
  const [pendingExportType, setPendingExportType] = useState<"all" | "batch" | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (keyword.trim() || workStatus || workGroup) {
        handleSearch();
      } else {
        setSearchResults([]);
        setHasSearched(false);
        setSelectedIds([]);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [keyword, workStatus, workGroup]);

  const setStatus = (id: string, status: ExportStatus) =>
    setStatusMap((prev) => ({ ...prev, [id]: status }));

  const handleDownloadBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const exportAll = async (id: string, type: "excel" | "pdf", columns?: number[]) => {
    setExportingId(id);
    setStatus(id, "loading");
    try {
      const url = type === "excel" ? "/employees/export-excel" : "/employees/export-pdf";
      const ext = type === "excel" ? "xlsx" : "pdf";
      
      const config = type === "excel" && columns ? { params: { columns: columns.join(",") }, responseType: "blob" as const } : { responseType: "blob" as const };
      const response = (await axiosClient.get(url, config)) as any;
      handleDownloadBlob(new Blob([response]), `DanhSachCanBo_${Date.now()}.${ext}`);
      setStatus(id, "success");
      toast.success("Xuất file thành công");
      setTimeout(() => setStatus(id, "idle"), 3000);
    } catch {
      setStatus(id, "error");
      setTimeout(() => setStatus(id, "idle"), 3000);
    } finally {
      setExportingId(null);
    }
  };

  const handleSearch = async () => {
    if (!keyword.trim() && !workStatus && !workGroup) return;
    setHasSearched(true);
    try {
      const params = new URLSearchParams();
      if (keyword) params.append("keyword", keyword);
      if (workStatus) params.append("workStatus", workStatus);
      if (workGroup) params.append("workGroup", workGroup);
      params.append("size", "50");

      const response = (await axiosClient.get(`/employees/search?${params.toString()}`)) as any;
      const data = response.content || [];
      setSearchResults(data);
      setSelectedIds(data.map((e: any) => e.id));
    } catch {
      toast.error("Lỗi khi tìm kiếm");
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === searchResults.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(searchResults.map((e) => e.id));
    }
  };

  const exportBatchExcel = async (columns?: number[]) => {
    if (selectedIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất một cán bộ để xuất.");
      return;
    }
    const id = "batch-excel";
    setExportingId(id);
    setStatus(id, "loading");
    try {
      const url = columns ? `/employees/export-excel/batch?columns=${columns.join(",")}` : "/employees/export-excel/batch";
      const response = (await axiosClient.post(
        url,
        selectedIds,
        { responseType: "blob" }
      )) as any;
      handleDownloadBlob(new Blob([response]), `CanBoDuocChon_${Date.now()}.xlsx`);
      setStatus(id, "success");
      toast.success("Xuất file thành công");
      setTimeout(() => setStatus(id, "idle"), 3000);
    } catch {
      setStatus(id, "error");
      setTimeout(() => setStatus(id, "idle"), 3000);
    } finally {
      setExportingId(null);
    }
  };

  // Fetch individual profile PDFs for preview
  const handlePreviewPdf = useCallback(async () => {
    if (selectedIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất một cán bộ để xem trước PDF.");
      return;
    }
    setIsLoadingPdf(true);
    try {
      const blobs: { name: string; blob: Blob }[] = [];
      for (const empId of selectedIds) {
        const emp = searchResults.find((e) => e.id === empId);
        const response = (await axiosClient.get(
          `/employees/${empId}/export-pdf`,
          { responseType: "blob" }
        )) as any;
        blobs.push({
          name: emp?.fullName ? `Hồ sơ – ${emp.fullName}` : `Hồ sơ – ${empId.slice(0, 8)}`,
          blob: new Blob([response], { type: "application/pdf" }),
        });
      }
      setPdfPreviewBlobs(blobs);
      setPreviewIndex(0);
      setShowPreview(true);
    } catch {
      toast.error("Không thể tải PDF. Vui lòng kiểm tra lại backend.");
    } finally {
      setIsLoadingPdf(false);
    }
  }, [selectedIds, searchResults]);

  const handleDownloadCurrentPreview = () => {
    const current = pdfPreviewBlobs[previewIndex];
    handleDownloadBlob(current.blob, `${current.name.replace(/\s/g, "_")}.pdf`);
  };

  const handleDownloadAllPreviews = () => {
    pdfPreviewBlobs.forEach((p) => {
      handleDownloadBlob(p.blob, `${p.name.replace(/\s/g, "_")}.pdf`);
    });
  };

  const items: ExportItem[] = [
    {
      id: "excel-all",
      label: "Xuất Excel – Toàn bộ Cán bộ",
      description:
        "Xuất danh sách toàn bộ cán bộ ra file Excel (.xlsx). Bao gồm thông tin cá nhân, công tác, trình độ, lương.",
      icon: FileSpreadsheet,
      color: "text-emerald-700",
      bgColor: "bg-emerald-50",
      borderColor: "border-emerald-200",
      actionLabel: "Xuất Excel",
      action: async () => { setPendingExportType("all"); setShowColumnSelect(true); },
    },
    {
      id: "pdf-all",
      label: "Xuất PDF – Toàn bộ Cán bộ",
      description:
        "Xuất danh sách toàn bộ cán bộ ra file PDF dạng bảng. Phù hợp để in ấn hoặc gửi báo cáo.",
      icon: FileText,
      color: "text-red-700",
      bgColor: "bg-red-50",
      borderColor: "border-red-200",
      actionLabel: "Xuất PDF",
      action: () => exportAll("pdf-all", "pdf"),
    },
  ];

  const renderStatus = (id: string) => {
    const s = statusMap[id];
    if (s === "success")
      return (
        <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
          <CheckCircle size={16} /> Tải thành công!
        </span>
      );
    if (s === "error")
      return (
        <span className="flex items-center gap-1 text-red-600 text-sm font-medium">
          <AlertCircle size={16} /> Xuất thất bại
        </span>
      );
    return null;
  };

  return (
    <>
      {/* PDF Preview Modal */}
      {showPreview && pdfPreviewBlobs.length > 0 && (
        <PdfPreviewModal
          pdfBlobs={pdfPreviewBlobs}
          currentIndex={previewIndex}
          onClose={() => setShowPreview(false)}
          onDownloadCurrent={handleDownloadCurrentPreview}
          onDownloadAll={handleDownloadAllPreviews}
          onPrev={() => setPreviewIndex((i) => Math.max(0, i - 1))}
          onNext={() => setPreviewIndex((i) => Math.min(pdfPreviewBlobs.length - 1, i + 1))}
        />
      )}

      {/* Column Select Modal */}
      {showColumnSelect && (
        <ExcelColumnSelectModal
          onClose={() => {
            setShowColumnSelect(false);
            setPendingExportType(null);
          }}
          onConfirm={(cols) => {
            setShowColumnSelect(false);
            if (pendingExportType === "all") {
              exportAll("excel-all", "excel", cols);
            } else if (pendingExportType === "batch") {
              exportBatchExcel(cols);
            }
            setPendingExportType(null);
          }}
        />
      )}

      <div className="space-y-8 pb-10">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Xuất File</h2>
          <p className="text-slate-500 mt-1 text-sm">
            Thao tác nhanh: Xuất danh sách cán bộ ra các định dạng tệp khác nhau
          </p>
        </div>

        {/* Export cards (Toàn bộ) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
          {items.map((item) => {
            const Icon = item.icon;
            const isLoading = exportingId === item.id;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border ${item.borderColor} shadow-sm p-6 flex flex-col gap-4 hover:shadow-md transition-shadow`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl ${item.bgColor} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon size={22} className={item.color} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-base leading-tight">
                      {item.label}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
                  {renderStatus(item.id) || <span />}
                  <button
                    onClick={item.action}
                    disabled={isLoading || exportingId !== null}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all
                      ${
                        isLoading
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : `${item.bgColor} ${item.color} hover:opacity-80 border ${item.borderColor}`
                      }`}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                        Đang xuất...
                      </>
                    ) : (
                      <>
                        <Download size={16} />
                        {item.actionLabel}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search & Select Section */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 max-w-4xl">
          <h3 className="text-lg font-semibold text-slate-900 mb-1">
            Xuất hồ sơ theo kết quả tìm kiếm
          </h3>
          <p className="text-sm text-slate-500 mb-4">
            Tìm kiếm, chọn cán bộ rồi <strong>Xem trước PDF</strong> trước khi tải xuống. Xuất PDF là hồ sơ chi tiết từng cán bộ.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Nhập tên hoặc số CCCD..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <select
                value={workStatus}
                onChange={(e) => setWorkStatus(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">-- Trạng thái --</option>
                {workStatusOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={workGroup}
                onChange={(e) => setWorkGroup(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="">-- Tổ công tác --</option>
                {workGroupOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {hasSearched && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto max-h-[320px] overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-600 uppercase bg-gray-50 sticky top-0 z-10 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 w-12 text-center">
                        <input
                          type="checkbox"
                          checked={
                            searchResults.length > 0 &&
                            selectedIds.length === searchResults.length
                          }
                          onChange={toggleSelectAll}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                        />
                      </th>
                      <th className="px-4 py-3">Họ và tên</th>
                      <th className="px-4 py-3">Số hiệu</th>
                      <th className="px-4 py-3">Số CCCD</th>
                      <th className="px-4 py-3">Chức vụ</th>
                      <th className="px-4 py-3">Tổ công tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                          Không tìm thấy cán bộ nào khớp với từ khóa.
                        </td>
                      </tr>
                    ) : (
                      searchResults.map((emp) => (
                        <tr
                          key={emp.id}
                          className={`border-b hover:bg-blue-50/50 cursor-pointer transition-colors ${
                            selectedIds.includes(emp.id) ? "bg-blue-50" : "bg-white"
                          }`}
                          onClick={() => toggleSelect(emp.id)}
                        >
                          <td
                            className="px-4 py-3 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(emp.id)}
                              onChange={() => toggleSelect(emp.id)}
                              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {emp.fullName}
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                              {emp.employeeCode || "-"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {emp.identityCardNumber || "-"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {emp.positionName || "-"}
                          </td>
                          <td className="px-4 py-3">
                            {emp.workGroup ? (
                              <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-0.5 rounded-full border border-blue-200">
                                {emp.workGroup}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-xs">Chưa phân công</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {searchResults.length > 0 && (
                <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between flex-wrap gap-3">
                  <span className="text-sm font-medium text-slate-700">
                    Đã chọn:{" "}
                    <span className="text-blue-600 font-bold">{selectedIds.length}</span>{" "}
                    / {searchResults.length} cán bộ
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Status indicator */}
                    <div className="mr-2">
                      {renderStatus("batch-excel") || renderStatus("batch-pdf")}
                    </div>

                    {/* Xuất Excel */}
                    <button
                      onClick={() => { setPendingExportType("batch"); setShowColumnSelect(true); }}
                      disabled={selectedIds.length === 0 || exportingId !== null}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                        selectedIds.length === 0 || exportingId !== null
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                      }`}
                    >
                      {exportingId === "batch-excel" ? (
                        <div className="animate-spin h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full" />
                      ) : (
                        <FileSpreadsheet size={15} />
                      )}
                      Xuất Excel
                    </button>

                    {/* Xem trước PDF */}
                    <button
                      onClick={handlePreviewPdf}
                      disabled={selectedIds.length === 0 || isLoadingPdf || exportingId !== null}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all ${
                        selectedIds.length === 0 || isLoadingPdf || exportingId !== null
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                      }`}
                      title="Xem trước hồ sơ PDF từng cán bộ trước khi tải"
                    >
                      {isLoadingPdf ? (
                        <>
                          <div className="animate-spin h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full" />
                          Đang tải...
                        </>
                      ) : (
                        <>
                          <Eye size={15} />
                          Xem trước &amp; Xuất PDF
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!hasSearched && (
            <div className="border-2 border-dashed border-gray-200 rounded-xl py-10 text-center text-gray-400">
              <Search size={32} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">Nhập từ khóa và nhấn Tìm kiếm để hiển thị danh sách cán bộ</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
