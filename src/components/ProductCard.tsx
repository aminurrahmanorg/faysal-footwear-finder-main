import { Link } from 'react-router-dom';
import { Heart, ArrowUpRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Product } from '@/data/products';
import { useLanguage } from '@/context/LanguageContext';
import { useProductVariations } from '@/hooks/useProductVariations';
import { motion } from 'framer-motion';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { toggleWishlist, isInWishlist } = useCart();
  const { t } = useLanguage();
  const { data: variations = [] } = useProductVariations(product.id);
  const wishlisted = isInWishlist(product.id);
  const totalStock = variations.reduce((sum, v) => sum + (v.stock || 0), 0);
  const outOfStock = variations.length > 0 && totalStock <= 0;
  const inStock = variations.length > 0 && totalStock > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="group relative h-full overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-neon/30 hover:shadow-lift"
    >
      <Link to={`/product/${product.id}`} className="flex h-full flex-col" aria-label={product.name}>
        <div className="relative aspect-square overflow-hidden border-b border-border/50 bg-card">
          <img src={product.image} alt={product.name} className={`h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105 md:p-6 ${outOfStock ? 'opacity-50 grayscale' : ''}`} loading="lazy" />
          <div className="absolute start-2 top-2 flex flex-wrap gap-1.5 pe-10 md:start-3 md:top-3">
            {!outOfStock && product.isNew && (
              <span className="rounded-full bg-ink px-2.5 py-1 font-body text-[10px] font-bold uppercase tracking-wide text-ink-foreground">{t('card.new')}</span>
            )}
            {!outOfStock && product.originalPrice && (
              <span className="rounded-full bg-neon/10 px-2.5 py-1 font-body text-[10px] font-extrabold text-neon">
                -{Math.round((1 - product.price / product.originalPrice) * 100)}%
              </span>
            )}
          </div>
          {outOfStock && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="rounded-full bg-destructive px-3 py-1.5 font-body text-xs font-bold text-destructive-foreground">{t('product.out_of_stock')}</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3 md:p-4">
          <p className="mb-1.5 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground md:text-xs">{product.brand}</p>
          <h3 className="line-clamp-2 min-h-[2.75rem] font-body text-xs font-bold leading-relaxed text-foreground transition-colors group-hover:text-neon md:min-h-[2.8rem] md:text-sm">{product.name}</h3>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 font-body">
            <span className="whitespace-nowrap text-base font-extrabold tracking-tight text-foreground md:text-lg"><span className="me-1 text-[10px] font-bold text-muted-foreground md:text-xs">SAR</span>{product.price.toLocaleString('en-SA')}</span>
            {product.originalPrice && <span className="text-[10px] text-muted-foreground line-through md:text-xs">SAR {product.originalPrice.toLocaleString('en-SA')}</span>}
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5">
            <span className={`flex items-center gap-1.5 font-body text-[10px] md:text-xs ${inStock ? 'text-success' : 'text-muted-foreground'}`}>
              {inStock ? <><span className="h-1.5 w-1.5 rounded-full bg-success" />{t('card.in_stock')}</> : t('hero.shop_now')}
            </span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><ArrowUpRight className="h-3.5 w-3.5" /></span>
          </div>
        </div>
      </Link>
      <button
        onClick={() => toggleWishlist(product.id)}
        aria-label={`${t('nav.wishlist')}: ${product.name}`}
        aria-pressed={wishlisted}
        className="absolute end-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/90 backdrop-blur-sm transition-all hover:scale-110 hover:border-neon/50 md:end-3 md:top-3"
      >
        <Heart className={`h-3.5 w-3.5 ${wishlisted ? 'fill-neon text-neon' : 'text-muted-foreground'}`} />
      </button>
    </motion.article>
  );
};

export default ProductCard;
