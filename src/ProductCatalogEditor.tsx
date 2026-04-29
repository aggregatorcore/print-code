import { useCallback, useState } from "react";
import {
  catalogProductUid,
  type CatalogProduct,
} from "./products";

type Props = {
  catalog: CatalogProduct[];
  onChange: (next: CatalogProduct[]) => void;
};

export default function ProductCatalogEditor({
  catalog,
  onChange,
}: Props) {
  const [newName, setNewName] = useState("");
  const [newRate, setNewRate] = useState("");

  const persist = useCallback(
    (next: CatalogProduct[]) => {
      onChange(next);
    },
    [onChange]
  );

  const addProduct = () => {
    const name = newName.trim();
    if (!name) return;
    persist([
      ...catalog,
      {
        id: catalogProductUid(),
        name,
        rate: newRate.trim(),
      },
    ]);
    setNewName("");
    setNewRate("");
  };

  const remove = (id: string) =>
    persist(catalog.filter((p) => p.id !== id));

  return (
    <div className="product-catalog-editor">
      <p className="product-catalog-hint">
        Add products here once. Each order&apos;s dropdown can fill name + amount
        from this list.
      </p>
      {catalog.length > 0 && (
        <table className="product-catalog-table">
          <thead>
            <tr>
              <th>Product name</th>
              <th>Rate / price</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {catalog.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.rate || "—"}</td>
                <td className="product-catalog-actions">
                  <button
                    type="button"
                    className="btn btn-ghost danger btn-tiny"
                    onClick={() => remove(p.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="product-catalog-add">
        <input
          type="text"
          className="inp"
          aria-label="New product name"
          placeholder="Product name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addProduct();
            }
          }}
        />
        <input
          type="text"
          className="inp"
          aria-label="Rate or price"
          placeholder="Rate (₹)"
          inputMode="decimal"
          value={newRate}
          onChange={(e) => setNewRate(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-primary"
          onClick={addProduct}
          disabled={!newName.trim()}
        >
          Add product
        </button>
      </div>
    </div>
  );
}
