import { describe, expect, it } from 'vitest';
import { matchesCatalogueSearch } from '@/lib/catalogue-search';

describe('storefront catalogue search', () => {
  const product = { name: 'Galaxy S24 Ultra', brand: 'Samsung' };
  it('finds a product by its name', () => {
    expect(matchesCatalogueSearch(product, 'galaxy s24')).toBe(true);
    expect(matchesCatalogueSearch(product, 'iPhone')).toBe(false);
  });
  it('finds a brand even when the brand is not in the product name', () => {
    expect(matchesCatalogueSearch(product, ' SAMSUNG ')).toBe(true);
    expect(matchesCatalogueSearch(product, 'Apple')).toBe(false);
  });
  it('shows all products when the search is empty', () => {
    expect(matchesCatalogueSearch(product, '   ')).toBe(true);
  });
});
