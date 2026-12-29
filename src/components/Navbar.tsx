import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Heart, Search, Truck, ShieldCheck, Banknote, LayoutGrid, Flame } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useActiveCategories } from '@/hooks/useCategories';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { getCategoryIcon } from '@/lib/category-icons';
import { FormEvent, useEffect, useState } from 'react';
import logoAsset from '@/assets/foysal-electronics-wordmark.png.asset.json';

const Navbar = () => {
  const { cartCount, wishlist } = useCart();
  const { data: categories = [] } = useActiveCategories();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [query, setQuery] = useState('');

  const activeCategory = pathname === '/shop' ? params.get('category') || '' : null;
  const topCategories = categories.filter(c => !c.parent_id).slice(0, 8);

  useEffect(() => {
    setQuery(pathname === '/shop' ? params.get('q') || '' : '');
  }, [pathname, params]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const value = query.trim();
    navigate(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
  };

  const searchForm = (className: string) => (
    <form onSubmit={submitSearch} role="search" className={`relative ${className}`}>
      <input
        type="search"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder={t('nav.search')}
        aria-label={t('nav.search')}
        className="h-11 w-full rounded-full border border-input bg-muted/60 ps-5 pe-14 font-body text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-neon focus:bg-card focus:outline-none focus:ring-2 focus:ring-neon/15"
      />
      <button
        type="submit"
        aria-label={t('nav.search')}
        className="absolute end-1 top-1 flex h-9 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-neon-glow"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );

  const iconLink = 'relative flex h-10 items-center gap-2 rounded-full px-2.5 text-foreground transition-colors hover:bg-muted hover:text-neon';

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        {/* Utility strip */}
        <div className="hidden bg-ink text-ink-foreground md:block">
          <div className="container mx-auto flex h-9 items-center justify-between px-4 font-body text-xs lg:px-8">
            <div className="flex items-center gap-6 text-ink-foreground/80">
              <span className="flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-spark" />{t('why.delivery')}</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-spark" />{t('why.authentic')}</span>
              <span className="hidden items-center gap-1.5 lg:flex"><Banknote className="h-3.5 w-3.5 text-spark" />{t('nav.cod')}</span>
            </div>
            <div className="flex items-center gap-5 text-ink-foreground/80">
              <Link to="/about" className="transition-colors hover:text-spark">{t('footer.about')}</Link>
              <Link to="/contact" className="transition-colors hover:text-spark">{t('footer.contact')}</Link>
              <LanguageSwitcher className="text-ink-foreground hover:text-spark" />
            </div>
          </div>
        </div>

        {/* Main row */}
        <div className="border-b border-border bg-card">
          <div className="container mx-auto flex h-14 items-center gap-3 px-4 md:h-[72px] md:gap-8 lg:px-8">
            <Link to="/" className="flex shrink-0 items-center" aria-label="Foysal Electronics home">
              <img src={logoAsset.url} alt="Foysal Electronics" className="h-9 w-auto rounded-md object-contain md:h-12" />
            </Link>

            {searchForm('hidden flex-1 md:block')}

            <div className="ms-auto flex items-center gap-0.5 md:ms-0 md:gap-1">
              <LanguageSwitcher className="me-1 text-foreground hover:text-neon md:hidden" />
              <Link to="/wishlist" className={iconLink} aria-label={t('nav.wishlist')}>
                <span className="relative">
                  <Heart className="h-5 w-5" />
                  {wishlist.length > 0 && (
                    <span className="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 font-body text-[10px] font-bold text-ink-foreground">{wishlist.length}</span>
                  )}
                </span>
                <span className="hidden font-body text-sm font-semibold lg:inline">{t('nav.wishlist')}</span>
              </Link>
              <Link to="/cart" className={iconLink} aria-label={t('nav.cart')}>
                <span className="relative">
                  <ShoppingCart className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-neon px-1 font-body text-[10px] font-bold text-accent-foreground">{cartCount}</span>
                  )}
                </span>
                <span className="hidden font-body text-sm font-semibold lg:inline">{t('nav.cart')}</span>
              </Link>
            </div>
          </div>

          {/* Mobile search */}
          <div className="px-4 pb-2 md:hidden">{searchForm('')}</div>
        </div>

        {/* Category bar */}
        <nav className="hidden border-b border-border bg-card/95 backdrop-blur md:block" aria-label="Categories">
          <div className="container mx-auto flex h-11 items-center gap-1 overflow-x-auto px-4 font-body text-[13px] font-semibold no-scrollbar lg:px-8">
            <Link
              to="/shop"
              className={`flex h-8 shrink-0 items-center gap-2 rounded-full px-4 transition-colors ${activeCategory === '' ? 'bg-primary text-primary-foreground' : 'bg-ink text-ink-foreground hover:bg-ink-soft'}`}
            >
              <LayoutGrid className="h-4 w-4" />{t('nav.all')}
            </Link>
            {topCategories.map(cat => {
              const Icon = getCategoryIcon(cat.slug);
              const active = activeCategory === cat.slug;
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 transition-colors ${active ? 'bg-neon/10 text-neon' : 'text-foreground/80 hover:bg-muted hover:text-neon'}`}
                >
                  <Icon className="h-4 w-4" />{cat.name}
                </Link>
              );
            })}
            <Link to="/#deals" className="ms-auto flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-hot transition-colors hover:bg-hot/10">
              <Flame className="h-4 w-4" />{t('nav.deals')}
            </Link>
          </div>
        </nav>
      </header>
      {/* Reserves the space the fixed header covers */}
      <div className="h-[113px] md:h-[154px]" aria-hidden />
    </>
  );
};

export default Navbar;
