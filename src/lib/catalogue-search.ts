/** Catalogue search used by the shop search and brand links. */
export const matchesCatalogueSearch = (product: { name: string; brand: string }, query: string): boolean => {
  const term = query.trim().toLowerCase();
  return !term || product.name.toLowerCase().includes(term) || product.brand.toLowerCase().includes(term);
};
