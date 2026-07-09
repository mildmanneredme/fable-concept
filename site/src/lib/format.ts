/** THB and range formatting for the ledger. Tabular, honest, no fake precision. */

const bahtFmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

/** "฿128,000". null → em dash. */
export function thb(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `฿${bahtFmt.format(Math.round(value))}`;
}

/** "฿22,000–61,000" */
export function thbRange(low: number, high: number): string {
  if (low === high) return thb(low);
  return `฿${bahtFmt.format(Math.round(low))}–${bahtFmt.format(Math.round(high))}`;
}

/** Plain number with thousands separators, no symbol. */
export function num(value: number): string {
  return bahtFmt.format(Math.round(value));
}

export function money(value: number, symbol: string): string {
  return `${symbol}${bahtFmt.format(Math.round(value))}`;
}
