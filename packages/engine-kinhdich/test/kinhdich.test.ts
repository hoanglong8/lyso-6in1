import { describe, expect, it } from "vitest";
import { ganzhi, type CalendarSnapshot } from "@lyso/calendar-vn";
import { castCoins, castMaiHoaNumbers, castMaiHoaTime, HEXAGRAMS, bienHaoQuanHe, interpret, napGiap, vuongSuyOf, xungHopQue, type LineValue } from "../src";

const byName = (n: string) => HEXAGRAMS.find((h) => h.name === n)!;

describe("64 quẻ và Bát cung Kinh Phòng", () => {
  it("64 quẻ khác nhau, mỗi cung đúng 8 quẻ", () => {
    expect(new Set(HEXAGRAMS.map((h) => h.lines.join(""))).size).toBe(64);
    const per = new Map<string, number>();
    for (const h of HEXAGRAMS) per.set(h.palace.name, (per.get(h.palace.name) ?? 0) + 1);
    expect([...per.values()]).toEqual(Array(8).fill(8));
  });

  it("thứ tự trong cung khớp bảng Bát cung", () => {
    const PALACES: Record<string, string[]> = {
      Càn: ["Càn", "Cấu", "Độn", "Bĩ", "Quan", "Bác", "Tấn", "Đại Hữu"],
      Khảm: ["Khảm", "Tiết", "Truân", "Ký Tế", "Cách", "Phong", "Minh Di", "Sư"],
      Cấn: ["Cấn", "Bí", "Đại Súc", "Tổn", "Khuê", "Lý", "Trung Phu", "Tiệm"],
      Chấn: ["Chấn", "Dự", "Giải", "Hằng", "Thăng", "Tỉnh", "Đại Quá", "Tùy"],
      Tốn: ["Tốn", "Tiểu Súc", "Gia Nhân", "Ích", "Vô Vọng", "Phệ Hạp", "Di", "Cổ"],
      Ly: ["Ly", "Lữ", "Đỉnh", "Vị Tế", "Mông", "Hoán", "Tụng", "Đồng Nhân"],
      Khôn: ["Khôn", "Phục", "Lâm", "Thái", "Đại Tráng", "Quải", "Nhu", "Tỷ"],
      Đoài: ["Đoài", "Khốn", "Tụy", "Hàm", "Kiển", "Khiêm", "Tiểu Quá", "Quy Muội"],
    };
    for (const [p, list] of Object.entries(PALACES))
      list.forEach((n, rank) => {
        const h = byName(n);
        expect(h.palace.name, n).toBe(p);
        expect(h.palaceRank, n).toBe(rank);
      });
  });

  it("tên đầy đủ", () => {
    expect(byName("Truân").fullName).toBe("Thủy Lôi Truân");
    expect(byName("Thái").fullName).toBe("Địa Thiên Thái");
    expect(byName("Càn").fullName).toBe("Thuần Càn");
  });
});

describe("Lục hào nạp giáp", () => {
  it("Thiên Phong Cấu: Tân Sửu, Tân Hợi, Tân Dậu, Nhâm Ngọ, Nhâm Thân, Nhâm Tuất; thế 1, ứng 4", () => {
    const h = byName("Cấu");
    const ng = napGiap(h);
    expect(ng.map((l) => l.canChi)).toEqual(["Tân Sửu", "Tân Hợi", "Tân Dậu", "Nhâm Ngọ", "Nhâm Thân", "Nhâm Tuất"]);
    expect(ng.map((l) => l.lucThan)).toEqual(["Phụ mẫu", "Tử tôn", "Huynh đệ", "Quan quỷ", "Huynh đệ", "Phụ mẫu"]);
    expect([h.the, h.ung]).toEqual([1, 4]);
  });

  it("Cấu thiếu Thê tài → phục thần Giáp Dần ở hào 2", () => {
    const r = interpret({ method: "xu", note: "", values: [8, 7, 7, 7, 7, 7] });
    expect(r.main.name).toBe("Cấu");
    const ph = r.lines.filter((l) => l.phucThan);
    expect(ph).toHaveLength(1);
    expect(ph[0]!.pos).toBe(2);
    expect(ph[0]!.phucThan!.canChi).toBe("Giáp Dần");
    expect(ph[0]!.phucThan!.lucThan).toBe("Thê tài");
  });

  it("Thủy Hỏa Ký Tế: cung Khảm tam thế, thế 3 ứng 6", () => {
    const h = byName("Ký Tế");
    expect(napGiap(h).map((l) => l.canChi)).toEqual(["Kỷ Mão", "Kỷ Sửu", "Kỷ Hợi", "Mậu Thân", "Mậu Tuất", "Mậu Tý"]);
    expect([h.the, h.ung]).toEqual([3, 6]);
  });

  it("lục thú theo can ngày: ngày Giáp khởi Thanh Long ở hào 1, ngày Mậu khởi Câu Trần", () => {
    const v: LineValue[] = [7, 7, 7, 7, 7, 7];
    expect(interpret({ method: "xu", note: "", values: v }, ganzhi(0, 0)).lines[0]!.lucThu).toBe("Thanh Long");
    expect(interpret({ method: "xu", note: "", values: v }, ganzhi(4, 4)).lines[0]!.lucThu).toBe("Câu Trần");
    expect(interpret({ method: "xu", note: "", values: v }, ganzhi(9, 9)).lines[5]!.lucThu).toBe("Bạch Hổ");
  });

  it("hào động sinh quẻ biến; hỗ quái từ hào 2–5", () => {
    // Càn, động hào 1 → Cấu
    const r = interpret({ method: "xu", note: "", values: [9, 7, 7, 7, 7, 7] });
    expect(r.changed?.name).toBe("Cấu");
    expect(r.movingLines).toEqual([1]);
    expect(interpret({ method: "xu", note: "", values: [7, 8, 7, 8, 7, 8] }).mutual.name).toBe("Vị Tế"); // Ký Tế → hỗ Vị Tế
  });
});

describe("Lập quẻ", () => {
  it("Quan mai chiêm (Thiệu Khang Tiết): năm Thìn tháng 12 ngày 17 giờ Thân → Trạch Hỏa Cách, hào 1 động, biến Hàm", () => {
    const s = { ganzhi: { year: ganzhi(0, 4) }, lunar: { month: 12, day: 17 }, hour: { chi: 8 } } as unknown as CalendarSnapshot;
    const r = interpret(castMaiHoaTime(s));
    expect(r.main.name).toBe("Cách");
    expect(r.movingLines).toEqual([1]);
    expect(r.changed?.name).toBe("Hàm");
    expect(r.maiHoa?.dung.name).toBe("Ly");
    expect(r.maiHoa?.the.name).toBe("Đoài");
  });

  it("Mai Hoa theo số", () => {
    const r = interpret(castMaiHoaNumbers(9, 3));
    expect(r.main.upper.name).toBe("Càn"); // 9 mod 8 = 1
    expect(r.main.lower.name).toBe("Ly");
    expect(r.movingLines).toEqual([6]); // 12 mod 6 = 0 → 6
  });

  it("gieo xu: mỗi hào 6–9, phân bố gần 1:3:3:1", () => {
    let seed = 42;
    const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    const count = { 6: 0, 7: 0, 8: 0, 9: 0 } as Record<number, number>;
    for (let i = 0; i < 4000; i++) for (const v of castCoins(rand).values) count[v]!++;
    const n = 24000;
    expect(count[6]! / n).toBeCloseTo(0.125, 1);
    expect(count[7]! / n).toBeCloseTo(0.375, 1);
    expect(castCoins().values).toHaveLength(6);
  });
});

describe("Vượng suy, nhật nguyệt, biến hào, cục, lục xung/lục hợp (Bốc dịch)", () => {
  it("vượng tướng hưu tù tử theo mùa", () => {
    // 0 Mộc 1 Hỏa 2 Thổ 3 Kim 4 Thủy
    expect([0, 1, 4, 3, 2].map((x) => vuongSuyOf(x, 0))).toEqual(["vượng", "tướng", "hưu", "tù", "tử"]); // mùa Mộc
    expect([2, 3, 1, 0, 4].map((x) => vuongSuyOf(x, 2))).toEqual(["vượng", "tướng", "hưu", "tù", "tử"]); // tháng Thổ
    expect([4, 0, 3, 2, 1].map((x) => vuongSuyOf(x, 4))).toEqual(["vượng", "tướng", "hưu", "tù", "tử"]); // mùa Thủy
  });

  it("đúng 10 quẻ lục xung và 8 quẻ lục hợp", () => {
    const xungHop = (h: (typeof HEXAGRAMS)[number]) => xungHopQue(napGiap(h).map((l) => l.chi));
    const xung = HEXAGRAMS.filter((h) => xungHop(h) === "lục xung").map((h) => h.name).sort();
    const hop = HEXAGRAMS.filter((h) => xungHop(h) === "lục hợp").map((h) => h.name).sort();
    expect(xung).toEqual(["Càn", "Cấn", "Chấn", "Khảm", "Khôn", "Ly", "Tốn", "Đoài", "Đại Tráng", "Vô Vọng"].sort());
    expect(hop).toEqual(["Bĩ", "Thái", "Tiết", "Khốn", "Bí", "Lữ", "Dự", "Phục"].sort());
  });

  const NGAY = ganzhi(6, 10); // Canh Tuất
  const THANG = ganzhi(8, 2); // Nhâm Dần (nguyệt kiến Dần, Mộc vượng)

  it("không truyền tháng/ngày thì không có trạng thái thời gian", () => {
    const r = interpret({ method: "xu", note: "", values: [7, 8, 8, 7, 8, 8] as LineValue[] });
    expect(r.lines.every((l) => l.tg === undefined)).toBe(true);
  });

  it("nguyệt phá, lâm nguyệt, vượng suy theo nguyệt kiến", () => {
    const r = interpret({ method: "xu", note: "", values: [7, 7, 7, 7, 7, 7] as LineValue[] }, NGAY, THANG); // Càn: Tý Dần Thìn Ngọ Thân Tuất
    const byChi = (c: number) => r.lines.find((l) => l.chi === c)!;
    expect(byChi(8).tg!.nguyetPha).toBe(true); // Thân xung Dần
    expect(byChi(8).tg!.luc).toBe("phá");
    expect(byChi(2).tg!.lamNguyet).toBe(true);
    expect(byChi(2).tg!.vuongSuy).toBe("vượng");
    expect(byChi(6).tg!.vuongSuy).toBe("tướng"); // Ngọ Hỏa, mùa Mộc
    expect(byChi(10).tg!.lamNhat).toBe(true); // Tuất lâm ngày Tuất
    expect(byChi(4).tg!.nhatXung).toBe(true); // Thìn xung Tuất
  });

  it("ám động chỉ xảy ra với hào tĩnh, có gốc, bị nhật xung; hào suy bị xung là nhật phá", () => {
    for (let d = 0; d < 60; d += 7)
      for (let m = 0; m < 12; m++) {
        const r = interpret({ method: "xu", note: "", values: [7, 8, 7, 8, 7, 8] as LineValue[] }, ganzhi(d % 10, d % 12), ganzhi(m % 10, m));
        for (const l of r.lines) {
          const t = l.tg!;
          if (t.amDong) expect(t.nhatXung && !l.moving && t.diem >= 1 && !t.nguyetPha).toBe(true);
          if (t.nhatPha) expect(t.nhatXung && !l.moving).toBe(true);
          expect(t.amDong && t.nhatPha).toBe(false);
        }
      }
  });

  it("Dần hóa Mão là tấn thần (Chấn biến Quy Muội, hào 2)", () => {
    const r = interpret({ method: "xu", note: "", values: [7, 6, 8, 7, 8, 8] as LineValue[] }, NGAY, THANG);
    expect(r.main.name).toBe("Chấn");
    expect(r.changed!.name).toBe("Quy Muội");
    const l = r.lines[1]!;
    expect(l.chi).toBe(2);
    expect(l.bien!.chi).toBe(3);
    expect(l.bienHao).toMatchObject({ tan: true, thoai: false, tyHoa: true, phanNgam: false });
  });

  it("tấn thần, thoái thần, hóa mộ, hóa tuyệt, phản ngâm, hồi đầu khắc theo bảng cổ", () => {
    // chỉ số chi: Tý0 Sửu1 Dần2 Mão3 Thìn4 Tỵ5 Ngọ6 Mùi7 Thân8 Dậu9 Tuất10 Hợi11
    const tan: [number, number][] = [[11, 0], [2, 3], [5, 6], [8, 9], [1, 4], [4, 7], [7, 10], [10, 1]];
    for (const [o, b] of tan) {
      expect(bienHaoQuanHe(o, b).tan, `${o}->${b}`).toBe(true);
      expect(bienHaoQuanHe(b, o).thoai, `${b}->${o}`).toBe(true);
    }
    expect(bienHaoQuanHe(3, 8)).toMatchObject({ hoiDauKhac: true, tan: false }); // Mão Mộc hóa Thân Kim
    expect(bienHaoQuanHe(2, 8)).toMatchObject({ hoiDauKhac: true, hoaTuyet: true, phanNgam: true }); // Dần hóa Thân
    expect(bienHaoQuanHe(3, 7).hoaMo).toBe(true); // Mộc mộ tại Mùi
    expect(bienHaoQuanHe(6, 10).hoaMo).toBe(true); // Hỏa mộ tại Tuất
    expect(bienHaoQuanHe(6, 11).hoaTuyet).toBe(true); // Hỏa tuyệt tại Hợi
    expect(bienHaoQuanHe(8, 1).hoaMo).toBe(true); // Kim mộ tại Sửu
    expect(bienHaoQuanHe(0, 4).hoaMo).toBe(true); // Thủy mộ tại Thìn
    expect(bienHaoQuanHe(4, 5).hoaTuyet).toBe(true); // Thổ tuyệt tại Tỵ (thủy thổ đồng cung)
    expect(bienHaoQuanHe(2, 11)).toMatchObject({ hoiDauSinh: true, hoaHop: true }); // Dần hóa Hợi: Thủy sinh Mộc, lục hợp
    expect(bienHaoQuanHe(2, 3, [3, 4], 8)).toMatchObject({ hoaKhong: true, hoaPha: false });
    expect(bienHaoQuanHe(2, 2)).toMatchObject({ phucNgam: true, tyHoa: true });
  });

  it("biến hào luôn nhất quán: tấn/thoái loại trừ nhau, phản ngâm = xung", () => {
    for (let t = 0; t < 400; t++) {
      const r = interpret(castCoins(), ganzhi(t % 10, t % 12), ganzhi((t * 3) % 10, (t * 5) % 12));
      for (const l of r.lines) {
        if (!l.bienHao) continue;
        const b = l.bienHao;
        expect(b.tan && b.thoai).toBe(false);
        expect(b.hoiDauSinh && b.hoiDauKhac).toBe(false);
        expect(b.phanNgam).toBe((l.chi - l.bien!.chi + 12) % 12 === 6);
        expect(b.phucNgam).toBe(l.chi === l.bien!.chi);
      }
    }
  });

  it("tam hợp cục chỉ xuất hiện khi đủ ba chi, ít nhất hai từ hào động/biến", () => {
    let found = 0;
    for (let t = 0; t < 3000; t++) {
      const r = interpret(castCoins(), ganzhi(t % 10, t % 12), ganzhi((t * 7) % 10, (t * 5) % 12));
      const dong = new Set(r.lines.flatMap((l) => (l.moving && l.bien ? [l.chi, l.bien.chi] : [])));
      for (const c of r.cuc) {
        found++;
        expect(c.chi.length).toBe(3);
        expect(c.chi.filter((x) => dong.has(x)).length).toBeGreaterThanOrEqual(2);
        for (const n of c.nhoNhatNguyet) expect([r.day!.chi, r.month!.chi]).toContain(n);
      }
    }
    expect(found).toBeGreaterThan(0);
  });

  it("Mai Hoa nâng cao: hỗ quái, biến quái, đếm sinh/khắc Thể, ứng kỳ", () => {
    const r = interpret(castMaiHoaNumbers(3, 5, 2), NGAY, THANG);
    const mh = r.maiHoa!;
    expect(mh.ho.ha.name).toBe(r.mutual.lower.name);
    expect(mh.ho.thuong.name).toBe(r.mutual.upper.name);
    const m = r.movingLines[0]!;
    expect(mh.bien.quai.name).toBe(m <= 3 ? r.changed!.lower.name : r.changed!.upper.name);
    expect(mh.sinhThe + mh.khacThe).toBeLessThanOrEqual(4);
    expect(mh.theVuongSuy).not.toBeNull();
    if (mh.ungKy) expect(mh.ungKy.so).toBeGreaterThanOrEqual(1);
  });
});
