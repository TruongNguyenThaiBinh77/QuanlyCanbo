// Dữ liệu dropdown cho các trường thông tin cán bộ

export const TINH_THANH = [
  "TP. Hà Nội", "TP. Hồ Chí Minh", "TP. Hải Phòng", "TP. Huế", "TP. Đà Nẵng",
  "TP. Cần Thơ", "TP. Đồng Nai", "Tỉnh Lai Châu", "Tỉnh Điện Biên", "Tỉnh Sơn La",
  "Tỉnh Lạng Sơn", "Tỉnh Quảng Ninh", "Tỉnh Thanh Hóa", "Tỉnh Nghệ An", "Tỉnh Hà Tĩnh",
  "Tỉnh Cao Bằng", "Tỉnh Tuyên Quang", "Tỉnh Lào Cai", "Tỉnh Thái Nguyên", "Tỉnh Phú Thọ",
  "Tỉnh Ninh Bình", "Tỉnh Bắc Ninh", "Tỉnh Hưng Yên", "Tỉnh Quảng Trị", "Tỉnh Gia Lai",
  "Tỉnh Đắk Lắk", "Tỉnh Khánh Hòa", "Tỉnh Lâm Đồng", "Tỉnh Bình Thuận", "Tỉnh Tây Ninh",
  "Tỉnh Vĩnh Long", "Tỉnh Đồng Tháp", "Tỉnh Cà Mau", "Tỉnh An Giang"
];

export const DAN_TOC = [
  "Kinh", "Tày", "Thái", "Mường", "Khmer", "Mông", "Nùng", "Hoa", "Dao", "Gia Rai", "Ê Đê", "Ba Na", "Sán Chay", "Chăm", "Cơ Ho", "Xơ Đăng", "Sán Dìu", "Hrê", "Ra Glai", "Mnông", "Thổ", "Xtiêng", "Khơ Mú", "Bru-Vân Kiều", "Cơ Tu", "Giáy", "Tà Ôi", "Mạ", "Co", "Gié-Triêng", "Chứt", "Lự", "Lô Lô", "Chơ Ro", "Kháng", "Xinh Mun", "Hà Nhì", "Chu Ru", "Lào", "La Chí", "Phù Lá", "La Hủ", "La Ha", "Pà Thẻn", "Cơ Lao", "Mảng", "Cống", "Bố Y", "Si La", "Pu Péo", "Brâu", "Rơ Măm", "Ơ Đu", "Ngái"
];

export const TON_GIAO = [
  "Không", "Phật giáo", "Công giáo", "Cao Đài", "Hòa Hảo", "Tin Lành", "Hồi giáo", "Tịnh độ Cư sĩ Phật hội", "Tứ Ân Hiếu Nghĩa", "Minh Sư Đạo", "Minh Lý Đạo", "Baha'i"
];

export const GIOI_TINH = ["Nam", "Nữ", "Khác"];

export const NGAN_HANG = [
  "Agribank", "BIDV", "VietinBank", "Vietcombank", "MB Bank", "Techcombank", "ACB", "VPBank", "TPBank", "Sacombank", "HDBank", "VIB", "SeABank", "OCB", "MSB", "SHB", "Eximbank", "Nam A Bank", "Bac A Bank", "LPBank", "PGBank", "VietBank", "Kienlongbank", "BaoVietBank", "CBBank", "OceanBank", "GPBank", "DongA Bank", "ABBANK", "SCB", "NCB", "HSBC Việt Nam", "Standard Chartered Việt Nam", "Citibank Việt Nam", "ANZ Việt Nam", "Shinhan Bank Việt Nam", "Woori Bank Việt Nam", "Kookmin Bank Việt Nam", "CIMB Việt Nam", "Hong Leong Bank Việt Nam", "Public Bank Việt Nam", "Ngân hàng Khác"
];

export const CHUC_VU_DANG = ["Bí thư", "phó bí thư", "cấp ủy viên", "đảng viên"];
export const CHUC_VU_CHINH_QUYEN = ["Chánh Văn phòng", "Phó Chánh Văn phòng", "Đội trưởng", "phó đội trưởng", "cán bộ"];
export const CHUC_DANH_HIEN_TAI = ["Điều tra viên", "trinh sát viên", "cảnh sát viên", "chuyên viên chính", "chuyên viên", "kỷ thuật viên", "hồ sơ viên", "thanh tra viên"];
export const NGACH_CHUC_DANH = ["cao cấp", "trung cấp", "tương đương trung cấp", "sơ cấp"];
export const THANH_PHAN_GIA_DINH = ["Công nhân", "Nông dân", "Bần nông", "Cố nông", "Trung nông", "Phú nông", "Tiểu thương", "Công chức", "Viên chức", "Trí thức", "Quân nhân", "Lao động tự do", "thành phần khác"];
export const NGHE_NGHIEP_TRUOC_TUYEN_DUNG = ["sinh viên", "chiến sĩ nghĩa vụ", "lao động tự do", "ngành khác"];
export const CO_QUAN_TUYEN_DUNG = TINH_THANH.map(t => "Công an " + t.replace("Tỉnh ", "").replace("TP. ", ""));
export const GIAO_DUC_PHO_THONG = ["9/12", "12/12"];
export const CHUYEN_MON_NGHIEP_VU = ["Đại học CSND", "Đại học ANND", "Đại học PCCC", "Học viện Kỹ thuật và Công nghệ an ninh", "Học viện CSND", "Học viện ANND", "Học viện Quốc tế", "Học viện Chính trị CAND", "Đại học/Cao đẳng khác"];
export const HOC_VI = ["tiến sĩ", "thạc sĩ", "cử nhân", "kỹ sư", "kiến trúc sư", "bác sĩ"];
export const HOC_HAM = ["giáo sư", "phó giáo sư"];
export const LY_LUAN_CHINH_TRI = ["Cao cấp", "Trung cấp", "Cử nhân"];
export const NGOAI_NGU = ["Tiếng Anh", "Tiếng trung Quốc", "Tiếng Pháp", "Tiếng Nga", "Ngôn ngữ khác"];
export const TINH_TRANG_SUC_KHOE = ["tốt", "bệnh mạn tính", "cấp tính", "nan y"];
export const NHOM_MAU = ["A", "B", "AB", "O"];
export const NOI_CAP_CCCD = ["Bộ Công an", "Cục Cảnh sát QLHC về TTXH"];
export const THUONG_BINH = ["loại I", "loại II", "loại III", "loại IV"];
export const KHEN_THUONG = ["Bằng khen", "giấy khen", "kỷ niệm chương", "huân chương", "huy chương", "khác"];
export const DANH_HIEU_THI_DUA = ["Chiến sĩ thi đua cơ sở", "chiến sĩ tiên tiến", "chiến sĩ thi đua toàn lực lượng", "không xét"];
export const KY_LUAT = ["Không", "Khiển trách", "cảnh cáo", "hạ bậc lương", "Giáng cấp bậc hàm", "cách chức", "giáng chức", "tước danh hiệu CAND"];
export const PHAN_LOAI_CAN_BO = ["Hoàn thành xuất sắc nhiệm vụ", "Hoàn thành tốt nhiệm vụ", "Hoàn thành nhiệm vụ", "Không hoàn thành nhiệm vụ"];
export const TRINH_DO_HOC_VAN = GIAO_DUC_PHO_THONG;
export const CHUYEN_MON = CHUYEN_MON_NGHIEP_VU;

export const QUAN_HAM = [
  "Đại tướng", "Thượng tướng", "Trung tướng", "Thiếu tướng",
  "Đại tá", "Thượng tá", "Trung tá", "Thiếu tá",
  "Đại úy", "Thượng úy", "Trung úy", "Thiếu úy",
  "Thượng sĩ", "Trung sĩ", "Hạ sĩ",
  "Chiến sĩ bậc 1", "Chiến sĩ bậc 2",
  "Học viên đại học - cao đẳng", "Học viên trung cấp - sơ cấp"
];
