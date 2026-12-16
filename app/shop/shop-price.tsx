import {
  discountPercent,
  referenceAmount,
  saleAmount,
  type Product,
} from "./catalogue";

export function ShopPrice({ item }: { item: Product }) {
  return (
    <div className="shopPrice">
      <div className="shopPriceAmounts">
        <strong>{saleAmount(item)}</strong>
        <span className="shopReferencePrice">RRP {referenceAmount(item)}</span>
      </div>
      <span className="shopDiscount">{discountPercent}% below RRP</span>
    </div>
  );
}
