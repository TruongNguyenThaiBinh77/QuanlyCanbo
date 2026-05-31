import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface DeleteEmployeeModalProps {
  employeeName: string;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

export default function DeleteEmployeeModal({
  employeeName,
  onConfirm,
  onCancel,
}: DeleteEmployeeModalProps) {
  const [reason, setReason] = useState<string>("Chuyển công tác");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(reason);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 text-red-600">
            <AlertTriangle size={20} />
            <h3 className="text-lg font-semibold">Xóa Cán Bộ</h3>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <p className="text-gray-600 mb-4">
              Bạn đang thực hiện xóa (ẩn) cán bộ{" "}
              <span className="font-semibold text-gray-900">{employeeName}</span>.
              Vui lòng chọn lý do:
            </p>

            <div className="space-y-3">
              {[
                "Chuyển công tác",
                "Nghỉ việc",
                "Nghỉ theo chế độ",
              ].map((option) => (
                <label
                  key={option}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    reason === option
                      ? "border-red-500 bg-red-50"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={option}
                    checked={reason === option}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-4 h-4 text-red-600 border-gray-300 focus:ring-red-500"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900">
                    {option}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3 rounded-b-xl border-t border-gray-100">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 transition-colors shadow-sm"
            >
              Xác nhận xóa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
