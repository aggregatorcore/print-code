import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import AddressFormFields from "./AddressFormFields";
import LabelFromSender from "./LabelFromSender";
import LabelOrderTable from "./LabelOrderTable";
import LabelToDelivery from "./LabelToDelivery";
import ProductCatalogEditor from "./ProductCatalogEditor";
import MerchantIdCatalogEditor from "./MerchantIdCatalogEditor";
import {
  emptyAddress,
  formatAddressLines,
  isAddressEmpty,
  parseTemplateBody,
  serializeAddress,
  type AddressFields,
} from "./addressForm";
import "./App.css";
import { chunkArray, gridForBoxesPerPage } from "./grid";
import type { CatalogProduct } from "./products";
import type { SavedMerchantId } from "./merchantIds";
import {
  type AddressTemplate,
  getFromTemplates,
  getMerchantIdCatalog,
  getProductCatalog,
  saveFromTemplates,
  saveMerchantIdCatalog,
  saveProductCatalog,
} from "./storage";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const SPLIT_PRESETS = [1, 2, 4, 8, 16] as const;

export default function App() {
  const [fromTemplates, setFromTemplates] = useState<AddressTemplate[]>(() =>
    getFromTemplates()
  );
  const [productCatalog, setProductCatalog] = useState<CatalogProduct[]>(() =>
    getProductCatalog()
  );

  const [merchantIdCatalog, setMerchantIdCatalog] = useState<
    SavedMerchantId[]
  >(() => getMerchantIdCatalog());

  const [fromFields, setFromFields] = useState<AddressFields>(() => emptyAddress());
  const [toFieldsList, setToFieldsList] = useState<AddressFields[]>(() => [
    emptyAddress(),
  ]);

  const [boxesPerPage, setBoxesPerPage] = useState(8);
  const [newFromName, setNewFromName] = useState("");

  const [settingsOpen, setSettingsOpen] = useState(false);

  const persistFrom = useCallback((list: AddressTemplate[]) => {
    setFromTemplates(list);
    saveFromTemplates(list);
  }, []);

  const persistProductCatalog = useCallback((list: CatalogProduct[]) => {
    setProductCatalog(list);
    saveProductCatalog(list);
  }, []);

  const persistMerchantIdCatalog = useCallback((list: SavedMerchantId[]) => {
    setMerchantIdCatalog(list);
    saveMerchantIdCatalog(list);
  }, []);

  const fromText = useMemo(() => formatAddressLines(fromFields), [fromFields]);

  const ordersForLabels = useMemo(
    () => toFieldsList.filter((f) => !isAddressEmpty(f)),
    [toFieldsList]
  );

  const pages = useMemo(() => {
    const per = Math.max(1, Math.floor(boxesPerPage));
    return ordersForLabels.length ? chunkArray(ordersForLabels, per) : [];
  }, [ordersForLabels, boxesPerPage]);

  const totalPages =
    ordersForLabels.length > 0
      ? Math.ceil(ordersForLabels.length / Math.max(1, Math.floor(boxesPerPage)))
      : 0;

  const { cols, rows } = gridForBoxesPerPage(boxesPerPage);

  const applyFromTemplateId = (id: string) => {
    const t = fromTemplates.find((x) => x.id === id);
    if (t) setFromFields(parseTemplateBody(t.body));
  };

  const saveCurrentFromTemplate = () => {
    const name = newFromName.trim() || `From ${fromTemplates.length + 1}`;
    if (!fromText.trim()) return;
    const next: AddressTemplate = {
      id: uid(),
      name,
      body: serializeAddress(fromFields),
    };
    persistFrom([...fromTemplates, next]);
    setNewFromName("");
  };

  const removeFromTemplate = (id: string) => {
    persistFrom(fromTemplates.filter((x) => x.id !== id));
  };

  const setToAt = (i: number, next: AddressFields) => {
    setToFieldsList((prev) => {
      const copy = [...prev];
      copy[i] = next;
      return copy;
    });
  };

  const addToRow = () => setToFieldsList((p) => [...p, emptyAddress()]);

  const removeToRow = (i: number) => {
    setToFieldsList((prev) =>
      prev.length <= 1 ? [emptyAddress()] : prev.filter((_, j) => j !== i)
    );
  };

  const handlePrint = () => {
    window.print();
  };

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen]);

  const renderPageCells = (pageOrders: (AddressFields | null)[], pageIndex: number) => {
    const per = Math.max(1, Math.floor(boxesPerPage));
    const cells: (AddressFields | null)[] = [...pageOrders];
    while (cells.length < per) cells.push(null);

    return (
      <div
        className="label-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {cells.slice(0, per).map((toFields, i) => (
          <div
            key={`${pageIndex}-${i}`}
            className={`label-cell ${toFields ? "" : "empty"}`}
          >
            {toFields ? (
              <>
                <LabelToDelivery fields={toFields} />
                <LabelOrderTable fields={toFields} />
                <LabelFromSender fields={fromFields} />
              </>
            ) : (
              <span>Empty</span>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <Fragment>
      <div className="app-wrap no-print">
        <header className="app-header">
          <div className="app-header-text">
            <h1 className="app-title">Delivery label print</h1>
            <p className="app-sub">
              Structured sender / recipient addresses, India defaults & location
              dropdowns — preview and print labels or save PDF from the browser.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-settings"
            onClick={() => setSettingsOpen(true)}
            aria-expanded={settingsOpen}
            aria-controls="catalog-settings-dialog"
          >
            <span className="btn-settings-icon" aria-hidden="true">
              ⚙
            </span>
            Settings
          </button>
        </header>

        <div className="layout">
          <section className="card from-address-card">
            <h2 className="card-heading">From address</h2>
            <div className="form-toolbar from-template-toolbar">
              <label className="lbl fill">
                Load template
                <select
                  className="inp"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) applyFromTemplateId(e.target.value);
                    e.target.value = "";
                  }}
                >
                  <option value="">— Select —</option>
                  {fromTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="card">
            <h2 className="card-heading">To addresses (orders)</h2>
            <div className="address-list">
              {toFieldsList.map((fields, i) => (
                <div key={`to-${i}`} className="to-order-card">
                  <form
                    className="address-form to-order-form"
                    onSubmit={(e) => e.preventDefault()}
                  >
                    <div className="to-order-header">
                      <h3 className="to-order-title">Order #{i + 1}</h3>
                      <button
                        type="button"
                        className="btn btn-ghost danger btn-icon"
                        onClick={() => removeToRow(i)}
                        title="Remove this order"
                        aria-label="Remove this order"
                      >
                        ✕
                      </button>
                    </div>
                    <AddressFormFields
                      idPrefix={`to-${i}`}
                      variant="to"
                      value={fields}
                      onChange={(next) => setToAt(i, next)}
                      productCatalog={productCatalog}
                      merchantIdCatalog={merchantIdCatalog}
                    />
                  </form>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-primary" onClick={addToRow}>
                + Add order
              </button>
            </div>
          </section>

          <section className="card preview-card">
            <h2 className="card-heading">Ready to print / A4 split</h2>
            <div className="preview-toolbar">
              <label className="lbl" style={{ marginBottom: 0 }}>
                Boxes per A4 page (split)
                <div className="row" style={{ marginBottom: 0 }}>
                  <select
                    className="inp"
                    style={{ width: "auto", minWidth: "120px" }}
                    value={
                      SPLIT_PRESETS.includes(
                        boxesPerPage as (typeof SPLIT_PRESETS)[number]
                      )
                        ? boxesPerPage
                        : "custom"
                    }
                    onChange={(e) => {
                      const v = e.target.value;
                      setBoxesPerPage(
                        v === "custom" ? 8 : Number.parseInt(v, 10)
                      );
                    }}
                  >
                    {SPLIT_PRESETS.map((n) => (
                      <option key={n} value={n}>
                        {n} / page
                      </option>
                    ))}
                    <option value="custom">Custom</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={64}
                    className="inp"
                    style={{ width: "88px" }}
                    value={boxesPerPage}
                    onChange={(e) =>
                      setBoxesPerPage(
                        Math.min(
                          64,
                          Math.max(1, Number.parseInt(e.target.value, 10) || 1)
                        )
                      )
                    }
                    title="Custom range: 1–64"
                  />
                </div>
              </label>
              <div>
                <div className="split-info">
                  Grid: {cols} × {rows} (~{cols * rows} cells) · Orders:{" "}
                  <strong>{ordersForLabels.length}</strong> · A4 sheets:{" "}
                  <strong>{totalPages}</strong>
                </div>
                <div className="hint">
                  Example: 8 orders + split 8 ⇒ 1 page · 8 orders + split 2 ⇒ 4 pages
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handlePrint}
                disabled={!ordersForLabels.length}
              >
                Print / PDF (dialog)
              </button>
            </div>

            <div className="preview-frame">
              {!ordersForLabels.length ? (
                <p className="hint" style={{ margin: 0 }}>
                  Fill at least one delivery order form above (name or address lines).
                </p>
              ) : (
                <div className="screen-pages">
                  {pages.map((pageOrders, pi) => (
                    <article key={`sp-${pi}`} className="screen-page">
                      {renderPageCells(pageOrders, pi)}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {settingsOpen ? (
        <div
          className="catalog-settings-overlay no-print"
          id="catalog-settings-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="catalog-settings-title"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="catalog-settings-panel card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="catalog-settings-header">
              <h2 className="catalog-settings-heading" id="catalog-settings-title">
                Settings
              </h2>
              <button
                type="button"
                className="btn btn-ghost catalog-settings-close"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
              >
                ✕
              </button>
            </div>
            <p className="catalog-settings-intro hint">
              Edit the <strong>sender (From)</strong> form here and manage saved products
              &amp; merchant IDs. On the main page, use <strong>From address → Load
              template</strong> for the sender; recipient orders are filled in the To section
              below.
            </p>
            <section
              className="catalog-settings-section catalog-settings-section-from"
              aria-labelledby="settings-from-sender-leg"
            >
              <h3
                className="catalog-settings-section-title"
                id="settings-from-sender-leg"
              >
                Sender (From) address
              </h3>
              <p className="catalog-settings-hint-inner hint">
                These fields print on the bottom of each label. Save a row as a template to
                use it from <strong>From address → Load template</strong> on the main page.
              </p>
              <form
                className="address-form catalog-settings-from-form"
                onSubmit={(e) => e.preventDefault()}
              >
                <fieldset className="form-fieldset catalog-settings-from-fieldset">
                  <legend className="fieldset-legend">Sender (business)</legend>
                  <AddressFormFields
                    idPrefix="from-settings"
                    variant="from"
                    value={fromFields}
                    onChange={setFromFields}
                  />
                </fieldset>
                <div className="form-actions catalog-settings-from-save">
                  <input
                    className="inp"
                    placeholder="Template name"
                    value={newFromName}
                    onChange={(e) => setNewFromName(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={saveCurrentFromTemplate}
                  >
                    Save as template
                  </button>
                </div>
              </form>
              {fromTemplates.length > 0 ? (
                <ul className="hint template-list catalog-settings-from-template-list">
                  {fromTemplates.map((t) => (
                    <li key={t.id}>
                      <span>{t.name}</span>
                      <button
                        type="button"
                        className="btn btn-ghost danger btn-tiny"
                        onClick={() => removeFromTemplate(t.id)}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="catalog-settings-none hint">No sender templates saved yet.</p>
              )}
            </section>
            <section className="catalog-settings-section" aria-labelledby="settings-products-leg">
              <h3 className="catalog-settings-section-title" id="settings-products-leg">
                Saved products
              </h3>
              <ProductCatalogEditor
                catalog={productCatalog}
                onChange={persistProductCatalog}
              />
            </section>
            <section
              className="catalog-settings-section catalog-settings-section-merchant"
              aria-labelledby="settings-merchant-leg"
            >
              <h3 className="catalog-settings-section-title" id="settings-merchant-leg">
                Saved merchant IDs
              </h3>
              <MerchantIdCatalogEditor
                catalog={merchantIdCatalog}
                onChange={persistMerchantIdCatalog}
              />
            </section>
            <div className="catalog-settings-footer">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSettingsOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="print-root" aria-hidden="true">
        {pages.map((pageOrders, pi) => (
          <div key={`pp-${pi}`} className="print-page">
            <div
              className="print-grid"
              style={{
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
              }}
            >
              {(() => {
                const per = Math.max(1, Math.floor(boxesPerPage));
                const cells: (AddressFields | null)[] = [...pageOrders];
                while (cells.length < per) cells.push(null);
                return cells.slice(0, per).map((toFields, i) => (
                  <div
                    key={`pc-${pi}-${i}`}
                    className={`label-cell ${toFields ? "" : "empty"}`}
                  >
                    {toFields ? (
                      <>
                        <LabelToDelivery fields={toFields} />
                        <LabelOrderTable fields={toFields} />
                        <LabelFromSender fields={fromFields} />
                      </>
                    ) : (
                      <span>Empty</span>
                    )}
                  </div>
                ));
              })()}
            </div>
          </div>
        ))}
      </div>
    </Fragment>
  );
}
