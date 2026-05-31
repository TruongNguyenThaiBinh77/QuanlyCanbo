import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import axiosClient from "../api/axiosClient";
import SelectField from "../components/SelectField";
import type { Employee, EmployeeRequest } from "../types";
import toast from "react-hot-toast";
import {
  GIOI_TINH,
  TINH_THANH,
  DAN_TOC,
  TON_GIAO,
  NOI_CAP_CCCD,
  LY_LUAN_CHINH_TRI,
  TRINH_DO_HOC_VAN,
  CHUYEN_MON,
  NGAN_HANG,
  CHUC_VU_DANG,
  CHUC_VU_CHINH_QUYEN,
  CHUC_DANH_HIEN_TAI,
  NGACH_CHUC_DANH,
  THANH_PHAN_GIA_DINH,
  NGHE_NGHIEP_TRUOC_TUYEN_DUNG,
  CO_QUAN_TUYEN_DUNG,
  HOC_HAM,
  HOC_VI,
  NGOAI_NGU,
  TINH_TRANG_SUC_KHOE,
  NHOM_MAU,
  THUONG_BINH,
  QUAN_HAM,
} from "../data/vietnamOptions";

type FormState = EmployeeRequest;

const emptyForm: FormState = {
  fullName: "",
  employeeCode: "",
};

function Field({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
}: {
  label: string;
  name: keyof FormState;
  type?: string;
  value: string | number | undefined;
  onChange: (name: keyof FormState, value: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(name, e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}

// Wrapper để dùng SelectField với keyof FormState
function SField({
  label,
  name,
  value,
  options,
  onChange,
  placeholder,
  allowCustom,
  iconSrc,
}: {
  label: string;
  name: keyof FormState;
  value: string | undefined;
  options: string[];
  onChange: (name: keyof FormState, value: string) => void;
  placeholder?: string;
  allowCustom?: boolean;
  iconSrc?: string;
}) {
  return (
    <SelectField
      label={label}
      name={name as string}
      value={value}
      options={options}
      onChange={(n, v) => onChange(n as keyof FormState, v)}
      placeholder={placeholder}
      allowCustom={allowCustom}
      iconSrc={iconSrc}
    />
  );
}

export default function EmployeeEdit() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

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

  useEffect(() => {
    if (!id) {
      navigate("/dashboard/employees");
      return;
    }

    const loadEmployee = async () => {
      setLoading(true);
      try {
        const data = (await axiosClient.get(`/employees/${id}`)) as Employee;
        setForm({
          fullName: data.fullName || "",
          employeeCode: data.employeeCode || "",
          dateOfBirth: data.dateOfBirth,
          hometown: data.hometown,
          currentAddress: data.currentAddress,
          permanentAddress: data.permanentAddress,
          identityCardNumber: data.identityCardNumber,
          identityCardIssueDate: data.identityCardIssueDate,
          identityCardIssuePlace: data.identityCardIssuePlace,
          joinAgencyDate: data.joinAgencyDate,
          joinPartyDateReserve: data.joinPartyDateReserve,
          joinPartyDateOfficial: data.joinPartyDateOfficial,
          educationLevel: data.educationLevel,
          professionalQualification: data.professionalQualification,
          politicalTheory: data.politicalTheory,
          phoneNumber: data.phoneNumber,
          email: data.email,
          gender: data.gender,
          nationality: data.nationality,
          ethnicGroup: data.ethnicGroup,
          religion: data.religion,
          currentSalary: data.currentSalary,
          bankAccountNumber: data.bankAccountNumber,
          bankName: data.bankName,
          workGroup: data.workGroup,
          positionName: data.positionName,
          titleName: data.titleName,
          residentialRegistration: data.residentialRegistration,
          currentResidence: data.currentResidence,
          joinDepartmentDate: data.joinDepartmentDate,

          // Các trường bổ sung theo mẫu PC01
          otherNames: data.otherNames,
          placeOfBirth: data.placeOfBirth,
          familyBackground: data.familyBackground,
          preRecruitmentOccupation: data.preRecruitmentOccupation,
          recruitmentDate: data.recruitmentDate,
          recruitmentAgency: data.recruitmentAgency,
          recruitmentLocation: data.recruitmentLocation,
          revolutionJoinDate: data.revolutionJoinDate,
          partyCardNumber: data.partyCardNumber,
          politicalOrganizationJoinDate: data.politicalOrganizationJoinDate,
          militaryEnlistmentDate: data.militaryEnlistmentDate,
          militaryDischargeDate: data.militaryDischargeDate,
          highestMilitaryRank: data.highestMilitaryRank,
          currentPartyCommittee: data.currentPartyCommittee,
          concurrentPartyCommittee: data.concurrentPartyCommittee,
          partyPosition: data.partyPosition,
          unionPosition: data.unionPosition,
          governmentPosition: data.governmentPosition,
          concurrentPosition: data.concurrentPosition,
          positionAllowance: data.positionAllowance,
          currentTitle: data.currentTitle,
          titleCategory: data.titleCategory,
          titleAppointmentDate: data.titleAppointmentDate,
          titleDecisionNumber: data.titleDecisionNumber,
          mainCurrentJob: data.mainCurrentJob,
          civilServantCategory: data.civilServantCategory,
          civilServantCategoryCode: data.civilServantCategoryCode,
          awardedTitle: data.awardedTitle,
          forte: data.forte,
          longestJob: data.longestJob,
          healthStatus: data.healthStatus,
          height: data.height,
          weight: data.weight,
          bloodGroup: data.bloodGroup,
          healthInsuranceNumber: data.healthInsuranceNumber,
          woundedSoldierType: data.woundedSoldierType,
          martyrFamily: data.martyrFamily,
          highestDegree: data.highestDegree,
          academicRank: data.academicRank,
          major: data.major,
          foreignLanguage: data.foreignLanguage,
          itSkill: data.itSkill,
          historicalArrested: data.historicalArrested,
          historicalOldRegime: data.historicalOldRegime,
          foreignTravel: data.foreignTravel,
          foreignOrganization: data.foreignOrganization,
          foreignRelatives: data.foreignRelatives,
          familyMainIncome: data.familyMainIncome,
          otherIncomeSources: data.otherIncomeSources,
          selfBuiltHouse: data.selfBuiltHouse,
          grantedLand: data.grantedLand,
          businessLand: data.businessLand,
        });
      } catch (error) {
        console.error("Failed to load employee:", error);
        toast.error("Không tải được dữ liệu cán bộ");
      } finally {
        setLoading(false);
      }
    };

    loadEmployee();
  }, [id]);

  const setValue = (name: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // 1. Cập nhật thông tin cán bộ (JSON)
      const payload = {
        ...form,
        currentSalary: form.currentSalary ? Number(form.currentSalary) : undefined,
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
      };

      await axiosClient.put(`/employees/${id}`, payload);

      // 2. Nếu có ảnh mới thì upload ảnh
      if (imageFile) {
        await axiosClient.putForm(`/employees/${id}/image`, { file: imageFile });
      }
      toast.success("Lưu thành công");
      navigate(`/dashboard/employees/${id}`);
    } catch (error) {
      console.error("Failed to save employee:", error);
      toast.error("Cập nhật cán bộ thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      <form onSubmit={handleSubmit} className="flex flex-col h-full space-y-6">
        {/* Header with Save button inside form */}
        <div className="flex items-center justify-between pb-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-slate-900 rounded-lg font-medium transition-colors"
            >
              <ArrowLeft size={18} className="mr-2" />
              Quay lại
            </button>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Chỉnh sửa cán bộ
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Cập nhật thông tin cán bộ
              </p>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-lg font-medium transition-colors"
          >
            <Save size={18} className="mr-2" />
            {saving ? "Đang lưu..." : "Lưu"}
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto pb-6">
          {/* ===== Section 1: Thông tin cơ bản ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Thông tin cơ bản
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Số hiệu"
                name="employeeCode"
                value={form.employeeCode}
                onChange={setValue}
                placeholder="VD: NV001"
              />
              <Field
                label="Họ và tên"
                name="fullName"
                value={form.fullName}
                onChange={setValue}
                placeholder="Nhập họ và tên đầy đủ"
              />
              <Field
                label="Ngày sinh"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={setValue}
              />
              <SField
                label="Giới tính"
                name="gender"
                value={form.gender}
                options={GIOI_TINH}
                onChange={setValue}
                placeholder="-- Chọn giới tính --"
              />
              <SField
                label="Quê quán"
                name="hometown"
                value={form.hometown}
                options={TINH_THANH}
                onChange={setValue}
                placeholder="-- Chọn quê quán --"
                allowCustom
              />
              <SField
                label="Quốc tịch"
                name="nationality"
                value={form.nationality}
                options={["Việt Nam"]}
                onChange={setValue}
                placeholder="-- Chọn quốc tịch --"
                allowCustom
              />
              <SField
                label="Dân tộc"
                name="ethnicGroup"
                value={form.ethnicGroup}
                options={DAN_TOC}
                onChange={setValue}
                placeholder="-- Chọn dân tộc --"
              />
              <SField
                label="Tôn giáo"
                name="religion"
                value={form.religion}
                options={TON_GIAO}
                onChange={setValue}
                placeholder="-- Chọn tôn giáo --"
              />
              {/* Ảnh đại diện */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ảnh đại diện
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-slate-900"
                />
                {imagePreview && (
                  <div className="mt-3 w-24 h-32 rounded-lg overflow-hidden border-2 border-blue-300 bg-gray-100">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ===== Section 2: Thông tin CCCD ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Thông tin CCCD/CMND
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Số CCCD"
                name="identityCardNumber"
                value={form.identityCardNumber}
                onChange={setValue}
                placeholder="Nhập số CCCD"
              />
              <Field
                label="Ngày cấp CCCD"
                name="identityCardIssueDate"
                type="date"
                value={form.identityCardIssueDate}
                onChange={setValue}
              />
              <div className="col-span-2">
                <SField
                  label="Nơi cấp CCCD"
                  name="identityCardIssuePlace"
                  value={form.identityCardIssuePlace || NOI_CAP_CCCD[0]}
                  options={NOI_CAP_CCCD}
                  onChange={setValue}
                />
              </div>
            </div>
          </section>

          {/* ===== Section 3: Thông tin công tác ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Thông tin công tác & Đảng
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Ngày vào ngành"
                name="joinDepartmentDate"
                type="date"
                value={form.joinDepartmentDate}
                onChange={setValue}
              />
              <Field
                label="Ngày vào cơ quan"
                name="joinAgencyDate"
                type="date"
                value={form.joinAgencyDate}
                onChange={setValue}
              />
              <Field
                label="Ngày vào Đảng dự bị"
                name="joinPartyDateReserve"
                type="date"
                value={form.joinPartyDateReserve}
                onChange={setValue}
              />
              <Field
                label="Ngày vào Đảng chính thức"
                name="joinPartyDateOfficial"
                type="date"
                value={form.joinPartyDateOfficial}
                onChange={setValue}
              />
              <SField
                label="Tổ công tác"
                name="workGroup"
                value={form.workGroup}
                options={workGroupOptions}
                onChange={setValue}
                placeholder="-- Chọn tổ công tác --"
                allowCustom
              />
            </div>
          </section>

          {/* ===== Section 4: Địa chỉ ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Địa chỉ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Hộ khẩu thường trú"
                name="residentialRegistration"
                value={form.residentialRegistration}
                onChange={setValue}
                placeholder="Số nhà, đường, xã/phường, tỉnh/thành"
              />
              <Field
                label="Chỗ ở hiện nay"
                name="currentResidence"
                value={form.currentResidence}
                onChange={setValue}
                placeholder="Số nhà, đường, xã/phường, tỉnh/thành"
              />
              <Field
                label="Địa chỉ hiện tại (chi tiết)"
                name="currentAddress"
                value={form.currentAddress}
                onChange={setValue}
                placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"
              />
              <Field
                label="Địa chỉ thường trú (chi tiết)"
                name="permanentAddress"
                value={form.permanentAddress}
                onChange={setValue}
                placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"
              />
            </div>
          </section>

          {/* ===== Section 5: Trình độ ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Trình độ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SField
                label="Trình độ phổ thông"
                name="educationLevel"
                value={form.educationLevel}
                options={TRINH_DO_HOC_VAN}
                onChange={setValue}
                placeholder="-- Chọn trình độ --"
              />
              <SField
                label="Chuyên môn nghiệp vụ"
                name="professionalQualification"
                value={form.professionalQualification}
                options={CHUYEN_MON}
                onChange={setValue}
                placeholder="-- Chọn trình độ --"
              />
              <SField
                label="Lý luận chính trị"
                name="politicalTheory"
                value={form.politicalTheory}
                options={LY_LUAN_CHINH_TRI}
                onChange={setValue}
                placeholder="-- Chọn trình độ --"
                iconSrc="/assets/bua-liem.png"
              />
              <SField
                label="Học hàm"
                name="academicRank"
                value={form.academicRank}
                options={HOC_HAM}
                onChange={setValue}
                placeholder="-- Chọn học hàm --"
              />
              <SField
                label="Học vị cao nhất"
                name="highestDegree"
                value={form.highestDegree}
                options={HOC_VI}
                onChange={setValue}
                placeholder="-- Chọn học vị --"
              />
              <Field
                label="Chuyên ngành"
                name="major"
                value={form.major}
                onChange={setValue}
                placeholder="Ví dụ: Cảnh sát hình sự"
              />
              <SField
                label="Ngoại ngữ (trình độ)"
                name="foreignLanguage"
                value={form.foreignLanguage}
                options={NGOAI_NGU}
                onChange={setValue}
                placeholder="-- Chọn ngoại ngữ --"
                allowCustom
              />
              <Field
                label="Tin học"
                name="itSkill"
                value={form.itSkill}
                onChange={setValue}
                placeholder="Tin học cơ bản..."
              />
            </div>
          </section>

          {/* ===== Section: Thông tin thêm (Mẫu PC01) ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Chi tiết công tác & Đảng (Mẫu PC01)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Các tên gọi khác" name="otherNames" value={form.otherNames} onChange={setValue} />
              <Field label="Nơi sinh" name="placeOfBirth" value={form.placeOfBirth} onChange={setValue} />
              <SField label="Thành phần gia đình xuất thân" name="familyBackground" value={form.familyBackground} options={THANH_PHAN_GIA_DINH} onChange={setValue} />
              <SField label="Nghề nghiệp trước khi tuyển dụng" name="preRecruitmentOccupation" value={form.preRecruitmentOccupation} options={NGHE_NGHIEP_TRUOC_TUYEN_DUNG} onChange={setValue} />
              <Field label="Ngày được tuyển dụng" name="recruitmentDate" type="date" value={form.recruitmentDate} onChange={setValue} />
              <SField label="Tuyển dụng vào cơ quan nào" name="recruitmentAgency" value={form.recruitmentAgency} options={CO_QUAN_TUYEN_DUNG} onChange={setValue} />
              <Field label="Tuyển dụng ở đâu" name="recruitmentLocation" value={form.recruitmentLocation} onChange={setValue} />
              <Field label="Ngày tham gia cách mạng" name="revolutionJoinDate" type="date" value={form.revolutionJoinDate} onChange={setValue} />
              <Field label="Số thẻ đảng" name="partyCardNumber" value={form.partyCardNumber} onChange={setValue} />
              <Field label="Ngày tham gia các tổ chức chính trị, xã hội" name="politicalOrganizationJoinDate" type="date" value={form.politicalOrganizationJoinDate} onChange={setValue} />
              <Field label="Ngày nhập ngũ" name="militaryEnlistmentDate" type="date" value={form.militaryEnlistmentDate} onChange={setValue} />
              <Field label="Ngày xuất ngũ" name="militaryDischargeDate" type="date" value={form.militaryDischargeDate} onChange={setValue} />
              <SField label="Quân hàm/Chức vụ cao nhất (Quân ngũ)" name="highestMilitaryRank" value={form.highestMilitaryRank} options={QUAN_HAM} onChange={setValue} placeholder="-- Chọn quân hàm --" />
              <Field label="Cấp ủy hiện tại" name="currentPartyCommittee" value={form.currentPartyCommittee} onChange={setValue} />
              <Field label="Cấp ủy kiêm nhiệm" name="concurrentPartyCommittee" value={form.concurrentPartyCommittee} onChange={setValue} />
              <SField label="Chức vụ Đảng" name="partyPosition" value={form.partyPosition} options={CHUC_VU_DANG} onChange={setValue} />
              <Field label="Chức vụ đoàn thể" name="unionPosition" value={form.unionPosition} onChange={setValue} />
              <SField label="Chức vụ chính quyền" name="governmentPosition" value={form.governmentPosition} options={CHUC_VU_CHINH_QUYEN} onChange={setValue} />
              <Field label="Chức vụ kiêm nhiệm" name="concurrentPosition" value={form.concurrentPosition} onChange={setValue} />
              <Field label="Phụ cấp chức vụ" name="positionAllowance" value={form.positionAllowance} onChange={setValue} />
              <SField label="Chức danh hiện tại" name="currentTitle" value={form.currentTitle} options={CHUC_DANH_HIEN_TAI} onChange={setValue} />
              <SField label="Ngạch chức danh" name="titleCategory" value={form.titleCategory} options={NGACH_CHUC_DANH} onChange={setValue} />
              <Field label="Tháng/năm bổ nhiệm chức danh" name="titleAppointmentDate" type="date" value={form.titleAppointmentDate} onChange={setValue} />
              <Field label="Số quyết định chức danh" name="titleDecisionNumber" value={form.titleDecisionNumber} onChange={setValue} />
              <Field label="Công tác chính đang làm" name="mainCurrentJob" value={form.mainCurrentJob} onChange={setValue} />
              <Field label="Ngạch công chức" name="civilServantCategory" value={form.civilServantCategory} onChange={setValue} />
              <Field label="Mã số ngạch công chức" name="civilServantCategoryCode" value={form.civilServantCategoryCode} onChange={setValue} />
              <Field label="Sở trường công tác" name="forte" value={form.forte} onChange={setValue} />
              <Field label="Công việc đã làm lâu nhất" name="longestJob" value={form.longestJob} onChange={setValue} />
            </div>
          </section>

          {/* ===== Section: Sức khỏe & Đặc điểm ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Sức khỏe, Gia đình & Đặc điểm lịch sử
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SField label="Tình trạng sức khỏe" name="healthStatus" value={form.healthStatus} options={TINH_TRANG_SUC_KHOE} onChange={setValue} />
              <Field label="Cao (cm)" name="height" type="number" value={form.height} onChange={setValue} />
              <Field label="Cân nặng (kg)" name="weight" type="number" value={form.weight} onChange={setValue} />
              <SField label="Nhóm máu" name="bloodGroup" value={form.bloodGroup} options={NHOM_MAU} onChange={setValue} />
              <Field label="Số thẻ BHYT" name="healthInsuranceNumber" value={form.healthInsuranceNumber} onChange={setValue} />
              <SField label="Thương binh (Loại)" name="woundedSoldierType" value={form.woundedSoldierType} options={THUONG_BINH} onChange={setValue} />
              <SField label="Gia đình liệt sỹ" name="martyrFamily" value={form.martyrFamily} options={["Có", "Không"]} onChange={setValue} />

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Khai rõ bị bắt, bị tù (từ ngày tháng năm nào đến ngày tháng năm nào, ở đâu), đã khai báo cho ai, những vấn đề gì</label>
                <textarea className="w-full rounded-lg border border-gray-300 p-2" rows={2} value={form.historicalArrested || ''} onChange={(e) => setValue('historicalArrested', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Bản thân có làm việc trong chế độ cũ (cơ quan, đơn vị nào, địa điểm, chức danh, chức vụ, thời gian làm việc...)</label>
                <textarea className="w-full rounded-lg border border-gray-300 p-2" rows={2} value={form.historicalOldRegime || ''} onChange={(e) => setValue('historicalOldRegime', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Đã đi ra nước ngoài nào? (ngày tháng năm đi) Lý do</label>
                <textarea className="w-full rounded-lg border border-gray-300 p-2" rows={2} value={form.foreignTravel || ''} onChange={(e) => setValue('foreignTravel', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Tham gia hoặc có quan hệ với các tổ chức chính trị, kinh tế, xã hội nào ở nước ngoài (làm gì, tổ chức nào, đặt trụ sở ở đâu...?)</label>
                <textarea className="w-full rounded-lg border border-gray-300 p-2" rows={2} value={form.foreignOrganization || ''} onChange={(e) => setValue('foreignOrganization', e.target.value)} />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Có thân nhân (bố, mẹ, vợ, chồng, con, anh, chị em ruột) ở nước ngoài (làm gì, địa chỉ...)</label>
                <textarea className="w-full rounded-lg border border-gray-300 p-2" rows={2} value={form.foreignRelatives || ''} onChange={(e) => setValue('foreignRelatives', e.target.value)} />
              </div>

              <h4 className="col-span-2 font-bold mt-4">Hoàn cảnh kinh tế gia đình</h4>
              <Field label="Nguồn thu nhập chính (Lương 2 vợ chồng)" name="familyMainIncome" value={form.familyMainIncome} onChange={setValue} />
              <Field label="Các nguồn khác" name="otherIncomeSources" value={form.otherIncomeSources} onChange={setValue} />
              <Field label="Nhà ở tự xây" name="selfBuiltHouse" value={form.selfBuiltHouse} onChange={setValue} />
              <Field label="Đất ở được cho tặng" name="grantedLand" value={form.grantedLand} onChange={setValue} />
              <Field label="Đất sản xuất, kinh doanh" name="businessLand" value={form.businessLand} onChange={setValue} />
            </div>
          </section>

          {/* ===== Section 6: Liên hệ & Lương ===== */}
          <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 pb-2 border-b border-gray-100">
              Thông tin liên hệ & Lương
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <Field
                label="Số điện thoại"
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={setValue}
                placeholder="Nhập số điện thoại"
              />
              <Field
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={setValue}
                placeholder="Nhập địa chỉ email"
              />

              <Field
                label="Số tài khoản ngân hàng"
                name="bankAccountNumber"
                value={form.bankAccountNumber}
                onChange={setValue}
                placeholder="Nhập số tài khoản"
              />
              <div className="col-span-2">
                <SField
                  label="Ngân hàng"
                  name="bankName"
                  value={form.bankName}
                  options={NGAN_HANG}
                  onChange={setValue}
                  placeholder="-- Chọn ngân hàng --"
                  allowCustom
                />
              </div>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}
