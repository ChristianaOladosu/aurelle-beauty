// A product option is "size:shade", with -1 when the product has no shades.
export const isSoldOut = (p, size = 0, shade = null) => !!p.soldOut?.includes(`${size}:${p.shades ? shade ?? 0 : -1}`);
export const allSoldOut = (p) => p.soldOut?.length === p.sizes.length * (p.shades?.length || 1);
