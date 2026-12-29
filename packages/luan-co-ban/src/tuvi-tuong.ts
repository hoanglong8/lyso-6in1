/**
 * Bảng hóa khí và tượng của 18 chính tinh (kèm Tả Phù, Hữu Bật, Văn Xương, Văn Khúc), theo bảng tổng hợp
 * "Bảng hóa khí và tượng của 18 chính tinh" do Tử Vi Thái Ninh chia sẻ, đối chiếu một phần với
 * "Phi tinh tử vi đẩu số" (Lương Nhược Du, phần tượng nghĩa các sao, bản dịch máy trong kho tài liệu).
 * Dấu `suy` đánh dấu tượng do bảng suy từ nghĩa của sao, không phải ghi nhận từ sách.
 */
export type HeSao = "Tử Vi" | "Thiên Phủ" | "Tả Hữu Xương Khúc";

export interface TuongSao {
  he: HeSao;
  /** Hóa khí theo bảng */
  hoaKhi: string;
  hoaKhiHan: string;
  /** Hóa khí khác có sách ghi */
  hoaKhiKhac?: string;
  nghia: string;
  doVat: string;
  diaDiem: string;
  /** Tượng đồ vật là suy từ nghĩa của sao */
  doVatSuy?: boolean;
  /** Tượng địa điểm là suy từ nghĩa của sao */
  diaDiemSuy?: boolean;
}

export const TUONG_SAO: Record<string, TuongSao> = {
  "Tử Vi": { he: "Tử Vi", hoaKhi: "Tôn", hoaKhiHan: "尊", nghia: "Tôn quý, trung tâm, chủ kiến", doVat: "Đồ cổ, kim cương, châu báu, xe sang", diaDiem: "Nhà cao tầng, gò đất cao, tiệm vàng" },
  "Thiên Cơ": { he: "Tử Vi", hoaKhi: "Thiện", hoaKhiHan: "善", nghia: "Trí tuệ, khéo léo, ứng biến", doVat: "Xe máy, máy móc nhỏ, đồ kim khí, cây thấp", diaDiem: "Gara xe, phân xưởng, miếu nhỏ" },
  "Thái Dương": { he: "Tử Vi", hoaKhi: "Quý", hoaKhiHan: "貴", nghia: "Quang minh, bác ái, cho đi", doVat: "Đồ điện lớn, mô tơ, điện thoại, dầu mỏ", diaDiem: "Trạm biến áp, trường học, tòa án, đài phát thanh" },
  "Vũ Khúc": { he: "Tử Vi", hoaKhi: "Tài", hoaKhiHan: "財", nghia: "Chính tài, quyết đoán, tụ của", doVat: "Tiền, vàng bạc, máy công cụ", diaDiem: "Ngân hàng, cơ quan thuế, xưởng kim loại" },
  "Thiên Đồng": { he: "Tử Vi", hoaKhi: "Phúc", hoaKhiHan: "福", nghia: "Phúc lành, ôn hòa, an vui", doVat: "Trà, canh, đồ uống, món ngon, la bàn", diaDiem: "Quán ăn, câu lạc bộ, siêu thị, hồ nước" },
  "Liêm Trinh": { he: "Tử Vi", hoaKhi: "Tù", hoaKhiHan: "囚", nghia: "Khuôn phép, nguyên tắc, ràng buộc", doVat: "Đồ điện gia dụng, máy tính, trái cây, đồ da", diaDiem: "Sòng bạc, đất hoang, rừng" },
  "Thiên Phủ": { he: "Thiên Phủ", hoaKhi: "Hiền", hoaKhiHan: "賢", hoaKhiKhac: "Lệnh (kho tài lộc)", nghia: "Kho chứa, bao dung, giữ gìn", doVat: "Vàng, vật quý, nông sản, thổ sản", diaDiem: "Nhà cao tầng, cục thuế" },
  "Thái Âm": { he: "Thiên Phủ", hoaKhi: "Phú", hoaKhiHan: "富", nghia: "Sung túc, tích lũy, nhà cửa", doVat: "Giường, mỹ phẩm, trang sức, đồ gia dụng", diaDiem: "Khách sạn, căn hộ cao cấp, thẩm mỹ viện, ao hồ" },
  "Tham Lang": { he: "Thiên Phủ", hoaKhi: "Đào hoa", hoaKhiHan: "桃花", hoaKhiKhac: "Lý tưởng (理想)", nghia: "Khát vọng, giao tế, đa tài", doVat: "Cây lớn, đồ gỗ, giấy, tác phẩm nghệ thuật", diaDiem: "Rừng, sân vườn, cầu, nơi giải trí" },
  "Cự Môn": { he: "Thiên Phủ", hoaKhi: "Ám", hoaKhiHan: "暗", nghia: "Kín đáo, nghi vấn, khẩu tài", doVat: "Cửa, giấy tờ tùy thân, thuốc tây, đồ ăn vặt", diaDiem: "Ngõ hẹp, ngã ba, cống ngầm, phòng khám, nghĩa trang" },
  "Thiên Tướng": { he: "Thiên Phủ", hoaKhi: "Ấn", hoaKhiHan: "印", nghia: "Uy tín, giữ ấn, công bằng", doVat: "Con dấu, tủ, quần áo, món ăn tinh xảo", diaDiem: "Thác nước, đài phun, nhà gỗ, bách hóa" },
  "Thiên Lương": { he: "Thiên Phủ", hoaKhi: "Ấm", hoaKhiHan: "蔭", nghia: "Che chở, lão thành, phúc thọ", doVat: "Thuốc đông y, trà, hoa lan, cổ phiếu, bảo hiểm", diaDiem: "Bệnh viện, nhà thuốc, chùa lớn, cơ quan hành chính" },
  "Thất Sát": { he: "Thiên Phủ", hoaKhi: "Uy", hoaKhiHan: "威", hoaKhiKhac: "Sát (殺); có sách ghi Tướng (quyền uy)", nghia: "Uy dũng, độc lập, xông pha", doVat: "Máy hạng nặng, đồ kim khí lớn, xe lửa, tàu thủy", diaDiem: "Đồn cảnh sát, doanh trại, nhà ga, sân bay" },
  "Phá Quân": { he: "Thiên Phủ", hoaKhi: "Hao", hoaKhiHan: "耗", nghia: "Phá cũ lập mới, tiêu hao", doVat: "Container, xe kéo lớn, xăng dầu, hải sản", diaDiem: "Biển, chợ đêm, nhà kho, công trường, bãi rác" },
  "Tả Phù": { he: "Tả Hữu Xương Khúc", hoaKhi: "Trợ", hoaKhiHan: "助", nghia: "Tương trợ, sẵn lòng giúp", doVat: "Phụ kiện, đồ đi kèm", diaDiem: "Quầy phụ, cửa hàng bán lẻ", doVatSuy: true },
  "Hữu Bật": { he: "Tả Hữu Xương Khúc", hoaKhi: "Ích", hoaKhiHan: "益", nghia: "Bồi đắp, thêm sức phía sau", doVat: "Đồ dự phòng, đồ bổ sung", diaDiem: "Quầy phụ, cửa hàng bán lẻ", doVatSuy: true },
  "Văn Xương": { he: "Tả Hữu Xương Khúc", hoaKhi: "Văn", hoaKhiHan: "文", nghia: "Học vấn, văn thư, lễ nghi", doVat: "Bằng cấp, khế ước, chi phiếu, giấy bút", diaDiem: "Trường học, tổng đài" },
  "Văn Khúc": { he: "Tả Hữu Xương Khúc", hoaKhi: "Nhạc", hoaKhiHan: "樂", nghia: "Tài nghệ, khẩu tài, nghệ thuật", doVat: "Tiểu thuyết, tạp chí, đồ thủ công, quà tặng", diaDiem: "Ao nước, sân khấu", diaDiemSuy: true },
};

export const NGUON_TUONG_SAO =
  "Bảng hóa khí và tượng của 18 chính tinh (Tử Vi Thái Ninh, chia sẻ miễn phí), vốn tổng hợp từ Phi Tinh Cao Giai Thực Lệ Thiên, Tứ Hóa Tử Vi Đẩu Số Mệnh Lý Học và Phi Tinh Tử Vi Đẩu Số – Thập Nhị Cung Lục Thất Nhị Tượng; đã đối chiếu phần tượng nghĩa với bản dịch Phi tinh tử vi đẩu số (Lương Nhược Du) trong kho tài liệu, hai sách còn lại chưa có để đọc";
