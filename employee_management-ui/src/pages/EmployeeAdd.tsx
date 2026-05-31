import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus } from "lucide-react";
import axiosClient from "../api/axiosClient";
import SelectField from "../components/SelectField";
import toast from "react-hot-toast";
import {
  GIOI_TINH,
  TINH_THANH,
  DAN_TOC,
  TON_GIAO,
} from "../data/vietnamOptions";

interface AddFormData {
  fullName: string;
  employeeCode: string;
  dateOfBirth: string;
  gender: string;
  hometown: string;
  ethnicGroup: string;
  religion: string;
  workGroup: string;
  placeOfBirth?: string;
}

export default function EmployeeAdd() {
  const navigate = useNavigate();
  const [form, setForm] = useState<AddFormData>({
    fullName: "",
    employeeCode: "",
    dateOfBirth: "",
    gender: "",
    hometown: "",
    ethnicGroup: "",
    religion: "",
    workGroup: "",
    placeOfBirth: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [workGroupOptions, setWorkGroupOptions] = useState<string[]>([]);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const groups = await axiosClient.get("/employees/work-groups") as any;
        setWorkGroupOptions(Array.isArray(groups) ? groups : []);
      } catch (err) {
        console.error("Failed to fetch dropdown options", err);
      }
    };
    fetchOptions();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelect = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.fullName.trim()) {
      setError("Họ và tên không được để trống");
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, string | undefined> = {
        fullName: form.fullName.trim(),
        employeeCode: form.employeeCode.trim() || undefined,
        dateOfBirth: form.dateOfBirth || undefined,
        gender: form.gender || undefined,
        hometown: form.hometown || undefined,
        ethnicGroup: form.ethnicGroup || undefined,
        religion: form.religion || undefined,
        workGroup: form.workGroup || undefined,
        placeOfBirth: form.placeOfBirth || undefined,
      };

      const response = (await axiosClient.post("/employees", payload)) as any;
      toast.success("Thêm mới thành công");
      navigate(`/dashboard/employees/${response.id}`, { replace: true });
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        "Thêm cán bộ thất bại. Vui lòng thử lại.";
      setError(errorMsg);
      toast.error(errorMsg);
      console.error("Failed to add employee:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 pb-6 mb-6 border-b border-gray-200">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 text-slate-900 rounded-lg font-medium transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" />
          Quay lại
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Thêm mới Cán bộ</h2>
          <p className="text-slate-600 text-sm mt-1">
            Nhập thông tin cơ bản (các thông tin chi tiết cập nhật sau)
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Form Fields */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm space-y-4">
          <h3 className="text-base font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
            Thông tin bắt buộc
          </h3>

          {/* Full Name - Required */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Nhập họ và tên cán bộ"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900 placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            />
            <p className="text-xs text-gray-500 mt-1">
              Trường này bắt buộc. Dùng tên đầy đủ của cán bộ.
            </p>
          </div>

          {/* Employee Code - Optional */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Số hiệu{" "}
              <span className="text-gray-400 font-normal">(tùy chọn)</span>
            </label>
            <input
              type="text"
              name="employeeCode"
              value={form.employeeCode}
              onChange={handleChange}
              placeholder="VD: NV001, CB123, ..."
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900 placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            />
          </div>
        </div>

        {/* Optional basic info */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
            Thông tin cơ bản <span className="text-gray-400 font-normal text-sm">(có thể bổ sung sau)</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Date of birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ngày sinh
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
              />
            </div>

            {/* Hometown dropdown */}
            <SelectField
              label="Quê quán"
              name="hometown"
              value={form.hometown}
              options={TINH_THANH}
              onChange={handleSelect}
              placeholder="-- Chọn quê quán --"
              allowCustom
            />

            {/* Gender dropdown */}
            <SelectField
              label="Giới tính"
              name="gender"
              value={form.gender}
              options={GIOI_TINH}
              onChange={handleSelect}
              placeholder="-- Chọn giới tính --"
            />

            {/* Ethnic group dropdown */}
            <SelectField
              label="Dân tộc"
              name="ethnicGroup"
              value={form.ethnicGroup}
              options={DAN_TOC}
              onChange={handleSelect}
              placeholder="-- Chọn dân tộc --"
            />

            {/* Religion dropdown */}
            <div>
              <SelectField
                label="Tôn giáo"
                name="religion"
                value={form.religion}
                options={TON_GIAO}
                onChange={handleSelect}
                placeholder="-- Chọn tôn giáo --"
              />
            </div>

            {/* Work Group dropdown */}
            <div>
              <SelectField
                label="Tổ công tác"
                name="workGroup"
                value={form.workGroup}
                options={workGroupOptions}
                onChange={handleSelect}
                placeholder="-- Chọn tổ công tác --"
                allowCustom
              />
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-900">
            <span className="font-semibold">ℹ️ Lưu ý:</span> Sau khi thêm mới,
            bạn sẽ được chuyển đến trang chi tiết cán bộ. Tại đó, bạn có thể
            nhập đầy đủ các thông tin khác như CCCD, địa chỉ, chức vụ, trình
            độ, v.v.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2 pb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-slate-900 rounded-lg font-medium transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors"
          >
            <Plus size={18} className="mr-2" />
            {saving ? "Đang thêm..." : "Thêm mới"}
          </button>
        </div>
      </form>
    </div>
  );
}
