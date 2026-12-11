export type CartLine = { productId: string; skuId: string; quantity: number };
export type InventoryProduct = {
  id: string;
  variant: {
    priceMinor: number;
    skus: { id: string; stockOnHand: number; reserved: number }[];
  };
};
export function validateCart(
  lines: CartLine[],
  products: InventoryProduct[],
): CartLine[] {
  const combined = new Map<string, CartLine>();
  for (const line of lines) {
    const p = products.find((p) => p.id === line.productId);
    const sku = p?.variant.skus.find((s) => s.id === line.skuId);
    if (!sku || !Number.isInteger(line.quantity) || line.quantity < 1) continue;
    const quantity = Math.min(
      (combined.get(sku.id)?.quantity || 0) + line.quantity,
      Math.max(0, sku.stockOnHand - sku.reserved),
    );
    if (quantity) combined.set(sku.id, { ...line, quantity });
  }
  return [...combined.values()];
}
export function cartTotal(lines: CartLine[], products: InventoryProduct[]) {
  return validateCart(lines, products).reduce(
    (sum, line) =>
      sum +
      products.find((p) => p.id === line.productId)!.variant.priceMinor *
        line.quantity,
    0,
  );
}
