import { formatToDeliveryBlock, type AddressFields } from "./addressForm";

type Props = { fields: AddressFields };

/** Recipient name, address, phone — order table is sibling between To and From */
export default function LabelToDelivery({ fields }: Props) {
  const { name, addressParagraph, phone } = formatToDeliveryBlock(fields);
  return (
    <div className="label-to label-to-primary">
      <strong className="label-role-heading">To</strong>
      <div className="label-to-stack">
        {name ? (
          <strong className="label-to-name">{name}</strong>
        ) : null}
        {addressParagraph ? (
          <p className="label-to-address">{addressParagraph}</p>
        ) : null}
        {phone ? (
          <strong className="label-to-phone">{phone}</strong>
        ) : null}
      </div>
    </div>
  );
}
