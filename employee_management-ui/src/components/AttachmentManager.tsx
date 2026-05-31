import { useState, useEffect, useCallback } from "react";
import {
  Upload,
  Download,
  Eye,
  Trash2,
  FileIcon,
  ImageIcon,
  Printer,
  AlertCircle
} from "lucide-react";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";
import { showConfirmDelete } from "../utils/confirmDelete";
import type { Attachment } from "../types";

interface AttachmentManagerProps {
  employeeId: string;
  attachments: Attachment[];
  onAttachmentsChange: (attachments: Attachment[]) => void;
}

const ALLOWED_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "gif",
  "bmp",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "txt",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function AttachmentManager({
  employeeId,
  attachments: initialAttachments,
  onAttachmentsChange,
}: AttachmentManagerProps) {
  const [attachments, setAttachments] = useState<Attachment[]>(initialAttachments || []);
  const [uploading, setUploading] = useState(false);
  const [documentType, setDocumentType] = useState("Khác");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{
    data: string | ArrayBuffer | null;
    type: string;
    name: string;
  } | null>(null);

  // Fetch danh sách attachments từ API (luôn dùng data mới nhất)
  const fetchAttachments = useCallback(async () => {
    try {
      const data = (await axiosClient.get(
        `/employees/${employeeId}/attachments`
      )) as any;
      const list: Attachment[] = Array.isArray(data) ? data : [];
      setAttachments(list);
      onAttachmentsChange(list);
    } catch (e) {
      console.error("Failed to fetch attachments:", e);
    }
  }, [employeeId]);

  useEffect(() => {
    fetchAttachments();
  }, [fetchAttachments]);

  const documentTypes = [
    "Ảnh",
    "Văn bằng",
    "Chứng chỉ",
    "Lý lịch",
    "Hợp đồng",
    "Giấy phép",
    "Khác",
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(null);

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      setError("Kích thước file không được vượt quá 10MB");
      return;
    }

    // Validate file extension
    const extension = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError(
        "Loại file không được phép. Chỉ chấp nhận: hình ảnh, PDF, Word, Excel, txt",
      );
      return;
    }

    setUploading(true);
    try {
      await axiosClient.postForm(
        `/employees/${employeeId}/attachments`,
        {
          file,
          documentType
        }
      );

      // Reload danh sách từ API để đảm bảo đồng bộ
      await fetchAttachments();
      setSuccess(`Tải lên "${file.name}" thành công!`);
      setDocumentType("Khác");

      // Clear file input
      e.target.value = "";
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || "Tải lên thất bại. Vui lòng thử lại.";
      setError(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (attachment: Attachment) => {
    try {
      const response = (await axiosClient.get(
        `/employees/${employeeId}/attachments/${attachment.id}/preview`,
        {
          responseType: "arraybuffer",
        },
      )) as any;

      let mimeType = attachment.fileType;
      const ext = attachment.fileName.split(".").pop()?.toLowerCase();
      
      if (!mimeType || mimeType === "application/octet-stream") {
        if (ext === "pdf") mimeType = "application/pdf";
        else if (["jpg", "jpeg"].includes(ext || "")) mimeType = "image/jpeg";
        else if (ext === "png") mimeType = "image/png";
        else if (ext === "gif") mimeType = "image/gif";
        else if (ext === "txt") mimeType = "text/plain";
        else mimeType = "application/octet-stream";
      }

      const blob = new Blob([response], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      setPreviewData({
        data: blobUrl,
        type: mimeType,
        name: attachment.fileName,
      });
      setPreviewId(attachment.id);
    } catch (error) {
      setError("Không thể xem trước tài liệu");
    }
  };

  const handleDownload = async (attachment: Attachment) => {
    try {
      const response = (await axiosClient.get(
        `/employees/${employeeId}/attachments/${attachment.id}/download`,
        {
          responseType: "blob",
        },
      )) as any;

      let mimeType = attachment.fileType;
      const ext = attachment.fileName.split(".").pop()?.toLowerCase();
      if (!mimeType || mimeType === "application/octet-stream") {
        if (ext === "pdf") mimeType = "application/pdf";
        else if (["jpg", "jpeg"].includes(ext || "")) mimeType = "image/jpeg";
        else if (ext === "png") mimeType = "image/png";
        else if (ext === "gif") mimeType = "image/gif";
        else if (ext === "txt") mimeType = "text/plain";
        else mimeType = "application/octet-stream";
      }
      
      const downloadUrl = window.URL.createObjectURL(
        new Blob([response], { type: mimeType }),
      );
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", attachment.fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      setError("Tải xuống thất bại");
    }
  };

  const handlePrint = async (attachment: Attachment) => {
    try {
      const response = (await axiosClient.get(
        `/employees/${employeeId}/attachments/${attachment.id}/print`,
        {
          responseType: "arraybuffer",
        },
      )) as any;

      const mimeType = attachment.fileType || "application/octet-stream";
      const blob = new Blob([response], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const printWindow = window.open(blobUrl);
      if (printWindow) {
        printWindow.onload = () => printWindow.print();
      }
    } catch (error) {
      setError("Không thể mở tài liệu để in");
    }
  };

  const handleDelete = async (attachmentId: string) => {
    showConfirmDelete(async () => {
      try {
        await axiosClient.delete(`/employees/${employeeId}/attachments/${attachmentId}`);
        setAttachments(attachments.filter(a => a.id !== attachmentId));
        toast.success("Xóa tài liệu thành công");
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Xóa tài liệu thất bại");
      }
    }, "Bạn có chắc chắn muốn xóa tài liệu đính kèm này?");
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    if (["jpg", "jpeg", "png", "gif", "bmp"].includes(ext)) {
      return <ImageIcon size={16} />;
    }
    return <FileIcon size={16} />;
  };

  return (
    <div className="space-y-6">
      {/* Upload Section */}
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Tải lên Tài liệu
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle size={18} className="text-red-600 mt-0.5" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 text-sm">{success}</p>
          </div>
        )}

        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-48">
            <label className="text-sm font-medium text-gray-700 block mb-2">
              Loại tài liệu
            </label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {documentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-48">
            <label className="text-sm font-medium text-gray-700 block mb-2">
              Chọn file
            </label>
            <div className="relative">
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={uploading}
                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
              />
              <button
                disabled={uploading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Upload size={16} />
                {uploading ? "Đang tải lên..." : "Chọn và Tải lên"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Attachments List */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">
          Danh sách Tài liệu ({attachments.length})
        </h3>

        {attachments.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <FileIcon size={32} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Chưa có tài liệu đính kèm</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="text-gray-400 mt-1">
                    {getFileIcon(attachment.fileName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">
                      {attachment.fileName}
                    </p>
                    <div className="flex gap-4 text-xs text-gray-600 mt-1">
                      <span>{attachment.documentType}</span>
                      <span>{formatFileSize(attachment.fileSize)}</span>
                      <span>
                        {new Date(attachment.uploadDate).toLocaleDateString(
                          "vi-VN",
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4 flex-shrink-0">
                  <button
                    onClick={() => handlePreview(attachment)}
                    title="Xem trước"
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => handleDownload(attachment)}
                    title="Tải xuống"
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <Download size={18} />
                  </button>
                  <button
                    onClick={() => handlePrint(attachment)}
                    title="In"
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    <Printer size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(attachment.id)}
                    title="Xóa"
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal (Updated UI) */}
      {previewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div 
            className="relative bg-white rounded-2xl shadow-2xl flex flex-col"
            style={{ width: "90vw", height: "90vh", maxWidth: "1100px" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {previewData.type.includes("image") ? (
                  <ImageIcon size={20} className="text-blue-600 flex-shrink-0" />
                ) : previewData.type.includes("pdf") || previewData.name.toLowerCase().endsWith(".pdf") ? (
                  <FileIcon size={20} className="text-red-600 flex-shrink-0" />
                ) : (
                  <FileIcon size={20} className="text-gray-600 flex-shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 text-sm truncate" title={previewData.name}>
                    {previewData.name}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    Bản xem trước tài liệu đính kèm
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                <button
                  onClick={() => {
                    const attachment = attachments.find((a) => a.id === previewId);
                    if (attachment) handlePrint(attachment);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-lg text-xs font-semibold transition-colors"
                  title="In tài liệu"
                >
                  <Printer size={14} /> In file
                </button>
                <button
                  onClick={() => {
                    const attachment = attachments.find((a) => a.id === previewId);
                    if (attachment) handleDownload(attachment);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded-lg text-xs font-semibold transition-colors"
                  title="Tải xuống tài liệu"
                >
                  <Download size={14} /> Tải xuống
                </button>
                <div className="w-px h-5 bg-gray-300 mx-1"></div>
                <button
                  onClick={() => {
                    setPreviewData(null);
                    setPreviewId(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                  title="Đóng"
                >
                  <AlertCircle size={20} className="hidden" />
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
              </div>
            </div>

            {/* Viewer */}
            <div className="flex-1 bg-gray-100 p-4 overflow-hidden rounded-b-2xl flex justify-center items-center">
              {previewData.type.includes("image") ? (
                <img
                  src={previewData.data as string}
                  alt={previewData.name}
                  className="max-w-full max-h-full object-contain rounded shadow-sm border border-gray-200 bg-white"
                />
              ) : previewData.type.includes("pdf") || previewData.name.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={previewData.data as string}
                  className="w-full h-full bg-white shadow-sm border border-gray-200 rounded"
                  title="PDF Preview"
                />
              ) : previewData.type.includes("text") || previewData.name.toLowerCase().endsWith(".txt") ? (
                <iframe
                  src={previewData.data as string}
                  className="w-full h-full bg-white shadow-sm border border-gray-200 rounded p-4"
                  title="Text Preview"
                />
              ) : (
                <div className="text-center py-12 px-6 bg-white rounded shadow-sm border border-gray-200 w-full max-w-md">
                  <FileIcon size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-800 font-medium mb-1">Không thể xem trước loại file này</p>
                  <p className="text-gray-500 text-sm mb-6">Trình duyệt không hỗ trợ xem trước định dạng này. Vui lòng tải xuống để xem.</p>
                  <button
                    onClick={() => {
                      const attachment = attachments.find((a) => a.id === previewId);
                      if (attachment) handleDownload(attachment);
                    }}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium inline-flex items-center gap-2 transition-colors"
                  >
                    <Download size={16} /> Tải xuống ngay
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
