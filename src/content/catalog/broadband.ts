import type { CatalogPackage } from "@/lib/content/schema";

import { confirmed, contractMonths, pkg, t } from "./helpers";

const mbps = (value: number) => ({ value, unit: "Mbps" as const });
const gbps = (value: number) => ({ value, unit: "Gbps" as const });

const newCustomerFile = "home/WifiHome.data.ts";
const vatExcludedNote = "เว็บเดิมแสดง “(ไม่รวมภาษี)” ทุกแพ็กเกจลูกค้าใหม่";

// New customers, as imported from the old site (dataWifiHome). On 2026-12-01 the owner had all
// seven hidden: they were sample data, and the packages on sale are the confirmed ones below.
const sampleData = "เจ้าของแจ้ง 2026-12-01 ว่าเป็นข้อมูลตัวอย่างจากเว็บเดิม ไม่ใช่แพ็กเกจที่ขายจริง จึงซ่อนไว้";

export const broadbandNew: CatalogPackage[] = [
  pkg({
    id: "fiber-500-499",
    category: "broadband-new",
    group: "new-customer",
    name: t("แพ็กเกจเน็ตบ้านสุดคุ้ม", "Great-value home internet"),
    speed: { download: mbps(500), upload: mbps(500) },
    contract: contractMonths(24),
    price: { amount: 499, per: "month", vat: "excluded" },
    benefits: ["trueid-tv-box", "camera-indoor", "sim-10gb", "wifi-tower"],
    conditions: [t("เลือกสิทธิประโยชน์ได้ 1 อย่าง", "Choose one of the benefits")],
    from: [newCustomerFile, "dataWifiHome id 1"],
    hide: sampleData,
    notes: [
      vatExcludedNote,
      "ชื่อเดิม “แพ็คเกจเน็ตบ้านสุดค้ม!!!” แก้คำสะกดเป็น “สุดคุ้ม”",
      "เว็บเดิมมีข้อความ “ระยะสัญญา 12 เดือน” ในช่องโปรโมชัน ขัดกับสัญญา 24 เดือน จึงยังไม่แสดง",
    ],
  }),
  pkg({
    id: "fiber-700-599",
    category: "broadband-new",
    group: "new-customer",
    name: t("แพ็กเกจสุดคุ้ม", "Great-value package"),
    speed: { download: mbps(700), upload: mbps(700) },
    contract: contractMonths(24),
    price: { amount: 599, per: "month", vat: "excluded" },
    benefits: ["wifi-router", "wifi-tower", "trueid-tv-box", "truevisions-now-joy", "iqiyi-24m", "sim-10gb", "viu-24m"],
    from: [newCustomerFile, "dataWifiHome id 2"],
    hide: sampleData,
    notes: [vatExcludedNote, "ชื่อเดิม “แพ็คเกจสุดค้ม” แก้คำสะกด"],
  }),
  pkg({
    id: "fiber-500-600-cctv",
    category: "broadband-new",
    group: "new-customer",
    name: t("แพ็กเกจฟรีประกันภัยและกล้องวงจรปิด", "Free insurance and security camera"),
    speed: { download: mbps(500), upload: mbps(500) },
    contract: contractMonths(24),
    price: { amount: 600, per: "month", vat: "excluded" },
    benefits: ["wifi-router", "camera-indoor", "sim-10gb", "dhipaya-insurance", "fwd-insurance", "truevisions-now-joy"],
    from: [newCustomerFile, "dataWifiHome id 3"],
    hide: sampleData,
    notes: [vatExcludedNote],
  }),
  pkg({
    id: "fiber-500-650-cctv",
    category: "broadband-new",
    group: "new-customer",
    name: t(
      "แพ็กเกจฟรีประกันภัยและกล้องวงจรปิดใน-นอกบ้าน",
      "Free insurance with indoor and outdoor cameras",
    ),
    speed: { download: mbps(500), upload: mbps(500) },
    contract: contractMonths(24),
    price: { amount: 650, per: "month", vat: "excluded" },
    benefits: [
      "wifi-router",
      "camera-indoor",
      "camera-outdoor",
      "sim-10gb",
      "dhipaya-insurance",
      "fwd-insurance",
      "truevisions-now-joy",
    ],
    from: [newCustomerFile, "dataWifiHome id 4"],
    hide: sampleData,
    notes: [vatExcludedNote],
  }),
  pkg({
    id: "fiber-1g-799",
    category: "broadband-new",
    group: "new-customer",
    name: t("ใหม่! Streaming, Gaming, Working PRO AI 1Gbps", "New! Streaming, Gaming, Working PRO AI 1 Gbps"),
    speed: { download: gbps(1), upload: gbps(1) },
    contract: contractMonths(24),
    price: { amount: 799, per: "month", vat: "excluded" },
    benefits: ["wifi-router-pair", "sim-20gb", "camera-indoor", "gaming-nation", "truevisions-now-joy", "viu-24m"],
    from: [newCustomerFile, "dataWifiHome id 5"],
    hide: sampleData,
    notes: [
      vatExcludedNote,
      "ชื่อเดิม “ใหม่! PStreaming, Gaming, WorkingRO AI 1Gbps” สะกดเพี้ยน แก้เป็น “Streaming, Gaming, Working PRO AI” รอยืนยันชื่อทางการ",
    ],
  }),
  pkg({
    id: "fiber-500-999-netflix",
    category: "broadband-new",
    group: "new-customer",
    name: t("TrueOnline Super Netflix Premium", "TrueOnline Super Netflix Premium"),
    speed: { download: mbps(500), upload: mbps(500) },
    contract: contractMonths(24),
    price: { amount: 999, per: "month", vat: "excluded" },
    benefits: ["wifi-router", "trueid-tv-box", "netflix", "truevisions-now-joy", "sim-10gb"],
    from: [newCustomerFile, "dataWifiHome id 6 (รายการแรกที่ใช้ id 6)"],
    hide: sampleData,
    notes: [vatExcludedNote],
  }),
  pkg({
    id: "fiber-1500-1199",
    category: "broadband-new",
    group: "new-customer",
    name: t("TrueOnline Super Netflix Premium 1.5Gbps", "TrueOnline Super Netflix Premium 1.5 Gbps"),
    speed: { download: gbps(1.5), upload: gbps(1.5) },
    contract: contractMonths(24),
    price: { amount: 1199, per: "month", vat: "excluded" },
    benefits: [
      "wifi-router",
      "wifi-tower",
      "trueid-tv-box",
      "sim-20gb",
      "camera-indoor",
      "viu-24m",
      "gaming-partner",
      "ihavecpu",
      "gaming-nation",
    ],
    from: [newCustomerFile, "dataWifiHome id 6 (รายการที่สองที่ใช้ id 6)"],
    hide: sampleData,
    notes: [
      vatExcludedNote,
      "เว็บเดิมใช้ชื่อเดียวกับแพ็กเกจ 999 บาท แต่ไอคอนสิทธิประโยชน์ไม่มี Netflix และเน้นเกม จึงเติม “1.5Gbps” ท้ายชื่อเพื่อแยก รอยืนยันชื่อจริง",
      "ไอคอนสีแดงรูปวงวน (image 354.png) ระบุชื่อพันธมิตรไม่ได้ ใช้ป้าย “พันธมิตรด้านเกม” ไปก่อน",
    ],
  }),
];

// New customers, from the price posters the owner sent on 2026-11-23 and asked to be entered
// as they are: the internet-only table and the 500/500 sets with a device or a SIM, each a
// group of its own on /broadband; the home page's price table is the internet-only one.
// The posters of the sets state neither VAT nor a term; "ไม่รวม VAT, 24 เดือน" is the owner's
// answer of that day.
const netOnlyPoster = "ภาพตารางราคาเน็ตบ้านอย่างเดียว (เจ้าของส่ง 2026-11-23)";
const setPoster = "ภาพแพ็กเกจเน็ตบ้านไฟเบอร์ 500/500 Mbps 5 แบบ (เจ้าของส่ง 2026-11-23)";
const homeNextPoster = "ภาพโปรโมชั่นเน็ตบ้านไฟเบอร์ home next 8 แถว (เจ้าของส่ง 2026-11-23)";
const setTermNote = "ภาพไม่ระบุ VAT และระยะสัญญา เจ้าของยืนยัน 2026-11-23 ว่าไม่รวม VAT สัญญา 24 เดือน";

const netOnly = (id: string, down: number, up: number, months: 12 | 24, amount: number, from = netOnlyPoster) =>
  confirmed({
    id,
    category: "broadband-new",
    group: "net-only",
    name: t(`เน็ตบ้านอย่างเดียว ${down}/${up} Mbps สัญญา ${months} เดือน`, `Internet only ${down}/${up} Mbps, ${months}-month term`),
    speed: { download: mbps(down), upload: mbps(up) },
    contract: contractMonths(months),
    price: { amount, per: "month", vat: "excluded" },
    from,
  });

const set500 = (
  id: string,
  amount: number,
  name: [th: string, en: string],
  rest: Pick<Parameters<typeof confirmed>[0], "benefits" | "details" | "notes" | "unclear"> & { from?: string },
) =>
  confirmed({
    id,
    category: "broadband-new",
    group: "sets-500",
    name: t(...name),
    speed: { download: mbps(500), upload: mbps(500) },
    contract: contractMonths(24),
    price: { amount, per: "month", vat: "excluded" },
    from: setPoster,
    ...rest,
    notes: [setTermNote, ...(rest.notes ?? [])],
  });

export const broadbandConfirmed: CatalogPackage[] = [
  netOnly("net-500-499-24m", 500, 500, 24, 499),
  netOnly("fiber-500-599-12m", 500, 500, 12, 599),
  netOnly("fiber-1000-500-599", 1000, 500, 24, 599),
  netOnly("fiber-1000-500-699-12m", 1000, 500, 12, 699),
  netOnly("fiber-1000-759", 1000, 1000, 24, 759),
  netOnly("fiber-1000-859-12m", 1000, 1000, 12, 859),
  netOnly("fiber-300-499-12m", 300, 300, 12, 499, "ภาพตารางราคาเน็ตบ้านทรู เน็ตอย่างเดียว ใบที่มีแถว 300/300 Mbps (เจ้าของส่ง 2026-11-23)"),

  set500("fiber-500-598-cctv", 598, ["เน็ตบ้าน + AI CCTV 1 จุด", "Home internet + 1 AI CCTV camera"], {
    benefits: ["camera-indoor"],
    details: [t("AI CCTV 1 จุด พร้อม Cloud", "One AI CCTV camera with cloud storage")],
  }),
  set500("fiber-500-599-mesh", 599, ["เน็ตบ้าน + Mesh WiFi 1 จุด", "Home internet + 1 Mesh WiFi unit"], {
    details: [t("Mesh WiFi 1 จุด", "One Mesh WiFi unit")],
  }),
  set500("fiber-500-619-sim", 619, ["เน็ตบ้าน + ซิมมือถือ", "Home internet + mobile SIM"], {
    benefits: ["sim-20gb"],
  }),
  set500("fiber-500-697-cctv-2", 697, ["เน็ตบ้าน + AI CCTV 2 จุด", "Home internet + 2 AI CCTV cameras"], {
    benefits: ["camera-indoor"],
    details: [t("AI CCTV 2 จุด พร้อม Cloud", "Two AI CCTV cameras with cloud storage")],
  }),
  set500("fiber-500-799-now-ent", 799, ["เน็ตบ้าน + ซิมมือถือ + NOW ENT/TrueID TV", "Home internet + mobile SIM + NOW ENT/TrueID TV"], {
    benefits: ["sim-20gb", "trueid-tv-box"],
    details: [t("NOW ENT ฟรี 24 เดือน", "NOW ENT free for 24 months")],
  }),

  set500("fiber-500-600-tv", 600, ["เน็ตบ้าน + กล่องทีวี + iQIYI และ Viu", "Home internet + TV box + iQIYI and Viu"], {
    from: homeNextPoster,
    benefits: ["trueid-tv-box", "iqiyi-24m", "viu-24m"],
    notes: ["ภาพแสดงกล่องทีวีโดยไม่มีชื่อรุ่น ลงเป็นกล่อง TrueID TV ตามภาพอีกใบที่ใช้กล่องเดียวกัน"],
  }),
  set500("fiber-500-670-cctv-sim", 670, ["เน็ตบ้าน + AI CCTV 1 จุด + ซิมมือถือ", "Home internet + 1 AI CCTV camera + mobile SIM"], {
    from: homeNextPoster,
    benefits: ["camera-indoor"],
    details: [t("ซิมมือถือทรู 5G", "true 5G mobile SIM")],
    notes: ["ภาพไม่ระบุปริมาณเน็ตของซิม จึงยังไม่แสดงจำนวน GB"],
  }),
  set500("fiber-500-717-home-hub", 717, ["เน็ตบ้าน + AI CCTV 1 จุด + TRUEX Home Hub", "Home internet + 1 AI CCTV camera + TRUEX Home Hub"], {
    from: homeNextPoster,
    benefits: ["camera-indoor"],
    details: [t("TRUEX Home Hub", "TRUEX Home Hub")],
  }),
  set500("fiber-500-579-set", 579, ["เน็ตบ้าน + กล้อง + อุปกรณ์เสริม", "Home internet + camera + accessory"], {
    from: homeNextPoster,
    benefits: ["camera-indoor"],
    unclear: "ภาพแสดงกล้อง 1 ตัวกับอุปกรณ์ปุ่มสีแดงที่ไม่มีชื่อกำกับ รอเจ้าของบอกชื่ออุปกรณ์ก่อนแสดง",
  }),
  set500("fiber-500-699-set", 699, ["เน็ตบ้าน + กล้อง 2 จุด + ชุดอุปกรณ์เสริม", "Home internet + 2 cameras + accessory set"], {
    from: homeNextPoster,
    benefits: ["camera-indoor"],
    unclear: "ภาพแสดงกล้อง 2 ตัว อุปกรณ์ปุ่มสีแดง และอุปกรณ์ตัวเล็กอีก 3 ชิ้นที่ไม่มีชื่อกำกับ รอเจ้าของบอกชื่ออุปกรณ์ก่อนแสดง",
  }),
];

const existingFile = "Boardband/Boardband-old.data.ts";
const existingAudience = t("ลูกค้าปัจจุบันที่ใช้แพ็กเกจ 599 บาทขึ้นไป", "Current customers on a 599-baht package or higher");
const noVatNote = "เว็บเดิมไม่ระบุว่ารวม VAT หรือไม่";

// Existing customers: speed boosts and add-ons on /broadband-old.
export const broadbandExisting: CatalogPackage[] = [
  pkg({
    id: "boost-1000-1000",
    category: "broadband-existing",
    group: "speed-boost",
    name: t("แพ็กเกจเพิ่มสปีด 1000/1000 Mbps", "Speed boost to 1000/1000 Mbps"),
    audience: existingAudience,
    speed: { download: mbps(1000), upload: mbps(1000) },
    price: { amount: 199, per: "month", vat: "unknown" },
    from: [existingFile, "PackageMonthy id 1"],
    notes: [noVatNote],
  }),
  pkg({
    id: "boost-1000-500",
    category: "broadband-existing",
    group: "speed-boost",
    name: t("แพ็กเกจเพิ่มสปีด 1000/500 Mbps", "Speed boost to 1000/500 Mbps"),
    audience: existingAudience,
    speed: { download: mbps(1000), upload: mbps(500) },
    price: { amount: 99, per: "month", vat: "unknown" },
    from: [existingFile, "PackageMonthy id 2"],
    notes: [noVatNote],
  }),
  pkg({
    id: "boost-500-500",
    category: "broadband-existing",
    group: "speed-boost",
    name: t("แพ็กเกจเพิ่มสปีด 500/500 Mbps", "Speed boost to 500/500 Mbps"),
    audience: existingAudience,
    speed: { download: mbps(500), upload: mbps(500) },
    price: { amount: 89, per: "month", vat: "unknown" },
    from: [existingFile, "PackageMonthy id 3"],
    notes: [noVatNote],
  }),
  pkg({
    id: "boost-1000-500-gamepack",
    category: "broadband-existing",
    group: "speed-boost",
    name: t("แพ็กเกจเพิ่มสปีด 1000/500 Mbps (GamePack)", "Speed boost to 1000/500 Mbps (GamePack)"),
    audience: existingAudience,
    speed: { download: mbps(1000), upload: mbps(500) },
    price: { amount: 159, per: "month", vat: "unknown" },
    details: [
      t(
        "แบ่งเป็น 2 ช่องทาง: สำหรับเกม 700/300 Mbps และการใช้งานอื่น 300/200 Mbps",
        "Split into two lanes: 700/300 Mbps for gaming and 300/200 Mbps for everything else",
      ),
    ],
    from: [existingFile, "PackageMonthy id 4"],
    notes: [noVatNote, "ถอดข้อความเดิม “แบ่ง 2 ท่อ flexi Gamer : 700/300Mbps Other : 300/200 Mbps” เป็นประโยค"],
  }),
  pkg({
    id: "boost-1000-500-duplicate",
    category: "broadband-existing",
    group: "speed-boost",
    name: t("แพ็กเกจเพิ่มสปีด 1000/500 Mbps", "Speed boost to 1000/500 Mbps"),
    audience: existingAudience,
    speed: { download: mbps(1000), upload: mbps(500) },
    price: { amount: 99, per: "month", vat: "unknown" },
    from: [existingFile, "PackageMonthy id 5"],
    hide: "ซ้ำกับ PackageMonthy id 2 ทุกช่อง",
  }),
  pkg({
    id: "boost-1000-1000-daily",
    category: "broadband-existing",
    group: "speed-boost-daily",
    name: t("แพ็กเกจเพิ่มสปีด 1000/1000 Mbps รายวัน", "Daily speed boost to 1000/1000 Mbps"),
    speed: { download: mbps(1000), upload: mbps(1000) },
    price: { amount: 199, per: "package", vat: "unknown" },
    from: [existingFile, "PackageDaily id 1–2"],
    hide: "แท็บ “รายวัน” มี 2 รายการที่เหมือนกันและราคาเท่าแพ็กรายเดือน 199 บาท ไม่มีระยะเวลา น่าจะเป็นข้อมูลตัวอย่าง รอข้อมูลแพ็กรายวันจริง",
  }),
  pkg({
    id: "addon-cctv",
    category: "broadband-existing",
    group: "add-ons",
    name: t("กล้องวงจรปิด CCTV", "CCTV security camera"),
    audience: t("ลูกค้าทรูออนไลน์", "True Online customers"),
    contract: contractMonths(18),
    price: { amount: 99, per: "month", vat: "unknown" },
    details: [t("ดูย้อนหลังได้ 7 วัน", "Watch recordings from the past 7 days"), t("มีประกัน", "Warranty included")],
    image: "cctv-offer",
    from: [existingFile, "PackgeCCTV id 1"],
    notes: [
      noVatNote,
      "PackgeCCTV id 2 ซ้ำกับรายการนี้แต่ไม่มีคำว่า “มีประกัน” จึงรวมเป็นรายการเดียว รอยืนยันว่ามีประกันหรือไม่",
    ],
  }),
  pkg({
    id: "addon-trueid-tv",
    category: "broadband-existing",
    group: "add-ons",
    name: t("TrueID TV + แพ็กเกจ TrueID", "TrueID TV + TrueID package"),
    audience: t("ลูกค้าทรูออนไลน์", "True Online customers"),
    price: { amount: 99, per: "month", vat: "unknown" },
    image: "trueid-tv-offer",
    from: [existingFile, "PackgeTrueIDTV id 1"],
    notes: [
      noVatNote,
      "ข้อความเดิม “TOL get free OTT Onlineiservice TrueIDTV 99 baht” อ่านไม่เข้าใจ จึงยังไม่แสดง รอข้อความเงื่อนไขที่ถูกต้อง",
    ],
  }),
];
