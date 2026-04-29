import { type AddressFields } from "./addressForm";

function hasAnyOrderRow(f: AddressFields): boolean {
  return [
    f.merchantId,
    f.paymentMode,
    f.amount,
    f.productName,
    f.qty,
  ].some((x) => String(x ?? "").trim());
}

type Props = { fields: AddressFields };

/** Compact order table between To and From on the label */
export default function LabelOrderTable({ fields }: Props) {
  if (!hasAnyOrderRow(fields)) return null;

  const mid = fields.merchantId.trim();
  const pm = fields.paymentMode.trim();
  const amt = fields.amount.trim();
  const product = fields.productName.trim();
  const q = fields.qty.trim();

  const cells = [
    mid || "—",
    pm || "—",
    amt || "—",
    product || "—",
    q || "—",
  ];

  return (
    <div className="label-order-table-wrap">
      <table className="label-order-table" aria-label="Order details">
        <thead>
          <tr>
            <th>Merchant ID</th>
            <th>Payment</th>
            <th>Amount</th>
            <th>Product</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            {cells.map((c, idx) => (
              <td key={`ord-${idx}`}>{c}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
