/** Saved catalogue for quick product pick + amount autofill */

export type CatalogProduct = {
  id: string;
  name: string;
  /** Shown alongside product; pasted into Amount when picked */
  rate: string;
};

export function catalogProductUid(): string {
  return `p-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function catalogProductMatchesName(
  p: CatalogProduct,
  productName: string
): boolean {
  return (
    p.name.trim().toLowerCase() === productName.trim().toLowerCase() &&
    p.name.trim().length > 0
  );
}
