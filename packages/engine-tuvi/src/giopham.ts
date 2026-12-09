/**
 * Giờ sinh phạm (tục xem giờ sinh của trẻ trong Tử vi dân gian Việt Nam):
 * Kim Xà Thiết Tỏa, Bàng giờ, Quan Sát, Tướng Quân, Diêm Vương, Dạ Đề.
 * Chỉ là tục tính theo ngày giờ sinh âm lịch, không phải kết luận y khoa.
 * Quy tắc đối chiếu từ các bài tổng hợp tục này trên web (tuancaopro.com, vanhoatamlinh.com,
 * tuvi.cohoc.net); mô tả do người soạn tự viết.
 */
import type { Gender } from "./index";

export type GioPhamTen = "Kim Xà Thiết Tỏa" | "Bàng giờ" | "Quan Sát" | "Tướng Quân" | "Diêm Vương" | "Dạ Đề";
export type GioPhamMuc = "nặng" | "vừa" | "nhẹ";

export interface GioPhamHit {
  ten: GioPhamTen;
  muc: GioPhamMuc;
  /** Cách tính ra kết quả, để người xem tự kiểm */
  canCu: string;
}

export interface GioPhamResult {
  /** Chi giờ sinh 0..11 (Tý..Hợi) */
  hourChi: number;
  /** Cung dừng của Kim Xà Thiết Tỏa (chi 0..11) */
  kimXaChi: number;
  mua: "Xuân" | "Hạ" | "Thu" | "Đông";
  hits: GioPhamHit[];
}

const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const mod = (n: number) => ((n % 12) + 12) % 12;
const MUA = ["Xuân", "Hạ", "Thu", "Đông"] as const;

const DIEM_VUONG: number[][] = [[1, 7], [4, 10], [0, 6], [3, 9]];
const DA_DE: number[] = [6, 9, 0, 3];
const TUONG_QUAN: number[][] = [[4, 10, 9], [0, 3, 7], [2, 6, 1], [8, 5, 11]];

/** Chi năm (0 = Tý) của năm âm lịch số `year` */
export const yearChiOf = (year: number) => mod(year - 4);

/**
 * Kim Xà Thiết Tỏa: đặt năm Tý tại cung Tuất, đếm thuận đến năm sinh; coi đó là tháng Giêng,
 * đếm nghịch đến tháng sinh; coi đó là mồng 1, đếm thuận đến ngày sinh; coi đó là giờ Tý,
 * đếm nghịch đến giờ sinh.
 */
export function kimXaChi(yearChi: number, month: number, day: number, hourChi: number): number {
  const nam = mod(10 + yearChi);
  const thang = mod(nam - (month - 1));
  const ngay = mod(thang + (day - 1));
  return mod(ngay - hourChi);
}

export function gioPham(input: { yearChi: number; month: number; day: number; hourChi: number; gender: Gender }): GioPhamResult {
  const { yearChi, month, day, hourChi, gender } = input;
  const mua = Math.floor((month - 1) / 3);
  const hits: GioPhamHit[] = [];
  const kx = kimXaChi(yearChi, month, day, hourChi);
  const chiKx = `năm ${CHI[yearChi]}, tháng ${month}, ngày ${day}, giờ ${CHI[hourChi]} dừng ở cung ${CHI[kx]}`;
  const phamKx = gender === "nam" ? [4, 10] : [1, 7];
  const bangKx = gender === "nam" ? [1, 7] : [4, 10];
  if (phamKx.includes(kx)) hits.push({ ten: "Kim Xà Thiết Tỏa", muc: "nặng", canCu: `${chiKx}; ${gender === "nam" ? "nam" : "nữ"} gặp ${phamKx.map((c) => CHI[c]).join(" hoặc ")} là phạm` });
  else if (bangKx.includes(kx)) hits.push({ ten: "Bàng giờ", muc: "vừa", canCu: `${chiKx}; ${gender === "nam" ? "nam" : "nữ"} gặp ${bangKx.map((c) => CHI[c]).join(" hoặc ")} là bàng giờ` });
  const quanSat = mod(5 - (month - 1));
  if (hourChi === quanSat) hits.push({ ten: "Quan Sát", muc: "nặng", canCu: `tháng ${month} phạm giờ ${CHI[quanSat]}; sinh giờ ${CHI[hourChi]}` });
  const tq = TUONG_QUAN[mua]!;
  if (tq.includes(hourChi)) hits.push({ ten: "Tướng Quân", muc: "nhẹ", canCu: `mùa ${MUA[mua]} phạm giờ ${tq.map((c) => CHI[c]).join(", ")}; sinh giờ ${CHI[hourChi]}` });
  const dv = DIEM_VUONG[mua]!;
  if (dv.includes(hourChi)) hits.push({ ten: "Diêm Vương", muc: "vừa", canCu: `mùa ${MUA[mua]} phạm giờ ${dv.map((c) => CHI[c]).join(", ")}; sinh giờ ${CHI[hourChi]}` });
  if (DA_DE[mua] === hourChi) hits.push({ ten: "Dạ Đề", muc: "nhẹ", canCu: `mùa ${MUA[mua]} phạm giờ ${CHI[DA_DE[mua]!]}; sinh giờ ${CHI[hourChi]}` });
  return { hourChi, kimXaChi: kx, mua: MUA[mua]!, hits };
}
