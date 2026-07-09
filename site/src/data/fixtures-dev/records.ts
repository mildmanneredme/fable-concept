/**
 * DEV FIXTURE — GP-ready English letter produced by the Records Bridge from a
 * synthetic Thai discharge summary. The UI types it in to mimic a stream.
 * INTEGRATION: B1's /api/records streams the equivalent text; swap in dataSource.
 */
export const devRecordsLetter = `Prepared by Patientside Records Bridge — for clinical review by your practitioner.

PATIENT RECORD SUMMARY (translated from Thai)
Source document: discharge summary, Bangkok, dated 14 June 2026.
This is a translation for continuity of care. It is not a medical opinion.

PROCEDURE PERFORMED
Surgical placement of two dental implants in the upper right molar region
(teeth 16 and 17), performed under local anesthesia. Guided bone regeneration
was carried out at both sites at the same appointment. The procedure was
completed without reported complication.

MATERIALS RECORDED
- Implant system: Straumann BLX, 4.1 x 10 mm (x2).
- Graft material: Geistlich Bio-Oss, particulate.
- Lot number recorded on the discharge summary: BLX-24E7-113.
Where a value is not written in the source document, it is marked "not stated"
rather than inferred.

MEDICATIONS PRESCRIBED
- Amoxicillin 500 mg - one capsule three times daily for 5 days.
- Ibuprofen 400 mg - one tablet up to three times daily as needed for pain,
  taken with food.
- Chlorhexidine 0.12% mouth rinse - twice daily for 7 days, from the day after
  surgery.

FOLLOW-UP PROTOCOL (per the treating provider's instructions)
- Soft diet for 10 to 14 days; avoid chewing on the surgical side.
- Suture review at 7 to 10 days.
- Second-stage review and impressions at approximately 3 months, once the
  implants have integrated.

RED-FLAG SYMPTOMS (per the treating provider's instructions)
Seek in-person care promptly for: fever above 38 C, spreading swelling or pus,
bleeding that does not settle with pressure, numbness that does not resolve, or
a loose implant. This list is from the treating provider and does not replace
your own clinician's judgement.

Flagged for your review - not medical or financial advice.
Sample data. Fictional record for demonstration.`;
