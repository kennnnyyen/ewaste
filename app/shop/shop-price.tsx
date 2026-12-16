import {
  discountPercent,
  referenceAmount,
  saleAmount,
  type Product,
} from "./catalogue";

export function ShopPrice({
  item,
  compact = false,
}: {
  item: Product;
  compact?: boolean;
}) {
  return (
    <div className="shopPrice">
      <div className="shopPriceAmounts">
        <strong>{saleAmount(item)}</strong>
        <span className="shopReferencePrice">RRP {referenceAmount(item)}</span>
      </div>
      <span className="shopDiscount">
        {discountPercent}% {compact ? "off" : "below RRP"}
      </span>
    </div>
  );
}
