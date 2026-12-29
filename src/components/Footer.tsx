import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube } from 'lucide-react';
import { useSettings } from '@/hooks/useDatabase';
import { useActiveCategories } from '@/hooks/useCategories';
import { useLanguage } from '@/context/LanguageContext';
import logoAsset from '@/assets/foysal-electronics-logo.png.asset.json';

const Footer = () => {
  const { data: settings } = useSettings();
  const { data: categories = [] } = useActiveCategories();
  const { t } = useLanguage();
  const s = settings as any;

  return (
    <footer className="bg-ink-gradient text-ink-foreground">
      <div className="container mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="mb-5">
              <img src={logoAsset.url} alt="Foysal Electronics" className="h-20 w-auto max-w-full object-contain object-left" />
            </div>
            <p className="text-ink-foreground/80 font-body text-sm leading-relaxed mb-6">
              {s?.footer_description || 'Mobile phones, audio, computers and everyday electronics. Shop in Saudi Riyal with delivery across Saudi Arabia.'}
            </p>
            <div className="flex gap-4">
              {s?.instagram_url && <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="text-ink-foreground/70 hover:text-spark transition-colors"><Instagram className="w-5 h-5" /></a>}
              {s?.facebook_url && <a href={s.facebook_url} target="_blank" rel="noopener noreferrer" className="text-ink-foreground/70 hover:text-spark transition-colors"><Facebook className="w-5 h-5" /></a>}
              {s?.twitter_url && <a href={s.twitter_url} target="_blank" rel="noopener noreferrer" className="text-ink-foreground/70 hover:text-spark transition-colors"><Twitter className="w-5 h-5" /></a>}
              {s?.youtube_url && <a href={s.youtube_url} target="_blank" rel="noopener noreferrer" className="text-ink-foreground/70 hover:text-spark transition-colors"><Youtube className="w-5 h-5" /></a>}
              {!s?.instagram_url && !s?.facebook_url && !s?.twitter_url && !s?.youtube_url && (
                <>
                  <span className="text-ink-foreground/70"><Instagram className="w-5 h-5" /></span>
                  <span className="text-ink-foreground/70"><Facebook className="w-5 h-5" /></span>
                </>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-heading text-lg font-semibold tracking-tight mb-5">{t('footer.shop')}</h4>
            <ul className="space-y-3 font-body text-sm text-ink-foreground/80">
              {categories.slice(0, 5).map(cat => (
                <li key={cat.id}><Link to={`/shop?category=${cat.slug}`} className="hover:text-spark transition-colors">{cat.name}</Link></li>
              ))}
              {categories.length === 0 && <li><Link to="/shop" className="hover:text-spark transition-colors">{t('footer.all_products')}</Link></li>}
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-lg font-semibold tracking-tight mb-5">{t('footer.company')}</h4>
            <ul className="space-y-3 font-body text-sm text-ink-foreground/80">
              <li><Link to="/about" className="hover:text-spark transition-colors">{t('footer.about')}</Link></li>
              <li><Link to="/contact" className="hover:text-spark transition-colors">{t('footer.contact')}</Link></li>
              <li><Link to="/shop" className="hover:text-spark transition-colors">{t('nav.shop')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-lg font-semibold tracking-tight mb-5">{t('footer.contact_title')}</h4>
            <div className="font-body text-sm text-ink-foreground/80 space-y-2">
              {s?.contact_address && <p>{s.contact_address}</p>}
              {s?.contact_email && <p>{s.contact_email}</p>}
              {s?.contact_phone && <p>{s.contact_phone}</p>}
              {s?.whatsapp_number && <p>{t('footer.whatsapp')}: {s.whatsapp_number}</p>}
            </div>
          </div>
        </div>

        <div className="border-t border-ink-foreground/15 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-body text-xs text-ink-foreground/70">{s?.footer_copyright || '© 2026 Foysal Electronics. All rights reserved.'}</p>
          <p className="font-body text-xs text-ink-foreground/70">{s?.footer_tagline || 'Riyadh, Saudi Arabia'} · SAR / ر.س</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
