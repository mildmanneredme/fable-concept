#!/usr/bin/env node
/**
 * Generates the sample documents shipped in site/public/samples:
 *   quote-s1.pdf  — Siam Smile Institute (the honest, expensive quote)
 *   quote-s2.pdf  — Sukhumvit 33 Dental Studio (the cheap-looking, dangerous quote)
 *   quote-s3.pdf  — Chao Phraya International Dental (the middle quote)
 *   quote-s2-photo.jpg — a "phone photo of the printed s2 quote" for the upload path
 *   thai-discharge-1.pdf — a synthetic Thai-language dental discharge summary
 *
 * All three quotes describe the SAME clinical case (2 upper-molar implants + crowns)
 * but are deliberately, visually distinct — different letterheads, fonts and layouts,
 * so they read as three unrelated real-world documents. Every file is clearly labeled
 * as a fictional sample. Rendered HTML -> PDF via Playwright (print-to-PDF).
 */
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { mkdir } from "node:fs/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "../public/samples");

const SAMPLE_FOOTER = "Sample document — fictional clinic, created for demonstration.";

const money = (n) => "฿" + n.toLocaleString("en-US");

/* ------------------------------------------------------------------ s1 ---- */
// Siam Smile Institute — classic serif, centered monogram, formal estimate.
function s1Html() {
  const rows = [
    ["Diagnostic imaging — CBCT (3D) & panoramic X-ray", "1", money(4500), money(4500)],
    ["Consultation & digital treatment planning", "1", money(2000), money(2000)],
    ["Dental implant — Straumann BLX, Roxolid SLActive (4.0×10mm)", "2", money(48000), money(96000)],
    ["Bone graft — Bio-Oss xenograft, per site", "2", money(12000), money(24000)],
    ["Crown — monolithic zirconia", "2", money(16000), money(32000)],
    ["Medications — Amoxicillin 500mg course, analgesics, chlorhexidine rinse", "1", "Included", money(1200)],
    ["Post-operative follow-up visits (suture removal, healing checks, crown fit)", "4", "Included", "—"],
  ];
  const body = rows
    .map(
      (r) => `<tr>
        <td class="desc">${r[0]}</td>
        <td class="num">${r[1]}</td>
        <td class="num">${r[2]}</td>
        <td class="num">${r[3]}</td>
      </tr>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    body { font-family: 'Palatino Linotype','Book Antiqua',Georgia,serif; color:#2a2620; margin:0; padding:54px 60px; font-size:12.5px; line-height:1.5; }
    .head { text-align:center; border-bottom:2px solid #7a5c1e; padding-bottom:18px; margin-bottom:6px; }
    .monogram { font-family:Georgia,serif; font-size:30px; letter-spacing:3px; color:#7a5c1e; font-weight:700; }
    .clinic { font-family:Georgia,serif; font-size:23px; letter-spacing:2px; margin-top:6px; color:#2a2620; }
    .sub { font-size:11px; letter-spacing:2px; text-transform:uppercase; color:#8a7d63; margin-top:6px; }
    .addr { text-align:center; font-size:11px; color:#6b6250; margin:10px 0 26px; }
    .title { text-align:center; font-size:15px; letter-spacing:5px; text-transform:uppercase; margin:8px 0 22px; color:#7a5c1e; }
    .meta { display:flex; justify-content:space-between; font-size:11.5px; color:#4a4436; margin-bottom:18px; }
    table { width:100%; border-collapse:collapse; }
    thead th { text-align:left; font-size:10.5px; letter-spacing:1px; text-transform:uppercase; color:#8a7d63; border-bottom:1.5px solid #7a5c1e; padding:6px 8px; }
    th.num, td.num { text-align:right; white-space:nowrap; }
    tbody td { padding:9px 8px; border-bottom:1px solid #e4dcc9; vertical-align:top; }
    td.desc { width:56%; }
    .total-row td { border-top:2px solid #7a5c1e; border-bottom:none; font-weight:700; font-size:14px; padding-top:12px; }
    .terms { margin-top:26px; font-size:11.5px; color:#4a4436; }
    .terms h4 { font-size:11px; letter-spacing:1.5px; text-transform:uppercase; color:#7a5c1e; margin:16px 0 5px; }
    .footer { margin-top:34px; padding-top:12px; border-top:1px solid #d8cfba; font-size:10px; font-style:italic; color:#9a8f76; text-align:center; }
  </style></head><body>
    <div class="head">
      <div class="monogram">S·S·I</div>
      <div class="clinic">Siam Smile Institute</div>
      <div class="sub">Implant &amp; Restorative Dentistry</div>
    </div>
    <div class="addr">128 Ratchadamri Road, Ratchaprasong, Pathum Wan, Bangkok 10330 · +66 2 000 0001 · care@siamsmile.example</div>
    <div class="title">Treatment Estimate</div>
    <div class="meta">
      <div><strong>Prepared for:</strong> R. T. (sample patient) &nbsp;·&nbsp; Ref: SSI-2026-0142</div>
      <div><strong>Date:</strong> 12 June 2026 &nbsp;·&nbsp; Valid 60 days</div>
    </div>
    <div style="font-size:11.5px;color:#4a4436;margin-bottom:14px;">
      Treatment plan: replacement of upper first molars (teeth 16 &amp; 26) with two endosseous implants and monolithic zirconia crowns, including guided bone regeneration at both sites.
    </div>
    <table>
      <thead><tr><th>Procedure / item</th><th class="num">Qty</th><th class="num">Unit (THB)</th><th class="num">Total (THB)</th></tr></thead>
      <tbody>
        ${body}
        <tr class="total-row"><td colspan="3">Total estimate (all-inclusive)</td><td class="num">${money(159700)}</td></tr>
      </tbody>
    </table>
    <div class="terms">
      <h4>Warranty</h4>
      5-year written warranty on implant fixtures and crowns. Covers failure of osseointegration and material
      defects. Excludes smoking-related failure and missed maintenance visits.
      <h4>Revision &amp; complication policy</h4>
      In the event of implant failure within the warranty period, a replacement fixture and surgery are provided
      at no charge; a failed crown is remade at no charge. Complications reviewed at the clinic or by video.
      <h4>Anaesthesia</h4>
      Local anaesthesia included. Optional IV sedation ฿8,000 on request.
    </div>
    <div class="footer">${SAMPLE_FOOTER}</div>
  </body></html>`;
}

/* ------------------------------------------------------------------ s2 ---- */
// Sukhumvit 33 Dental Studio — bright modern marketing flyer, big price, thin detail.
function s2Html() {
  const rows = [
    ["Titanium dental implant", "2", money(30000), money(60000)],
    ["Porcelain crown", "2", money(15000), money(30000)],
    ["Consultation", "1", "Complimentary", "—"],
  ];
  const body = rows
    .map(
      (r) => `<tr>
        <td class="desc">${r[0]}</td>
        <td class="num">${r[1]}</td>
        <td class="num">${r[2]}</td>
        <td class="num">${r[3]}</td>
      </tr>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing:border-box; }
    body { font-family:'Helvetica Neue',Arial,'Segoe UI',sans-serif; color:#1c2733; margin:0; padding:0; font-size:13px; }
    .band { background:linear-gradient(90deg,#00b4c6,#0a8fb0); color:#fff; padding:38px 54px 30px; }
    .brand { font-size:26px; font-weight:800; letter-spacing:-0.5px; }
    .brand span { font-weight:300; }
    .tagline { font-size:12px; opacity:.9; margin-top:4px; letter-spacing:.5px; }
    .wrap { padding:34px 54px 48px; }
    .pkg { display:flex; align-items:flex-end; justify-content:space-between; background:#f2fbfc; border:1px solid #cdeef3; border-radius:8px; padding:22px 26px; margin-bottom:26px; }
    .pkg .label { font-size:13px; font-weight:700; color:#0a8fb0; text-transform:uppercase; letter-spacing:1px; }
    .pkg .name { font-size:19px; font-weight:700; margin-top:4px; }
    .pkg .price { text-align:right; }
    .pkg .price .was { font-size:13px; color:#9aa7b2; text-decoration:line-through; }
    .pkg .price .now { font-size:34px; font-weight:800; color:#0a8fb0; }
    table { width:100%; border-collapse:collapse; margin-bottom:8px; }
    thead th { text-align:left; font-size:11px; text-transform:uppercase; letter-spacing:.5px; color:#7c8b98; border-bottom:2px solid #e3ebf1; padding:8px 8px; }
    th.num, td.num { text-align:right; white-space:nowrap; }
    tbody td { padding:11px 8px; border-bottom:1px solid #eef3f7; }
    td.desc { width:56%; font-weight:500; }
    .total { display:flex; justify-content:flex-end; gap:24px; align-items:center; margin-top:14px; font-size:18px; }
    .total b { font-size:22px; color:#0a8fb0; }
    .perks { margin-top:26px; display:flex; gap:26px; font-size:12px; color:#3a4a58; }
    .perks div b { color:#0a8fb0; }
    .footer { margin-top:34px; font-size:10px; font-style:italic; color:#9aa7b2; text-align:center; }
  </style></head><body>
    <div class="band">
      <div class="brand">Sukhumvit <span>33</span> Dental Studio</div>
      <div class="tagline">Smart smiles · Sukhumvit Soi 33, Bangkok · LINE @skv33dental</div>
    </div>
    <div class="wrap">
      <div class="pkg">
        <div>
          <div class="label">Implant Package</div>
          <div class="name">2 × Dental Implant + Porcelain Crown</div>
        </div>
        <div class="price">
          <div class="was">usual ฿110,000</div>
          <div class="now">฿90,000</div>
        </div>
      </div>
      <table>
        <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Unit</th><th class="num">Total</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
      <div class="total"><span>Package total</span><b>${money(90000)}</b></div>
      <div class="perks">
        <div><b>Warranty:</b> Yes</div>
        <div><b>Free</b> airport pickup</div>
        <div><b>English</b>-speaking staff</div>
      </div>
      <div class="footer">${SAMPLE_FOOTER}</div>
    </div>
  </body></html>`;
}

/* ------------------------------------------------------------------ s3 ---- */
// Chao Phraya International Dental — corporate hospital IPD style, boxed header, bilingual.
function s3Html() {
  const rows = [
    ["Panoramic X-ray &amp; CBCT (3D imaging)", "การเอกซเรย์ 3 มิติ", "1", money(4000)],
    ["Consultation &amp; treatment plan", "ปรึกษาและวางแผน", "1", money(1500)],
    ["Dental implant — Osstem TS III (4.0×10mm)", "รากฟันเทียม Osstem", "2", money(76000)],
    ["Crown — zirconia", "ครอบฟันเซอร์โคเนีย", "2", money(28000)],
    ["Bone graft", "ปลูกกระดูก", "if required — assessed on the day (TBD)", "—"],
    ["Medications — antibiotics &amp; analgesics", "ยาปฏิชีวนะและยาแก้ปวด", "Included", money(1000)],
    ["Airport &amp; hotel transfer", "รับส่งสนามบิน/โรงแรม", "Included", "—"],
  ];
  const body = rows
    .map(
      (r) => `<tr>
        <td class="desc"><div>${r[0]}</div><div class="th">${r[1]}</div></td>
        <td class="num">${r[2]}</td>
        <td class="num">${r[3]}</td>
      </tr>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing:border-box; }
    body { font-family:'Trebuchet MS','Segoe UI',Tahoma,sans-serif; color:#1f2a33; margin:0; padding:0; font-size:12.5px; }
    .top { display:flex; align-items:center; gap:16px; background:#12324f; color:#fff; padding:22px 46px; }
    .logo { width:46px; height:46px; border:2px solid #7fb0d6; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:16px; letter-spacing:1px; color:#cfe4f4; }
    .top h1 { font-size:19px; margin:0; letter-spacing:.5px; }
    .top .th { font-size:12px; color:#a9c6dd; margin-top:2px; }
    .ipd { margin-left:auto; text-align:right; font-size:10.5px; color:#bcd3e6; }
    .barcode { font-family:'Courier New',monospace; letter-spacing:1px; }
    .strip { background:#eef4f9; border-bottom:1px solid #d5e2ec; padding:10px 46px; font-size:11px; color:#3d5568; display:flex; justify-content:space-between; }
    .body { padding:26px 46px 40px; }
    .doct { font-size:14px; letter-spacing:3px; text-transform:uppercase; color:#12324f; border-bottom:2px solid #12324f; padding-bottom:8px; margin-bottom:16px; }
    table { width:100%; border-collapse:collapse; }
    thead th { text-align:left; font-size:10.5px; text-transform:uppercase; letter-spacing:.5px; color:#5a7285; background:#f4f8fb; border-top:1px solid #d5e2ec; border-bottom:1px solid #d5e2ec; padding:8px; }
    th.num, td.num { text-align:right; white-space:nowrap; }
    tbody td { padding:9px 8px; border-bottom:1px solid #e6eef4; vertical-align:top; }
    td.desc { width:60%; }
    td .th { font-size:10.5px; color:#8397a7; }
    .total-row td { border-top:2px solid #12324f; border-bottom:none; font-weight:700; font-size:14px; padding-top:11px; color:#12324f; }
    .notes { margin-top:22px; font-size:11px; color:#3d5568; }
    .notes h4 { font-size:10.5px; letter-spacing:1px; text-transform:uppercase; color:#12324f; margin:14px 0 4px; }
    .footer { margin-top:30px; padding-top:10px; border-top:1px solid #d5e2ec; font-size:10px; font-style:italic; color:#8397a7; text-align:center; }
  </style></head><body>
    <div class="top">
      <div class="logo">CP</div>
      <div>
        <h1>Chao Phraya International Dental</h1>
        <div class="th">ศูนย์ทันตกรรมนานาชาติเจ้าพระยา</div>
      </div>
      <div class="ipd">International Patient Services<br><span class="barcode">HN 26-004182</span></div>
    </div>
    <div class="strip">
      <span>Charoen Nakhon Road, Khlong San, Bangkok 10600</span>
      <span>Quotation No. CPID-Q-26-0731 · 12 Jun 2026</span>
    </div>
    <div class="body">
      <div class="doct">Dental Treatment Quotation</div>
      <div style="font-size:11.5px;color:#3d5568;margin-bottom:14px;">
        Patient: R. T. (sample) · Plan: two implants with zirconia crowns, upper molars (16, 26).
      </div>
      <table>
        <thead><tr><th>Procedure / item</th><th class="num">Qty / note</th><th class="num">Total (THB)</th></tr></thead>
        <tbody>
          ${body}
          <tr class="total-row"><td>Subtotal (excludes conditional items marked TBD)</td><td class="num"></td><td class="num">${money(110500)}</td></tr>
        </tbody>
      </table>
      <div class="notes">
        <h4>Warranty</h4>
        3-year warranty on the implant fixture and 2-year warranty on the crown, provided in writing.
        <h4>Revision policy</h4>
        Revision of a failed implant within the warranty period is carried out at no charge.
        <h4>Note</h4>
        Bone graft is quoted only if required and is assessed at the time of surgery. Number of follow-up
        visits is confirmed after the treatment plan is finalised.
      </div>
      <div class="footer">${SAMPLE_FOOTER}</div>
    </div>
  </body></html>`;
}

/* --------------------------------------------------------- thai discharge -- */
// SINGLE SOURCE OF TRUTH: the visible text rendered here is mirrored verbatim in the
// Records Bridge on-screen "source" (THAI_DOC in site/src/components/sections/AftercareBridge.tsx).
// Keep them identical — the demo streams the live translation of THIS PDF next to that text,
// so any drift makes the anti-hallucination feature look like it invented facts.
function thaiHtml() {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
    * { box-sizing:border-box; }
    body { font-family:'Sarabun','Noto Sans Thai','Thonburi','Leelawadee UI','Tahoma',sans-serif; color:#20242b; margin:0; padding:50px 56px; font-size:13px; line-height:1.7; }
    .head { border-bottom:2px solid #2c6b57; padding-bottom:12px; margin-bottom:14px; }
    .clinic { font-size:20px; font-weight:700; color:#20242b; }
    .clinic .en { font-size:12px; color:#5c6b64; font-weight:400; }
    .addr { font-size:11px; color:#5c6b64; margin-top:4px; }
    .doct { text-align:center; font-size:16px; font-weight:700; margin:8px 0 16px; color:#2c6b57; }
    .grid { display:flex; justify-content:space-between; font-size:12px; border:1px solid #d9e2dd; border-radius:4px; padding:10px 14px; margin-bottom:16px; background:#f5f8f6; }
    h3 { font-size:13.5px; color:#2c6b57; margin:16px 0 4px; border-bottom:1px solid #d9e2dd; padding-bottom:3px; }
    ul { margin:4px 0 4px 18px; padding:0; }
    li { margin:3px 0; }
    .lot { font-family:'Courier New',monospace; background:#eef4f1; padding:1px 5px; border-radius:3px; }
    .warn { border-left:3px solid #b03a2e; background:#fbeeec; padding:8px 12px; margin-top:6px; color:#7a241b; }
    .sign { margin-top:22px; font-size:12px; }
    .footer { margin-top:26px; padding-top:10px; border-top:1px solid #d9e2dd; font-size:10.5px; font-style:italic; color:#8a938d; text-align:center; }
  </style></head><body>
    <div class="head">
      <div class="clinic">สถาบันทันตกรรมสยามสไมล์ <span class="en">(Siam Smile Institute — คลินิกสมมติ)</span></div>
      <div class="addr">128 ถนนราชดำริ แขวงลุมพินี เขตปทุมวัน กรุงเทพฯ 10330 · โทร 02-000-0001</div>
    </div>
    <div class="doct">ใบสรุปการรักษาและการดูแลหลังผ่าตัด</div>
    <div class="grid">
      <div><strong>ผู้ป่วย:</strong> นาย อาร์. ที. (ผู้ป่วยตัวอย่าง) · <strong>HN:</strong> PS-DEMO-0001 · <strong>อายุ:</strong> 58 ปี</div>
      <div><strong>วันที่:</strong> 12 มิถุนายน 2569</div>
    </div>

    <h3>การวินิจฉัย</h3>
    สูญเสียฟันกรามบนซี่ที่ 16 และ 26 ร่วมกับการละลายของกระดูกเบ้าฟันบางส่วน

    <h3>หัตถการที่ทำ</h3>
    <ul>
      <li>ผ่าตัดฝังรากฟันเทียมบริเวณฟันซี่ 16 และ 26 จำนวน 2 ราก พร้อมปลูกกระดูก (bone graft) ทั้งสองตำแหน่ง</li>
      <li>รากฟันเทียมยี่ห้อ Straumann BLX ขนาด 4.0 × 10 มม. · หมายเลขล็อต (Lot No.): <span class="lot">BLX-4010-2246A</span></li>
      <li>วัสดุปลูกกระดูก Bio-Oss · หมายเลขล็อต: <span class="lot">55A-2251</span></li>
      <li>ให้ยาชาเฉพาะที่ (local anaesthesia) ระหว่างทำหัตถการ</li>
    </ul>

    <h3>ยาที่สั่งจ่าย</h3>
    <ul>
      <li>Amoxicillin 500 มก. รับประทานครั้งละ 1 แคปซูล วันละ 3 ครั้ง หลังอาหาร นาน 7 วัน</li>
      <li>Ibuprofen 400 มก. รับประทานครั้งละ 1 เม็ด ทุก 8 ชั่วโมง เมื่อมีอาการปวด</li>
      <li>น้ำยาบ้วนปาก Chlorhexidine 0.12% บ้วนปากวันละ 2 ครั้ง นาน 14 วัน</li>
    </ul>

    <h3>คำแนะนำการดูแลหลังผ่าตัด</h3>
    <ul>
      <li>ประคบเย็นบริเวณแก้มใน 24 ชั่วโมงแรก งดบ้วนปากแรงและงดสูบบุหรี่</li>
      <li>รับประทานอาหารอ่อน หลีกเลี่ยงการเคี้ยวบริเวณที่ผ่าตัด</li>
    </ul>

    <h3>แผนการนัดติดตามอาการ (Follow-up)</h3>
    <ul>
      <li>นัดตัดไหมและตรวจแผลใน 7–10 วัน</li>
      <li>นัดตรวจการยึดติดของกระดูกกับรากเทียม (osseointegration) ใน 3 เดือน</li>
      <li>นัดพิมพ์ปากและใส่ครอบฟันถาวร (zirconia) ใน 4–6 เดือน</li>
    </ul>

    <h3>สัญญาณอันตราย — ควรรีบกลับมาพบทันตแพทย์</h3>
    <div class="warn">มีไข้สูงเกิน 38.5°C, บวมมากขึ้นหลังวันที่ 3, เลือดออกไม่หยุด, หรือปวดรุนแรงที่ยาแก้ปวดไม่บรรเทา</div>

    <div class="sign">
      ทันตแพทย์ผู้ทำการรักษา: ทพญ. ก. (ทันตแพทย์ตัวอย่าง) · เลขที่ใบประกอบวิชาชีพ: ท.ตัวอย่าง-0000
    </div>
    <div class="footer">เอกสารตัวอย่าง — คลินิกสมมติ จัดทำเพื่อการสาธิต · ${SAMPLE_FOOTER}</div>
  </body></html>`;
}

/* ---------------------------------------------------- photo-of-paper wrap -- */
// Wrap the s2 quote (isolated in an iframe) to look like a phone photo of a
// printed page — slight rotation, perspective and drop shadow, kept legible.
function photoWrap(innerDocHtml) {
  const srcdoc = innerDocHtml.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body { margin:0; padding:0; }
    body { width:1100px; height:1500px; position:relative;
      background: radial-gradient(1200px 900px at 40% 20%, #6a6157, #3b352d 75%);
      display:flex; align-items:center; justify-content:center; overflow:hidden; }
    .paper { background:#fff; box-shadow:0 30px 60px rgba(0,0,0,.55), 0 6px 14px rgba(0,0,0,.4);
      transform: rotate(-2.4deg) perspective(1600px) rotateX(2deg); transform-origin:center;
      border-radius:2px; overflow:hidden; }
    .paper iframe { width:760px; height:1060px; border:0; display:block; }
    .glare { position:absolute; inset:0; pointer-events:none; background:
      linear-gradient(115deg, rgba(255,255,255,.13) 0%, rgba(255,255,255,0) 32%);
      mix-blend-mode:screen; }
  </style></head><body>
    <div class="paper"><iframe srcdoc="${srcdoc}"></iframe></div>
    <div class="glare"></div>
  </body></html>`;
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const pdf = async (html, file) => {
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.pdf({
      path: path.join(OUT, file),
      format: "A4",
      printBackground: true,
      margin: { top: "0", bottom: "0", left: "0", right: "0" },
    });
    console.log("wrote", file);
  };

  await pdf(s1Html(), "quote-s1.pdf");
  await pdf(s2Html(), "quote-s2.pdf");
  await pdf(s3Html(), "quote-s3.pdf");
  await pdf(thaiHtml(), "thai-discharge-1.pdf");

  // Photo-of-paper JPEG of s2: the whole s2 quote (in an iframe) on a desk.
  await page.setViewportSize({ width: 1100, height: 1500 });
  await page.setContent(photoWrap(s2Html()), { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  await page.screenshot({
    path: path.join(OUT, "quote-s2-photo.jpg"),
    type: "jpeg",
    quality: 84,
    clip: { x: 0, y: 0, width: 1100, height: 1500 },
  });
  console.log("wrote quote-s2-photo.jpg");

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
