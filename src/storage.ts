import type { CatalogProduct } from "./products";
import type { SavedMerchantId } from "./merchantIds";

const KEY_FROM = "delivery-label-templates-from";
const KEY_TO = "delivery-label-templates-to";
const KEY_PRODUCT_CATALOG = "delivery-label-product-catalog";
const KEY_MERCHANT_ID_CATALOG = "delivery-label-merchant-id-catalog";

export type AddressTemplate = { id: string; name: string; body: string };

function loadTemplates(key: string): AddressTemplate[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is AddressTemplate =>
        typeof x === "object" &&
        x !== null &&
        "id" in x &&
        "name" in x &&
        "body" in x
    );
  } catch {
    return [];
  }
}

function saveTemplates(key: string, list: AddressTemplate[]) {
  localStorage.setItem(key, JSON.stringify(list));
}

export function getFromTemplates(): AddressTemplate[] {
  return loadTemplates(KEY_FROM);
}

export function getToTemplates(): AddressTemplate[] {
  return loadTemplates(KEY_TO);
}

export function saveFromTemplates(list: AddressTemplate[]) {
  saveTemplates(KEY_FROM, list);
}

export function saveToTemplates(list: AddressTemplate[]) {
  saveTemplates(KEY_TO, list);
}

export function getProductCatalog(): CatalogProduct[] {
  try {
    const raw = localStorage.getItem(KEY_PRODUCT_CATALOG);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is CatalogProduct =>
        typeof x === "object" &&
        x !== null &&
        typeof (x as CatalogProduct).id === "string" &&
        typeof (x as CatalogProduct).name === "string" &&
        typeof (x as CatalogProduct).rate === "string"
    );
  } catch {
    return [];
  }
}

export function saveProductCatalog(list: CatalogProduct[]) {
  localStorage.setItem(KEY_PRODUCT_CATALOG, JSON.stringify(list));
}

export function getMerchantIdCatalog(): SavedMerchantId[] {
  try {
    const raw = localStorage.getItem(KEY_MERCHANT_ID_CATALOG);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is SavedMerchantId =>
        typeof x === "object" &&
        x !== null &&
        typeof (x as SavedMerchantId).id === "string" &&
        typeof (x as SavedMerchantId).merchantId === "string"
    );
  } catch {
    return [];
  }
}

export function saveMerchantIdCatalog(list: SavedMerchantId[]) {
  localStorage.setItem(KEY_MERCHANT_ID_CATALOG, JSON.stringify(list));
}
