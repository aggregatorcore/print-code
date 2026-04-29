import { useCallback, useState } from "react";
import {
  savedMerchantIdUid,
  type SavedMerchantId,
} from "./merchantIds";

type Props = {
  catalog: SavedMerchantId[];
  onChange: (next: SavedMerchantId[]) => void;
};

export default function MerchantIdCatalogEditor({
  catalog,
  onChange,
}: Props) {
  const [newMid, setNewMid] = useState("");

  const persist = useCallback(
    (next: SavedMerchantId[]) => {
      onChange(next);
    },
    [onChange]
  );

  const addOne = () => {
    const mid = newMid.trim();
    if (!mid) return;
    persist([
      ...catalog,
      {
        id: savedMerchantIdUid(),
        merchantId: mid,
      },
    ]);
    setNewMid("");
  };

  const remove = (id: string) =>
    persist(catalog.filter((e) => e.id !== id));

  return (
    <div className="product-catalog-editor merchant-id-catalog-editor">
      <p className="product-catalog-hint">
        Save MID / store refs you reuse. Orders get a dropdown to pick one quickly.
      </p>
      {catalog.length > 0 && (
        <table className="product-catalog-table merchant-id-catalog-table">
          <thead>
            <tr>
              <th>Merchant ID</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {catalog.map((e) => (
              <tr key={e.id}>
                <td className="merchant-id-monospace">{e.merchantId}</td>
                <td className="product-catalog-actions">
                  <button
                    type="button"
                    className="btn btn-ghost danger btn-tiny"
                    onClick={() => remove(e.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="product-catalog-add merchant-id-catalog-add">
        <input
          type="text"
          className="inp"
          aria-label="New merchant ID"
          placeholder="Merchant ID / store ref"
          value={newMid}
          onChange={(e) => setNewMid(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOne();
            }
          }}
        />
        <button
          type="button"
          className="btn btn-primary"
          onClick={addOne}
          disabled={!newMid.trim()}
        >
          Add merchant ID
        </button>
      </div>
    </div>
  );
}
