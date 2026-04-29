import { DEFAULT_COUNTRY } from "./locations";
import {
  dialsSortedLongestFirst,
  normalizeDialCode,
} from "./phoneDialCodes";

export type AddressFields = {
  name: string;
  /** E.164 dial prefix, e.g. "+91" */
  phoneDialCode: string;
  /** National part (no dial code) */
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  /** To order fields — printed on labels */
  merchantId: string;
  paymentMode: string;
  amount: string;
  productName: string;
  qty: string;
};

export const PAYMENT_MODES = [
  "",
  "Cash",
  "COD",
  "UPI",
  "Card",
  "Net banking",
  "Wallet",
  "Bank transfer",
  "Other",
] as const;

export function emptyAddress(): AddressFields {
  return {
    name: "",
    phoneDialCode: "+91",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: DEFAULT_COUNTRY,
    merchantId: "",
    paymentMode: "",
    amount: "",
    productName: "",
    qty: "",
  };
}

/** Non-empty lines for labels (print/preview).
 * Order: name → street / locality → city & state → PIN → country → phone last */
export function formatAddressLines(f: AddressFields): string {
  const lines: string[] = [];
  if (f.name.trim()) lines.push(f.name.trim());
  if (f.line1.trim()) lines.push(f.line1.trim());
  if (f.line2.trim()) lines.push(f.line2.trim());
  const cityState = [f.city, f.state].filter((x) => x.trim()).join(", ");
  if (cityState) lines.push(cityState);
  if (f.postalCode.trim()) lines.push(f.postalCode.trim());
  if (f.country.trim()) lines.push(f.country.trim());
  const tel = mergePhoneForDisplay(f);
  if (tel) lines.push(tel);
  return lines.join("\n");
}

/** To label layout: recipient name bold, address block as one comma-separated paragraph, phone bold last. */
export function formatToDeliveryBlock(f: AddressFields): {
  name: string;
  addressParagraph: string;
  phone: string;
} {
  const bits: string[] = [];
  if (f.line1.trim()) bits.push(f.line1.trim());
  if (f.line2.trim()) bits.push(f.line2.trim());
  const cityState = [f.city, f.state].filter((x) => x.trim()).join(", ");
  if (cityState) bits.push(cityState);
  if (f.postalCode.trim()) bits.push(f.postalCode.trim());
  if (f.country.trim()) bits.push(f.country.trim());
  return {
    name: f.name.trim(),
    addressParagraph: bits.join(", "),
    phone: mergePhoneForDisplay(f),
  };
}

/** Full display number for labels and export (dial + national). */
export function mergePhoneForDisplay(f: AddressFields): string {
  const n = f.phone.replace(/\u00A0/g, " ").trim();
  if (!n) return "";
  if (n.startsWith("+")) return n.replace(/\s{2,}/g, " ");
  return `${normalizeDialCode(f.phoneDialCode)} ${n}`.replace(/\s{2,}/g, " ");
}

/**
 * If `phone` contained a pasted international number, split into dial + national.
 */
export function migratePhoneDialAndNational(e: AddressFields): void {
  e.phoneDialCode = normalizeDialCode(e.phoneDialCode ?? "+91");
  const p = e.phone.replace(/\u00A0/g, " ").trim();
  if (!p.startsWith("+")) return;

  const compact = p.replace(/\s+/g, "");
  for (const dial of dialsSortedLongestFirst()) {
    const dNoSpace = dial.replace(/\s+/g, "");
    if (compact.startsWith(dNoSpace) && compact.length > dNoSpace.length) {
      const rest = compact.slice(dNoSpace.length).replace(/^0+/, "");
      e.phoneDialCode = dial;
      e.phone = rest;
      return;
    }
  }
}

function hasCommerceFields(f: AddressFields): boolean {
  return [f.merchantId, f.paymentMode, f.amount, f.productName, f.qty].some(
    (x) => String(x ?? "").trim()
  );
}

export function isAddressEmpty(f: AddressFields): boolean {
  const addr = !!formatAddressLines(f).trim();
  return !addr && !hasCommerceFields(f);
}

/** Stored template body: JSON of fields; legacy plain text → line1. */
export function parseTemplateBody(body: string): AddressFields {
  const e = emptyAddress();
  try {
    const o = JSON.parse(body) as unknown;
    if (o && typeof o === "object" && !Array.isArray(o)) {
      const r = o as Record<string, unknown>;
      (Object.keys(e) as (keyof AddressFields)[]).forEach((k) => {
        if (typeof r[k as string] === "string") e[k] = r[k as string] as string;
      });
      if (!e.country.trim()) e.country = DEFAULT_COUNTRY;
      migratePhoneDialAndNational(e);
      return e;
    }
  } catch {
    // legacy plain text
  }
  if (body.trim()) e.line1 = body.trim();
  if (!e.country.trim()) e.country = DEFAULT_COUNTRY;
  migratePhoneDialAndNational(e);
  return e;
}

export function serializeAddress(f: AddressFields): string {
  return JSON.stringify(f);
}

export function updateField<K extends keyof AddressFields>(
  f: AddressFields,
  key: K,
  value: AddressFields[K]
): AddressFields {
  return { ...f, [key]: value };
}
