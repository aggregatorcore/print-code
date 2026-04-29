import { formatToDeliveryBlock, type AddressFields } from "./addressForm";

type Props = { fields: AddressFields };

/** From / sender block: bold business name, one address paragraph, regular phone weight */
export default function LabelFromSender({ fields }: Props) {
  const { name, addressParagraph, phone } = formatToDeliveryBlock(fields);
  const hasAnything = name || addressParagraph || phone;
  return (
    <div className="label-from label-from-footer">
      <strong className="label-role-heading">From</strong>
      <div className="label-from-stack">
        {name ? (
          <strong className="label-from-name">{name}</strong>
        ) : null}
        {addressParagraph ? (
          <p className="label-from-address">{addressParagraph}</p>
        ) : null}
        {phone ? (
          <span className="label-from-phone">{phone}</span>
        ) : null}
        {!hasAnything ? (
          <span className="label-from-placeholder">—</span>
        ) : null}
      </div>
    </div>
  );
}
