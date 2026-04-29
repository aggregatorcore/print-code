import { useEffect, useMemo } from "react";
import {
  PAYMENT_MODES,
  migratePhoneDialAndNational,
  updateField,
  type AddressFields,
} from "./addressForm";
import { normalizeDialCode, PHONE_DIAL_OPTIONS } from "./phoneDialCodes";
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  getIndianCityDropdownRows,
  INDIAN_STATES,
} from "./locations";
import { catalogProductMatchesName, type CatalogProduct } from "./products";
import {
  merchantIdCatalogMatchesMid,
  type SavedMerchantId,
} from "./merchantIds";

export type AddressFormVariant = "from" | "to";

type Props = {
  value: AddressFields;
  onChange: (next: AddressFields) => void;
  idPrefix: string;
  variant: AddressFormVariant;
  /** Saved products — quick pick fills product name + amount (To orders only). */
  productCatalog?: CatalogProduct[];
  /** Saved MIDs — quick pick fills Merchant ID (To orders only). */
  merchantIdCatalog?: SavedMerchantId[];
};

function isIndiaCountry(country: string): boolean {
  return country.trim().toLowerCase() === "india";
}

export default function AddressFormFields({
  value,
  onChange,
  idPrefix,
  variant,
  productCatalog = [],
  merchantIdCatalog = [],
}: Props) {
  const patch = <K extends keyof AddressFields>(
    key: K,
    v: AddressFields[K],
    extras?: Partial<AddressFields>
  ) => {
    onChange({ ...updateField(value, key, v), ...extras });
  };

  const isIndia = isIndiaCountry(value.country);

  const nameLabel =
    variant === "from" ? "Business name" : "Recipient name";

  const namePlaceholder =
    variant === "from"
      ? "Company / store name"
      : "Recipient name";

  const indianCityRows = useMemo(() => getIndianCityDropdownRows(), []);

  const indiaStateSel = value.state.trim();
  const indiaStateInList = INDIAN_STATES.includes(indiaStateSel);
  const indiaStateLegacyPick = indiaStateSel !== "" && !indiaStateInList;

  /** Match typed / picked label to a catalogue row; null = keep as free‑typed city. */
  function matchIndianCityCatalogEntry(text: string) {
    const t = text.trim();
    if (!t) return null;

    let hit =
      indianCityRows.find((r) => r.label === t) ??
      indianCityRows.find((r) => r.label.toLowerCase() === t.toLowerCase());

    if (hit) return hit;

    const tl = t.toLowerCase();
    const cityMatches = indianCityRows.filter(
      (r) => r.city.toLowerCase() === tl
    );
    if (cityMatches.length === 1) return cityMatches[0];
    if (cityMatches.length > 1 && value.state.trim()) {
      const narrowed = cityMatches.find((r) => r.state === value.state.trim());
      if (narrowed) return narrowed;
      return cityMatches[0];
    }
    if (cityMatches.length > 1) return cityMatches[0];

    return null;
  }

  const handleIndiaCityChange = (raw: string) => {
    patch("city", raw);
  };

  const finalizeIndiaCity = (raw: string) => {
    const t = raw.trim();
    if (!t) {
      patch("state", "", { city: "" });
      return;
    }
    const m = matchIndianCityCatalogEntry(raw);
    if (m) patch("state", m.state, { city: m.city });
    else patch("city", t);
  };

  const handleCountryChange = (nextCountry: string) => {
    patch("country", nextCountry, { state: "", city: "" });
  };

  const selectedCatalogMerchant = useMemo(
    () =>
      merchantIdCatalog.find((e) =>
        merchantIdCatalogMatchesMid(e, value.merchantId)
      ),
    [merchantIdCatalog, value.merchantId]
  );

  const selectedCatalogProduct = useMemo(
    () =>
      productCatalog.find((p) =>
        catalogProductMatchesName(p, value.productName)
      ),
    [productCatalog, value.productName]
  );

  /** Catalog-only MID / product — drop values not listed in Settings. */
  useEffect(() => {
    if (variant !== "to") return;
    const m = value.merchantId.trim();
    if (merchantIdCatalog.length === 0) {
      if (m !== "") patch("merchantId", "");
      return;
    }
    const ok = merchantIdCatalog.some((e) =>
      merchantIdCatalogMatchesMid(e, value.merchantId)
    );
    if (m !== "" && !ok) patch("merchantId", "");
  }, [variant, merchantIdCatalog, value.merchantId]);

  /** Product + amount follow catalog rows; amount mirrors selected product rate. */
  useEffect(() => {
    if (variant !== "to") return;
    const n = value.productName.trim();
    if (productCatalog.length === 0) {
      if (n !== "" || value.amount.trim() !== "")
        patch("productName", "", { amount: "" });
      return;
    }
    const prod = productCatalog.find((p) =>
      catalogProductMatchesName(p, value.productName)
    );
    if (n !== "" && !prod) {
      patch("productName", "", { amount: "" });
      return;
    }
    const nextAmt = prod ? prod.rate.trim() : "";
    const cur = value.amount.trim();
    if ((nextAmt || "") !== (cur || "")) patch("amount", nextAmt);
  }, [variant, productCatalog, value.productName, value.amount]);

  const phoneDial = normalizeDialCode(value.phoneDialCode);
  const phoneDialListed = PHONE_DIAL_OPTIONS.some((o) => o.dial === phoneDial);

  return (
    <div className={`address-form-fields variant-${variant}`}>
      <div className={`form-field form-field-full banner-${variant}`}>
        <label className="form-label" htmlFor={`${idPrefix}-name`}>
          {nameLabel}
        </label>
        <input
          id={`${idPrefix}-name`}
          type="text"
          className="inp form-input form-input-strong"
          autoComplete={variant === "from" ? "organization" : "name"}
          placeholder={namePlaceholder}
          value={value.name}
          onChange={(e) => patch("name", e.target.value)}
        />
      </div>

      <div className="form-field form-field-full">
        <label className="form-label" htmlFor={`${idPrefix}-line1`}>
          Address line 1
        </label>
        <input
          id={`${idPrefix}-line1`}
          type="text"
          className="inp form-input"
          autoComplete="address-line1"
          placeholder="Street, building…"
          value={value.line1}
          onChange={(e) => patch("line1", e.target.value)}
        />
      </div>

      <div className="form-field form-field-full">
        <label className="form-label" htmlFor={`${idPrefix}-line2`}>
          Address line 2
        </label>
        <input
          id={`${idPrefix}-line2`}
          type="text"
          className="inp form-input"
          autoComplete="address-line2"
          placeholder="Optional"
          value={value.line2}
          onChange={(e) => patch("line2", e.target.value)}
        />
      </div>

      {isIndia ? (
        <>
          <div className="form-field form-field-full">
            <label className="form-label" htmlFor={`${idPrefix}-in-city-pick`}>
              City / town
            </label>
            <input
              id={`${idPrefix}-in-city-pick`}
              type="text"
              className="inp form-input"
              autoComplete="off"
              placeholder="City or town"
              spellCheck={false}
              value={value.city}
              list={`${idPrefix}-in-city-dl`}
              onChange={(e) => handleIndiaCityChange(e.target.value)}
              onBlur={(e) => finalizeIndiaCity(e.target.value)}
            />
            <datalist id={`${idPrefix}-in-city-dl`}>
              {indianCityRows.map((row) => (
                <option key={row.value} value={row.label} />
              ))}
            </datalist>
          </div>
          <div className="form-field form-field-full">
            <label className="form-label" htmlFor={`${idPrefix}-in-state`}>
              State / UT
            </label>
            <select
              id={`${idPrefix}-in-state`}
              className="inp form-input select-field"
              value={indiaStateSel}
              onChange={(e) => patch("state", e.target.value)}
            >
              <option value="">— State / UT —</option>
              {indiaStateLegacyPick ? (
                <option value={indiaStateSel}>{indiaStateSel}</option>
              ) : null}
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <>
          <div className="form-field form-field-full">
            <label className="form-label" htmlFor={`${idPrefix}-city-intl`}>
              City / town
            </label>
            <input
              id={`${idPrefix}-city-intl`}
              type="text"
              className="inp form-input"
              autoComplete="address-level2"
              placeholder="City"
              value={value.city}
              onChange={(e) => patch("city", e.target.value)}
            />
          </div>
          <div className="form-field form-field-full">
            <label className="form-label" htmlFor={`${idPrefix}-state-intl`}>
              State / province
            </label>
            <input
              id={`${idPrefix}-state-intl`}
              type="text"
              className="inp form-input"
              autoComplete="address-level1"
              placeholder="Region"
              value={value.state}
              onChange={(e) => patch("state", e.target.value)}
            />
          </div>
        </>
      )}

      <div className="form-field form-field-full">
        <label className="form-label" htmlFor={`${idPrefix}-country`}>
          Country
        </label>
        <select
          id={`${idPrefix}-country`}
          className="inp form-input select-field"
          value={value.country.trim() ? value.country : DEFAULT_COUNTRY}
          onChange={(e) => handleCountryChange(e.target.value)}
          autoComplete="country-name"
        >
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field form-field-full">
        <label className="form-label" htmlFor={`${idPrefix}-postal`}>
          PIN / ZIP
        </label>
        <input
          id={`${idPrefix}-postal`}
          type="text"
          className="inp form-input"
          autoComplete="postal-code"
          inputMode="numeric"
          placeholder="PIN / ZIP"
          value={value.postalCode}
          onChange={(e) => patch("postalCode", e.target.value)}
        />
      </div>

      <div className="form-field form-field-full form-field-phone-last">
        <span id={`${idPrefix}-phone-legend`} className="form-label">
          Phone
        </span>
        <div className="form-phone-row">
          <select
            id={`${idPrefix}-phone-dial`}
            className="inp form-input select-field form-phone-cc"
            autoComplete="tel-country-code"
            aria-label="Country code"
            title="Dial code"
            value={phoneDial}
            onChange={(e) =>
              patch("phoneDialCode", normalizeDialCode(e.target.value))
            }
          >
            {!phoneDialListed ? (
              <option value={phoneDial}>{phoneDial}</option>
            ) : null}
            {PHONE_DIAL_OPTIONS.map((o) => (
              <option key={o.dial} value={o.dial}>
                {o.label}
              </option>
            ))}
          </select>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            className="inp form-input form-phone-national"
            autoComplete="tel-national"
            inputMode="tel"
            aria-labelledby={`${idPrefix}-phone-legend`}
            placeholder="Number"
            value={value.phone}
            onChange={(e) => patch("phone", e.target.value)}
            onBlur={() => {
              const next = { ...value };
              migratePhoneDialAndNational(next);
              if (
                next.phone !== value.phone ||
                next.phoneDialCode !== value.phoneDialCode
              ) {
                onChange(next);
              }
            }}
          />
        </div>
      </div>

      {variant === "to" && (
        <fieldset className="form-fieldgroup-order">
          <legend className="form-fieldgroup-order-legend">Order</legend>
          <div className="form-fieldgroup-order-inner">
            <div className="form-field form-field-full">
              <label className="form-label" htmlFor={`${idPrefix}-merchantId`}>
                Merchant ID
              </label>
              <select
                id={`${idPrefix}-merchantId`}
                className="inp form-input select-field"
                disabled={merchantIdCatalog.length === 0}
                aria-disabled={merchantIdCatalog.length === 0}
                title={
                  merchantIdCatalog.length === 0
                    ? "Add merchant IDs in Settings"
                    : undefined
                }
                value={selectedCatalogMerchant?.id ?? ""}
                onChange={(e) => {
                  const id = e.target.value;
                  const row = merchantIdCatalog.find((x) => x.id === id);
                  patch("merchantId", row?.merchantId ?? "");
                }}
              >
                <option value="">—</option>
                {merchantIdCatalog.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.merchantId}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field form-field-full">
              <label className="form-label" htmlFor={`${idPrefix}-product`}>
                Product
              </label>
              <select
                id={`${idPrefix}-product`}
                className="inp form-input select-field"
                disabled={productCatalog.length === 0}
                aria-disabled={productCatalog.length === 0}
                title={
                  productCatalog.length === 0
                    ? "Add products in Settings"
                    : undefined
                }
                value={selectedCatalogProduct?.id ?? ""}
                onChange={(e) => {
                  const id = e.target.value;
                  const row = productCatalog.find((x) => x.id === id);
                  if (!row) {
                    patch("productName", "", { amount: "" });
                    return;
                  }
                  patch("productName", row.name, { amount: row.rate.trim() });
                }}
              >
                <option value="">—</option>
                {productCatalog.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.rate.trim() ? ` — ₹${p.rate.trim()}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="commerce-grid-three form-field-full">
              <div className="form-field">
                <label className="form-label" htmlFor={`${idPrefix}-payment`}>
                  Payment
                </label>
                <select
                  id={`${idPrefix}-payment`}
                  className="inp form-input select-field"
                  value={value.paymentMode}
                  onChange={(e) => patch("paymentMode", e.target.value)}
                >
                  {PAYMENT_MODES.map((m, idx) => (
                    <option key={`${idPrefix}-pm-${idx}`} value={m}>
                      {m || "—"}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor={`${idPrefix}-amount`}>
                  Amount
                </label>
                <input
                  id={`${idPrefix}-amount`}
                  type="text"
                  className="inp form-input form-input-catalog-locked"
                  disabled={productCatalog.length === 0}
                  readOnly={productCatalog.length > 0}
                  inputMode="decimal"
                  title="From chosen product · edit in Settings"
                  placeholder=""
                  value={value.amount}
                />
              </div>
              <div className="form-field form-field-qty">
                <label className="form-label" htmlFor={`${idPrefix}-qty`}>
                  Qty
                </label>
                <input
                  id={`${idPrefix}-qty`}
                  type="number"
                  className="inp form-input form-input-qty"
                  autoComplete="off"
                  min={1}
                  max={999_999}
                  step={1}
                  inputMode="numeric"
                  value={value.qty === "" ? "" : value.qty}
                  onWheel={(e) => e.preventDefault()}
                  title="Optional"
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === "") {
                      patch("qty", "");
                      return;
                    }
                    const n = Number.parseInt(raw, 10);
                    if (!Number.isFinite(n)) return;
                    if (n < 1) {
                      patch("qty", "");
                      return;
                    }
                    patch("qty", String(Math.min(999_999, n)));
                  }}
                />
              </div>
            </div>
          </div>
        </fieldset>
      )}
    </div>
  );
}
