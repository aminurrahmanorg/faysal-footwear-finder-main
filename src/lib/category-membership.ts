type Category = { id: string; slug: string };
type Product = { id: string; category: string };
type Membership = { product_id: string; category_id: string };

// Count each product once, whether assigned through its primary category or admin links.
export const countCategoryProducts = (category: Category, products: Product[], links: Membership[]) => {
  const linkedIds = new Set(links.filter(link => link.category_id === category.id).map(link => link.product_id));
  return products.filter(product => product.category === category.slug || linkedIds.has(product.id)).length;
};