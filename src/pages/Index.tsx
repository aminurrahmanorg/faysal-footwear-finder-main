import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, Truck, Shield, Banknote, ChevronRight, ChevronLeft, Flame, Pause, Play, Zap, type LucideIcon } from 'lucide-react';
import { useActiveProducts, useActiveBanners } from '@/hooks/useDatabase';
import { useActiveCategories } from '@/hooks/useCategories';
import { useAllProductCategories } from '@/hooks/useProductCategories';
import { countCategoryProducts } from '@/lib/category-membership';
import { useBestSellerIds } from '@/hooks/useBestSellers';
import { useLanguage } from '@/context/LanguageContext';
import ProductCard from '@/components/ProductCard';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getCategoryIcon } from '@/lib/category-icons';
import { useState, useEffect, useCallback, ReactNode } from 'react';
import phonesHeroAsset from '@/assets/hero/slide-phones.jpg.asset.json';
import audioHeroAsset from '@/assets/hero/slide-audio.jpg.asset.json';
import gamingHeroAsset from '@/assets/hero/slide-gaming.jpg.asset.json';
import phonesImg from '@/assets/electronics/phones.jpg';
import laptopsImg from '@/assets/electronics/laptops.jpg';
import audioImg from '@/assets/electronics/audio.jpg';
import gamingImg from '@/assets/electronics/gaming.jpg';
import wearablesImg from '@/assets/electronics/wearables.jpg';
import camerasImg from '@/assets/electronics/cameras.jpg';
import smartHomeImg from '@/assets/electronics/smart-home.jpg';
import accessoriesImg from '@/assets/electronics/accessories.jpg';

const categoryImages: Record<string, string> = {
  smartphones: phonesImg, 'laptops-tablets': laptopsImg, audio: audioImg,
  gaming: gamingImg, wearables: wearablesImg, cameras: camerasImg,
  'smart-home': smartHomeImg, accessories: accessoriesImg,
};

const SectionHeading = ({ label, title, linkText, icon: Icon }: { label: string; title: string; linkText: string; icon?: LucideIcon }) => (
  <div className="mb-6 flex items-end justify-between gap-4">
    <div>
      <p className="mb-2 flex items-center gap-1.5 font-body text-[10px] font-extrabold uppercase tracking-[0.18em] text-neon md:text-xs">{Icon && <Icon className="h-3.5 w-3.5" />}{label}</p>
      <h2 className="heading-display text-2xl font-bold leading-tight text-foreground md:text-3xl">{title}</h2>
    </div>
    <Link to="/shop" className="flex shrink-0 items-center gap-1 rounded-full border border-border bg-card px-3 py-2 font-body text-[10px] font-bold text-foreground transition-colors hover:border-neon hover:text-neon md:px-4 md:text-xs">{linkText}<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></Link>
  </div>
);

const Index = () => {
  const { data: dbProducts = [] } = useActiveProducts();
  const { data: dbCategories = [] } = useActiveCategories();
  const { data: categoryLinks = [] } = useAllProductCategories();
  const { data: banners = [] } = useActiveBanners();
  const { t, isRTL } = useLanguage();
  const [currentBanner, setCurrentBanner] = useState(0);
  const products = dbProducts.map(p => ({
    id: p.id, name: p.name, brand: p.brand, price: Number(p.price),
    originalPrice: p.original_price ? Number(p.original_price) : undefined,
    category: p.category as any, image: p.image, images: p.images || [p.image],
    sizes: p.sizes || [], colors: p.colors || [], description: p.description || '',
    rating: Number(p.rating) || 4.5, reviews: p.reviews || 0,
    isTrending: p.is_trending || false, isNew: p.is_new || false,
  }));
  const trendingProducts = products.filter(p => p.isTrending);
  const newProducts = products.filter(p => p.isNew);

  const { data: bestSellerData } = useBestSellerIds(90, 8);
  const bestSellers = (() => {
    if (!bestSellerData) return [] as typeof products;
    const byId = new Map(products.map(p => [p.id, p]));
    const byName = new Map(products.map(p => [p.name.trim().toLowerCase(), p]));
    const ordered: typeof products = [];
    bestSellerData.ids.forEach(id => { const p = byId.get(id); if (p) ordered.push(p); });
    bestSellerData.names.forEach(n => { const p = byName.get(n); if (p && !ordered.find(x => x.id === p.id)) ordered.push(p); });
    // Fill up to 8 with trending/new if not enough order data yet
    if (ordered.length < 8) {
      const fillers = [...trendingProducts, ...newProducts, ...products].filter(p => !ordered.find(x => x.id === p.id));
      ordered.push(...fillers.slice(0, 8 - ordered.length));
    }
    return ordered.slice(0, 8);
  })();
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { hash } = useLocation();

  const liveHeroBanners = banners.filter(b => b.position === 'hero');
  const promoBanners = banners.filter(b => b.position === 'promo');
  const slides = liveHeroBanners.length ? liveHeroBanners.map(b => ({
    id: b.id, image: b.image_url, title: b.title, sub: b.subtitle || '',
    eyebrow: 'Foysal Electronics', href: b.link_url || '/shop', category: '',
  })) : [
    { id: 'phones', image: phonesHeroAsset.url, title: t('slide1.title'), sub: t('slide1.sub'), eyebrow: t('slide1.eyebrow'), href: '/shop?category=smartphones', category: 'smartphones' },
    { id: 'audio', image: audioHeroAsset.url, title: t('slide2.title'), sub: t('slide2.sub'), eyebrow: t('slide2.eyebrow'), href: '/shop?category=audio', category: 'audio' },
    { id: 'gaming', image: gamingHeroAsset.url, title: t('slide3.title'), sub: t('slide3.sub'), eyebrow: t('slide3.eyebrow'), href: '/shop?category=laptops-tablets', category: 'laptops-tablets' },
  ];
  const activeIndex = currentBanner % slides.length;
  const slide = slides[activeIndex];
  const nextBanner = useCallback(() => setCurrentBanner(prev => (prev + 1) % slides.length), [slides.length]);
  const prevBanner = () => setCurrentBanner(prev => (prev - 1 + slides.length) % slides.length);
  const autoPlay = slides.length > 1 && !paused && !hovered && !reducedMotion;

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setTimeout(nextBanner, 6000);
    return () => clearTimeout(timer);
  }, [autoPlay, currentBanner, nextBanner]);

  const hasDeals = products.some(p => p.originalPrice && p.originalPrice > p.price);
  useEffect(() => {
    if (hasDeals && hash === '#deals') document.getElementById('deals')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' });
  }, [hash, reducedMotion, hasDeals]);

  const categoryProducts = products.filter(p => p.category === slide.category);
  const startingPrice = categoryProducts.length ? Math.min(...categoryProducts.map(p => p.price)) : null;
  const deals = products.filter(p => p.originalPrice && p.originalPrice > p.price).slice(0, 4);
  const brands = Array.from(new Set(products.map(p => p.brand).filter(Boolean))).slice(0, 8);
  const productGrid = (items: typeof products): ReactNode => (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
      {items.map(product => <ProductCard key={product.id} product={product} />)}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <div className="container mx-auto px-4 lg:px-8">
          {/* A compact, cinematic slider: product imagery stays visible beside the copy. */}
          <section
            aria-label="Featured electronics"
            aria-roledescription="carousel"
            className="relative mt-4 overflow-hidden rounded-2xl bg-ink text-ink-foreground md:mt-6 md:rounded-3xl"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onKeyDown={e => {
              if (e.key === 'ArrowRight') nextBanner();
              if (e.key === 'ArrowLeft') prevBanner();
            }}
          >
            <div className="relative min-h-[470px] md:min-h-[430px] lg:min-h-[470px]">
              <AnimatePresence mode="wait">
                <motion.div key={slide.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.35 }} className="absolute inset-0">
                  <img src={slide.image} alt={slide.title} className={`absolute inset-x-0 bottom-0 h-[60%] w-full object-cover object-right md:inset-0 md:h-full ${isRTL ? 'md:-scale-x-100' : ''}`} />
                  <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-transparent md:bg-gradient-to-r md:from-ink/95 md:via-ink/40 md:to-transparent rtl:md:bg-gradient-to-l" />
                </motion.div>
              </AnimatePresence>
              <div className="relative z-10 px-6 pb-16 pt-7 md:flex md:min-h-[430px] md:items-center md:px-10 md:py-14 lg:min-h-[470px] lg:px-14">
                <div className="max-w-sm md:max-w-[45%]">
                  <p className="mb-4 flex items-center gap-2 font-body text-[10px] font-bold uppercase tracking-[0.2em] text-spark md:text-xs"><span className="h-1.5 w-1.5 rounded-full bg-spark" />{slide.eyebrow}</p>
                  <h1 className="heading-display text-[32px] font-bold leading-[1.15] tracking-tight md:text-[42px] lg:text-[52px]">{slide.title}</h1>
                  <p className="mt-4 max-w-sm font-body text-xs leading-relaxed text-ink-foreground/65 md:text-sm">{slide.sub}</p>
                  <div className="mt-6 flex items-center gap-4 md:mt-7">
                    <Link to={slide.href} className="inline-flex items-center gap-3 rounded-full bg-spark px-5 py-3 font-body text-xs font-extrabold text-spark-foreground transition-all hover:-translate-y-0.5 hover:bg-spark/90 md:px-6">{t('hero.shop_now')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
                    {startingPrice !== null && <p className="font-body text-[10px] text-ink-foreground/60 md:text-xs">{t('home.from')}<span className="mt-0.5 block text-base font-extrabold text-ink-foreground md:text-lg">SAR {startingPrice.toLocaleString('en-SA')}</span></p>}
                  </div>
                </div>
              </div>
            </div>
            {slides.length > 1 && (
              <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-6 pb-4 md:px-10 md:pb-6 lg:px-14">
                <div className="flex items-center gap-2" aria-label="Choose slide">
                  {slides.map((s, i) => (
                    <button key={s.id} onClick={() => setCurrentBanner(i)} aria-label={`Slide ${i + 1}: ${s.title}`} aria-current={i === activeIndex ? 'true' : undefined} className="flex h-8 items-center">
                      <span className={`relative block h-1 overflow-hidden rounded-full transition-all ${i === activeIndex ? 'w-10 bg-ink-foreground/25' : 'w-4 bg-ink-foreground/25 hover:bg-ink-foreground/60'}`}>
                        {i === activeIndex && <span key={`${currentBanner}-${autoPlay}`} className={`absolute inset-0 origin-left rounded-full bg-spark ${autoPlay ? 'animate-slide-progress' : ''}`} />}
                      </span>
                    </button>
                  ))}
                  <span className="ms-2 font-body text-[10px] font-semibold text-ink-foreground/60">0{activeIndex + 1} / 0{slides.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPaused(p => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className="flex h-8 w-8 items-center justify-center rounded-full text-ink-foreground/60 transition-colors hover:text-ink-foreground">{paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}</button>
                  <button onClick={prevBanner} aria-label="Previous slide" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-foreground/25 bg-ink/20 text-ink-foreground transition-colors hover:bg-ink-foreground/15"><ChevronLeft className="h-4 w-4" /></button>
                  <button onClick={nextBanner} aria-label="Next slide" className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-foreground/25 bg-ink/20 text-ink-foreground transition-colors hover:bg-ink-foreground/15"><ChevronRight className="h-4 w-4" /></button>
                </div>
              </div>
            )}
          </section>

          {/* Service strip */}
          <div className="my-5 grid grid-cols-2 gap-y-4 rounded-2xl border border-border bg-card p-4 shadow-card md:my-6 md:grid-cols-4 md:p-5">
            {[
              { icon: Truck, title: t('why.delivery'), sub: 'Saudi Arabia' },
              { icon: Shield, title: t('why.authentic'), sub: 'Foysal Electronics' },
              { icon: Banknote, title: t('nav.cod'), sub: 'SAR / ر.س' },
              { icon: Zap, title: t('why.performance'), sub: t('footer.contact') },
            ].map((item, i) => (
              <div key={i} className={`flex items-center justify-center gap-2.5 px-2 ${i > 0 ? 'md:border-s md:border-border' : ''}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neon/5 text-neon"><item.icon className="h-4 w-4" /></span>
                <div><p className="font-body text-[10px] font-extrabold text-foreground md:text-xs">{item.title}</p><p className="mt-1 font-body text-[9px] text-muted-foreground md:text-[10px]">{item.sub}</p></div>
              </div>
            ))}
          </div>

          {/* Category tiles */}
          <section aria-label="Electronics & mobile accessory categories" className="py-5 md:py-8">
            <SectionHeading label={t('categories.browse')} title={t('categories.title')} linkText={t('categories.all')} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {dbCategories.map(cat => {
                const Icon = getCategoryIcon(cat.slug);
                return (
                  <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="group relative flex min-w-0 flex-col items-center rounded-2xl border border-border bg-card p-3 text-center shadow-card transition-all hover:-translate-y-1 hover:border-neon/30 hover:shadow-lift">
                    <div className="relative mb-3 aspect-square w-full max-w-[160px] overflow-hidden rounded-xl bg-muted">
                      <img src={cat.image_url || categoryImages[cat.slug] || phonesImg} alt={cat.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                      <span className="absolute bottom-1.5 end-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-card/90 text-neon"><Icon className="h-3 w-3" /></span>
                    </div>
                    <h3 className="font-body text-[11px] font-bold leading-snug text-foreground group-hover:text-neon">{cat.name}</h3>
                    <p className="mt-1 font-body text-[9px] text-muted-foreground">{countCategoryProducts(cat, products, categoryLinks)} {t('categories.products')}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Featured collections */}
          <section aria-label="Featured collections" className="grid gap-4 py-5 md:grid-cols-2 md:py-8">
            {(promoBanners.length > 0 ? promoBanners.map(b => ({ id: b.id, image: b.image_url, title: b.title, label: b.subtitle || '', href: b.link_url || '/shop' })) : [
              { id: 'audio', image: audioHeroAsset.url, title: t('slide2.title'), label: t('slide2.eyebrow'), href: '/shop?category=audio' },
              { id: 'gaming', image: gamingHeroAsset.url, title: t('slide3.title'), label: t('slide3.eyebrow'), href: '/shop?category=gaming' },
            ]).map(promo => (
              <Link key={promo.id} to={promo.href} className="group relative min-h-[200px] overflow-hidden rounded-2xl bg-ink text-ink-foreground md:min-h-[220px]">
                <img src={promo.image} alt={promo.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/50 to-transparent rtl:bg-gradient-to-l" />
                <div className="relative max-w-[60%] px-5 py-7 md:px-7 md:py-8"><p className="mb-3 font-body text-[10px] font-bold uppercase tracking-widest text-spark">{promo.label}</p><h2 className="heading-display text-xl font-bold leading-snug md:text-2xl">{promo.title}</h2><span className="mt-5 inline-flex items-center gap-2 border-b border-spark/60 pb-1 font-body text-[10px] font-bold text-spark">{t('hero.shop_now')}<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></span></div>
              </Link>
            ))}
          </section>
        </div>

        {/* Deals panel */}
        {deals.length > 0 && (
          <section id="deals" className="my-5 scroll-mt-40 bg-ink-gradient py-8 md:my-8 md:py-10">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="mb-6 flex items-end justify-between gap-3">
                <div><p className="mb-2 flex items-center gap-1.5 font-body text-[10px] font-extrabold uppercase tracking-[0.18em] text-spark md:text-xs"><Flame className="h-3.5 w-3.5" />{t('card.sale')}</p><h2 className="heading-display text-2xl font-bold text-ink-foreground md:text-3xl">{t('home.deals_title')}</h2></div>
                <Link to="/shop" className="flex items-center gap-2 rounded-full border border-ink-foreground/25 px-3 py-2 font-body text-[10px] font-bold text-ink-foreground transition-colors hover:border-spark hover:text-spark md:px-4 md:text-xs">{t('home.view_deals')}<ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" /></Link>
              </div>
              {productGrid(deals)}
            </div>
          </section>
        )}

        <div className="container mx-auto px-4 lg:px-8">
          <section className="py-6 md:py-9">
            <SectionHeading label={t('trending.label')} title={t('trending.title')} linkText={t('trending.view_all')} icon={Zap} />
            {productGrid(trendingProducts.slice(0, 8))}
          </section>

          {/* Brand names link directly to the matching catalogue search. */}
          {brands.length > 0 && <section className="py-6 md:py-9">
            <SectionHeading label={t('home.brands_label')} title={t('home.brands_title')} linkText={t('home.shop_all')} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {brands.map(brand => <Link key={brand} to={`/shop?q=${encodeURIComponent(brand)}`} className="flex h-20 items-center justify-center rounded-xl border border-border bg-card px-3 text-center font-heading text-sm font-bold tracking-tight text-foreground/70 transition-all hover:border-neon/30 hover:bg-neon/5 hover:text-neon">{brand}</Link>)}
            </div>
          </section>}

          {bestSellers.length > 0 && <section className="py-6 md:py-9">
            <SectionHeading label={t('home.best_label')} title={t('home.best_title')} linkText={t('home.shop_all')} icon={Flame} />
            {productGrid(bestSellers)}
          </section>}

          <section className="py-6 md:py-9">
            <SectionHeading label={t('new.label')} title={t('new.title')} linkText={t('home.shop_all')} />
            {productGrid(newProducts.slice(0, 8))}
          </section>

          {/* Closing brand panel */}
          <section className="relative mb-10 mt-6 overflow-hidden rounded-3xl bg-ink-gradient px-6 py-10 text-ink-foreground md:mb-14 md:px-10 md:py-12">
            <div className="tech-grid pointer-events-none absolute inset-0" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl"><p className="mb-3 font-body text-[10px] font-bold uppercase tracking-[0.18em] text-spark">Foysal Electronics</p><h2 className="heading-display text-2xl font-bold md:text-3xl">{t('hero.fuel')} {t('hero.game')}</h2><p className="mt-3 font-body text-xs leading-relaxed text-ink-foreground/60 md:text-sm">{t('hero.subtitle')}</p></div>
              <Link to="/shop" className="inline-flex shrink-0 items-center gap-3 rounded-full bg-spark px-6 py-3 font-body text-xs font-extrabold text-spark-foreground transition-colors hover:bg-spark/90">{t('hero.shop_now')}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
