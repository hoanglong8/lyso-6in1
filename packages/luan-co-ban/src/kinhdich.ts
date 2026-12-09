import { CHI } from "@lyso/calendar-vn";
import { NGU_HANH, type BienHao, type HaoLine, type Reading, type Trigram, type VuongSuy } from "@lyso/engine-kinhdich";
import { CANH_BAO_CHUNG, type LuanCoBan, type Phan, type Y } from "./types";
import { HAO } from "./kinhdich-hao";
import { DUNG_THAN, NGUON_KINHDICH, NGUON_LUC_HAO, QUE, VI_TRI_HAO } from "./kinhdich-data";

export type ViecHoi = keyof typeof DUNG_THAN;

const queY = (n: number) => QUE[n - 1]!;

const ELM = (e: number) => NGU_HANH[e] as string;
const sinhE = (a: number) => (a + 1) % 5;
const khacE = (a: number, b: number) => (b - a + 5) % 5 === 2;
const VS_TONE: Record<VuongSuy, Y["tone"]> = { vượng: "tot", tướng: "tot", hưu: "trung", tù: "xau", tử: "xau" };

/** Ý nghĩa của từng quan hệ hào động – hào biến (tự viết, theo cách luận Bốc dịch) */
function bienYs(b: BienHao): { text: string; tone: Y["tone"] }[] {
  const out: { text: string; tone: Y["tone"] }[] = [];
  if (b.tan) out.push({ text: "hóa tấn thần: đà đang đi lên, việc càng về sau càng có sức", tone: "tot" });
  if (b.thoai) out.push({ text: "hóa thoái thần: đà đi xuống, lực giảm dần theo thời gian", tone: "xau" });
  if (b.hoiDauSinh) out.push({ text: "hóa hồi đầu sinh: được hào biến sinh ngược lại, thêm sức và có chỗ dựa", tone: "tot" });
  if (b.hoiDauKhac) out.push({ text: "hóa hồi đầu khắc: bị chính hào biến khắc lại, tự tổn thương, việc bắt đầu tốt cũng khó giữ", tone: "xau" });
  if (b.tyHoa && !b.tan && !b.thoai && !b.phucNgam) out.push({ text: "hóa tỷ hòa: cùng hành, đổi dạng mà bản chất không đổi", tone: "trung" });
  if (b.hoaMo) out.push({ text: "hóa mộ: sức bị thu vào mộ, tắc nghẽn, bó tay", tone: "xau" });
  if (b.hoaTuyet) out.push({ text: "hóa tuyệt: sức đứt đoạn, khó nối tiếp", tone: "xau" });
  if (b.hoaKhong) out.push({ text: "hóa không: hào biến rơi vào tuần không, kết quả dễ hụt", tone: "xau" });
  if (b.hoaPha) out.push({ text: "hóa phá: hào biến bị nguyệt phá, kết quả tan rã", tone: "xau" });
  if (b.hoaHop && !b.phanNgam) out.push({ text: "hóa hợp: bị hào biến hợp giữ lại nên chưa phát huy hết, đến ngày xung mới thoát", tone: "trung" });
  if (b.phanNgam) out.push({ text: "phản ngâm hào (biến ra hào xung mình): việc đảo ngược, đi rồi lại về", tone: "xau" });
  if (b.phucNgam) out.push({ text: "phục ngâm hào (biến mà chi không đổi): dậm chân tại chỗ, kéo dài", tone: "trung" });
  return out;
}

/** Trạng thái của một hào theo tháng và ngày */
function thoiGianY(l: HaoLine, nhan: string, thang: string, ngay: string): Y | null {
  const t = l.tg;
  if (!t) return null;
  const p: string[] = [`${t.vuongSuy} theo tháng ${thang}`];
  if (t.lamNguyet) p.push("lâm nguyệt kiến, được thời lệnh nâng đỡ");
  if (t.lamNhat) p.push("lâm nhật thần, rất có lực");
  if (t.nguyetPha) p.push("bị nguyệt phá (xung nguyệt kiến): lực như bị vỡ, việc liên quan khó thành, chờ qua tháng hoặc gặp ngày hợp/điền thực mới có lực");
  if (t.nhatXung && !t.nguyetPha) {
    if (l.moving) p.push("bị nhật xung khi đang động: dễ tan lực");
    else if (t.amDong) p.push("tĩnh nhưng có gốc lại bị ngày xung: ám động, ngầm phát động như hào động, có sinh khắc thật");
    else p.push("tĩnh lại suy mà bị ngày xung: nhật phá, tan lực");
  }
  if (t.nhatHop) p.push("được ngày hợp (bị ràng buộc nếu đang cần động)");
  if (t.nhatSinh) p.push("được nhật thần sinh");
  if (t.nhatKhac) p.push("bị nhật thần khắc");
  if (t.nguyetSinh) p.push("được nguyệt kiến sinh");
  if (t.nguyetKhac) p.push("bị nguyệt kiến khắc");
  const tone: Y["tone"] = t.luc === "mạnh" ? "tot" : t.luc === "vừa" ? "trung" : "xau";
  return {
    text: `${nhan} (hào ${l.pos}, ${l.canChi} ${l.element} ${l.lucThan}): ${p.join("; ")}. Xếp vào mức ${t.luc}.`,
    canCu: `tháng ${thang}, ngày ${ngay}`,
    tone,
  };
}

function quanHeQuai(the: Trigram, t: Trigram): { text: string; tone: Y["tone"] } {
  if (t.element === the.element) return { text: "tỷ hòa với Thể (cùng hành, cát nhẹ)", tone: "tot" };
  if (sinhE(t.element) === the.element) return { text: "sinh Thể (cát)", tone: "tot" };
  if (sinhE(the.element) === t.element) return { text: "Thể phải sinh ra (hao tổn)", tone: "xau" };
  if (khacE(the.element, t.element)) return { text: "Thể khắc được (việc thành nhưng chậm)", tone: "trung" };
  return { text: "khắc Thể (hung)", tone: "xau" };
}


export function luanKinhDich(r: Reading, viec?: ViecHoi): LuanCoBan {
  const phan: Phan[] = [];
  const m = queY(r.main.number);
  phan.push({
    title: `Quẻ chủ: ${r.main.fullName}`,
    items: [
      { text: m.y, canCu: `Quẻ số ${r.main.number} (${r.main.han}), ${r.main.upper.name} trên ${r.main.lower.name}` },
      { text: `Lời quẻ: ${m.thoan}` },
      { text: m.khuyen, tone: "trung" },
    ],
  });
  const ho = queY(r.mutual.number);
  const items2: Y[] = [{ text: `Hỗ quái ${r.mutual.fullName} — diễn biến bên trong, quá trình: ${ho.y.toLowerCase()}`, canCu: "Hào 2–4 làm hạ quái, 3–5 làm thượng quái" }];
  if (r.changed) {
    const b = queY(r.changed.number);
    items2.push({ text: `Quẻ biến ${r.changed.fullName} — kết cục, xu hướng sau cùng: ${b.y.toLowerCase()} ${b.khuyen}`, canCu: `Hào động: ${r.movingLines.join(", ")}` });
  } else items2.push({ text: "Không có hào động (tĩnh quái): xem chủ yếu ở lời quẻ chủ; việc ít biến đổi." });
  phan.push({ title: "Diễn biến và kết cục", items: items2 });

  if (r.movingLines.length) {
    phan.push({
      title: "Hào động",
      items: r.movingLines.flatMap((n) => {
        const l = r.lines[n - 1]!;
        const hr = HAO[r.main.number - 1]?.[n - 1];
        const base: Y = {
          text: `Hào ${n}${hr ? ` (“${hr.tu}”)` : ""}: vị trí ${VI_TRI_HAO[n]}. ${l.yang ? "Dương động hóa âm" : "Âm động hóa dương"} — điểm chuyển biến của sự việc nằm ở đây.${hr ? ` ${hr.y}` : ""}${r.movingLines.length > 1 ? "" : " Chỉ có một hào động nên lời hào này là điểm chính của quẻ."}`,
          canCu: `${l.canChi} ${l.lucThan}${l.bien ? ` → ${l.bien.canChi} ${l.bien.lucThan}` : ""}`,
          ...(hr ? { tone: hr.tone } : {}),
        };
        const ys = l.bienHao ? bienYs(l.bienHao) : [];
        return [base, ...ys.map((y) => ({ text: `Hào ${n} ${y.text}.`, tone: y.tone, canCu: `${l.canChi} ${l.element} → ${l.bien!.canChi} ${l.bien!.element}` }))];
      }),
    });
  }

  if (r.maiHoa) {
    const tot = r.maiHoa.relation.includes("cát");
    phan.push({
      title: "Mai Hoa: Thể – Dụng",
      items: [{ text: `${r.maiHoa.relation}. Thể là mình (quái không có hào động), Dụng là việc (quái có hào động).`, canCu: `Thể ${r.maiHoa.the.name}, Dụng ${r.maiHoa.dung.name}`, tone: tot ? "tot" : r.maiHoa.relation.includes("hung") ? "xau" : "trung" }],
    });
    const mh = r.maiHoa;
    const adv: Y[] = [];
    if (mh.theVuongSuy && r.month)
      adv.push({
        text: `Thể ${mh.the.name} (${ELM(mh.the.element)}) sinh vào tháng ${CHI[r.month.chi]}: ${mh.theVuongSuy}. ${mh.theVuongSuy === "vượng" || mh.theVuongSuy === "tướng" ? "Thể được thời, chịu đựng được sinh khắc." : mh.theVuongSuy === "hưu" ? "Thể kém sức, cần được sinh phù mới vững." : "Thể suy yếu theo mùa, gặp khắc thì khó chống, nên lùi hoặc chờ thời."}`,
        canCu: `Thể hành ${ELM(mh.the.element)}, tháng ${CHI[r.month.chi]}`,
        tone: VS_TONE[mh.theVuongSuy],
      });
    const hq = (t: Trigram) => quanHeQuai(mh.the, t);
    const hHa = hq(mh.ho.ha), hTh = hq(mh.ho.thuong), hB = hq(mh.bien.quai);
    adv.push({ text: `Hỗ quái hạ ${mh.ho.ha.name} (${ELM(mh.ho.ha.element)}): ${hHa.text}; hỗ quái thượng ${mh.ho.thuong.name} (${ELM(mh.ho.thuong.element)}): ${hTh.text}. Hỗ quái nói về diễn biến ở giữa chừng.`, tone: hHa.tone === hTh.tone ? hHa.tone : "trung", canCu: `hào 2–4 và 3–5` });
    adv.push({ text: `Biến quái ${mh.bien.quai.name} (${ELM(mh.bien.quai.element)}): ${hB.text}. Biến quái nói về kết cục.`, tone: hB.tone, canCu: `quái dụng sau khi hào ${r.movingLines[0]} đổi` });
    adv.push({
      text: `Trong Dụng, Hỗ, Biến có ${mh.sinhThe} quái sinh Thể và ${mh.khacThe} quái khắc Thể: ${mh.sinhThe > mh.khacThe ? "nghiêng về cát" : mh.khacThe > mh.sinhThe ? "nghiêng về hung" : "cát hung ngang nhau, cần xét thêm mùa và dụng thần"}.`,
      tone: mh.sinhThe > mh.khacThe ? "tot" : mh.khacThe > mh.sinhThe ? "xau" : "trung",
    });
    if (mh.ungKy)
      adv.push({
        text: `Ứng kỳ: lấy số tiên thiên của quái ${mh.ungKy.quai} là ${mh.ungKy.so} (${mh.ungKy.cat ? "quái sinh Thể, báo điều tốt" : "quái khắc Thể, báo điều xấu"}); đơn vị là ngày, tháng hoặc năm tùy việc gấp hay lớn nhỏ — chỉ để tham khảo.`,
        tone: mh.ungKy.cat ? "tot" : "xau",
        canCu: `${mh.ungKy.quai} = ${mh.ungKy.so}`,
      });
    phan.push({ title: "Mai Hoa: hỗ, biến, mùa và ứng kỳ", items: adv });
  }

  // Lục hào
  const the = r.lines.find((l) => l.the)!;
  const ung = r.lines.find((l) => l.ung)!;
  const lh: Y[] = [{ text: `Thế (mình) ở hào ${the.pos}: ${the.canChi} ${the.lucThan}; Ứng (đối phương/việc) ở hào ${ung.pos}: ${ung.canChi} ${ung.lucThan}.`, canCu: `Cung ${r.main.palace.name} ${r.main.palaceRankName}` }];
  if (the.tuanKhong) lh.push({ text: "Thế gặp tuần không: bản thân chưa đủ lực hoặc chưa thật sự quyết; việc dễ hụt.", tone: "xau", canCu: `Tuần không ${r.tuanKhong?.map((z) => CHI[z]).join(" ")}` });
  if (viec) {
    const d = DUNG_THAN[viec]!;
    if (d.lucThan === "Thế") lh.push({ text: `Việc hỏi về bản thân: lấy hào Thế làm dụng thần.` });
    else {
      const ds = r.lines.filter((l) => l.lucThan === d.lucThan);
      const phuc = r.lines.filter((l) => l.phucThan?.lucThan === d.lucThan);
      if (!ds.length && phuc.length)
        lh.push({ text: `Dụng thần ${d.lucThan} (${d.y}) không hiện trong quẻ, phục dưới hào ${phuc[0]!.pos}: việc còn ẩn, chưa lộ rõ, cần thời gian hoặc điều kiện để xuất hiện.`, canCu: `Phục thần ${phuc[0]!.phucThan!.canChi}`, tone: "trung" });
      for (const l of ds) {
        const tags = [l.moving ? "động" : "tĩnh", l.tuanKhong ? "tuần không" : "", l.the ? "trì Thế" : "", l.ung ? "ở Ứng" : ""].filter(Boolean).join(", ");
        const tone = l.tuanKhong ? "xau" : l.moving || l.the ? "tot" : "trung";
        lh.push({
          text: `Dụng thần ${d.lucThan} (${d.y}) ở hào ${l.pos}${l.tuanKhong ? ": đang tuần không — việc chưa thành hoặc trì hoãn" : l.moving ? ": động — việc đang chuyển biến, có kết quả sớm" : l.the ? ": trì Thế — việc gắn chặt với mình" : ": tĩnh — việc ổn định, chậm"}.`,
          canCu: `${l.canChi} ${l.element}, ${tags}`,
          tone,
        });
      }
    }
  } else lh.push({ text: "Chọn loại việc hỏi để xác định dụng thần (công danh, tiền bạc, giấy tờ, con cái, bạn bè, bản thân)." });
  phan.push({ title: "Lục hào: thế, ứng, dụng thần", items: lh });

  // Quẻ lục xung / lục hợp và cục
  const xh: Y[] = [];
  const XH: Record<string, string> = {
    "lục xung": "Quẻ lục xung: các hào đối nhau đều xung, việc có xu hướng tan, đổi, không bền; việc muốn dứt, muốn chia thì thuận, việc muốn kết thì khó giữ",
    "lục hợp": "Quẻ lục hợp: các hào đối nhau đều hợp, việc có xu hướng kết, ổn, hòa thuận; việc muốn kết thì thuận, việc muốn dứt thì khó dứt",
  };
  if (r.xungHop.chu) xh.push({ text: `${XH[r.xungHop.chu]}.`, canCu: `quẻ chủ ${r.main.fullName}`, tone: r.xungHop.chu === "lục hợp" ? "tot" : "trung" });
  if (r.xungHop.bien) xh.push({ text: `Quẻ biến cũng là ${r.xungHop.bien}: ${r.xungHop.bien === "lục hợp" ? "kết cục có xu hướng kết, ổn định" : "kết cục có xu hướng tan, đổi"}.`, canCu: `quẻ biến ${r.changed!.fullName}`, tone: r.xungHop.bien === "lục hợp" ? "tot" : "trung" });
  if (r.xungHop.chu && r.xungHop.bien && r.xungHop.chu !== r.xungHop.bien)
    xh.push({ text: r.xungHop.chu === "lục hợp" ? "Lục hợp biến lục xung: hợp rồi tan, đầu thuận cuối trắc trở." : "Lục xung biến lục hợp: tan rồi hợp, đầu trắc trở cuối được yên.", tone: r.xungHop.chu === "lục hợp" ? "xau" : "tot" });
  const dungHanh = (() => {
    if (!viec) return null;
    const d = DUNG_THAN[viec]!;
    const hao = d.lucThan === "Thế" ? the : r.lines.find((l) => l.lucThan === d.lucThan);
    return hao ? { hanh: NGU_HANH.indexOf(hao.element as (typeof NGU_HANH)[number]), ten: d.lucThan === "Thế" ? "hào Thế" : `dụng thần ${d.lucThan}` } : null;
  })();
  for (const c of r.cuc) {
    const hi = NGU_HANH.indexOf(c.hanh as (typeof NGU_HANH)[number]);
    let ket = "";
    let tone: Y["tone"] = "trung";
    if (dungHanh) {
      if (hi === dungHanh.hanh || sinhE(hi) === dungHanh.hanh) { ket = `; cục ${c.hanh} sinh/phò ${dungHanh.ten}, rất có lợi`; tone = "tot"; }
      else if (khacE(hi, dungHanh.hanh)) { ket = `; cục ${c.hanh} khắc ${dungHanh.ten}, bất lợi lớn`; tone = "xau"; }
      else if (sinhE(dungHanh.hanh) === hi) { ket = `; ${dungHanh.ten} bị cục ${c.hanh} rút sức`; tone = "xau"; }
      else { ket = `; ${dungHanh.ten} khắc được cục ${c.hanh}, nhưng phải tốn sức`; }
    }
    xh.push({
      text: `Hào động, hào biến ${c.nhoNhatNguyet.length ? "cùng nhật nguyệt " : ""}hợp thành tam hợp cục ${c.hanh} (${c.chi.map((z) => CHI[z]).join(" – ")}): sức ${c.hanh} dồn lại rất mạnh, thành thế quyết định${ket}.`,
      canCu: c.nhoNhatNguyet.length ? `nhật/nguyệt góp ${c.nhoNhatNguyet.map((z) => CHI[z]).join(", ")}` : undefined,
      tone,
    });
  }
  if (xh.length) phan.push({ title: "Quẻ lục xung/lục hợp và tam hợp cục", items: xh });

  // Thời lệnh: tháng, ngày
  if (r.month && r.day) {
    const thang = CHI[r.month.chi]!;
    const ngay = r.day.name;
    const picks: { l: HaoLine; nhan: string }[] = [{ l: the, nhan: "Thế" }];
    if (viec) {
      const d = DUNG_THAN[viec]!;
      if (d.lucThan !== "Thế") for (const l of r.lines.filter((x) => x.lucThan === d.lucThan && !x.the)) picks.push({ l, nhan: `Dụng thần ${d.lucThan}` });
    }
    for (const n of r.movingLines) if (!picks.some((x) => x.l.pos === n)) picks.push({ l: r.lines[n - 1]!, nhan: "Hào động" });
    const tl: Y[] = [
      { text: `Tháng ${thang} (nguyệt kiến, hành ${ELM(NGU_HANH.indexOf(["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"][[2, 4, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4][r.month.chi]!] as (typeof NGU_HANH)[number]))}) và ngày ${ngay} quyết định hào nào có lực: lâm hoặc được nhật nguyệt sinh thì mạnh, bị nguyệt phá hoặc khắc thì yếu.`, canCu: `tháng ${r.month.name} (theo tiết khí), ngày ${ngay}` },
    ];
    for (const x of picks) {
      const y = thoiGianY(x.l, x.nhan, thang, ngay);
      if (y) tl.push(y);
    }
    phan.push({ title: "Thời lệnh: vượng suy theo tháng và ngày", items: tl });
  }

  return {
    mon: "Kinh dịch",
    tomTat: `${r.main.fullName}${r.changed ? ` biến ${r.changed.fullName}` : " (tĩnh)"}: ${m.y.toLowerCase()}`,
    phan,
    nguon: [NGUON_KINHDICH, ...NGUON_LUC_HAO],
    canhBao: [CANH_BAO_CHUNG, "Lời hào (phiên âm) và ý nghĩa 384 hào do người soạn tự viết, tham khảo theo cách luận phổ biến; gieo nhiều hào động thì chỉ lấy các hào đó làm điểm chuyển biến, không thay cho việc xét thế ứng và dụng thần."],
  };
}
