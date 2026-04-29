/** Saved MID list for quick selection in orders */

export type SavedMerchantId = {
  id: string;
  /** MID / store ref copied into Merchant ID field */
  merchantId: string;
};

export function savedMerchantIdUid(): string {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function merchantIdCatalogMatchesMid(
  e: SavedMerchantId,
  current: string
): boolean {
  return (
    e.merchantId.trim().toLowerCase() === current.trim().toLowerCase() &&
    e.merchantId.trim().length > 0
  );
}
