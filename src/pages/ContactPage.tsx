import logoAsset from '@/assets/foysal-electronics-logo.png.asset.json';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { usePageContent } from '@/hooks/usePageContents';
import { useSettings } from '@/hooks/useDatabase';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react';

const ContactPage = () => {
  const { data: page, isLoading } = usePageContent('contact');
  const { data: settings } = useSettings();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="">
        <div className="container mx-auto px-4 lg:px-8 py-12 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <p className="mb-3 font-body text-xs font-extrabold uppercase tracking-[0.18em] text-neon">Foysal Electronics</p>
            <h1 className="heading-display text-3xl md:text-4xl font-bold mb-8 text-foreground">
              {isLoading ? 'Loading...' : page?.page_title || 'Contact Us'}
            </h1>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-ink-gradient p-6 text-ink-foreground md:p-8">
                <img src={logoAsset.url} alt="Foysal Electronics" className="mb-6 h-auto w-full max-w-sm object-contain" />
                {page?.content && (
                  <div className="mb-8">
                    {page.content.split('\n').map((paragraph, i) => (
                      paragraph.trim() ? (
                        <p key={i} className="font-body text-sm text-ink-foreground/75 leading-relaxed mb-4">
                          {paragraph}
                        </p>
                      ) : null
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {(settings as any)?.contact_email && (
                  <a href={`mailto:${(settings as any).contact_email}`} className="flex items-start gap-4 p-5 bg-card border border-border rounded-2xl shadow-card hover:border-primary/30 transition-colors group">
                    <div className="w-12 h-12 bg-neon/10 rounded-full flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-neon" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold uppercase tracking-wider text-sm text-foreground mb-1">Email</h3>
                      <p className="font-body text-xs break-all text-muted-foreground group-hover:text-neon transition-colors">{(settings as any).contact_email}</p>
                    </div>
                  </a>
                )}

                {(settings as any)?.contact_phone && (
                  <div className="flex items-start gap-4 p-5 bg-card border border-border rounded-2xl shadow-card">
                    <div className="w-12 h-12 bg-neon/10 rounded-full flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-neon" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold uppercase tracking-wider text-sm text-foreground mb-1">Call / WhatsApp</h3>
                      <div className="font-body text-sm text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
                        <a href={`tel:${(settings as any).contact_phone.replace(/[^+0-9]/g, '')}`} className="hover:text-neon transition-colors">{(settings as any).contact_phone}</a>
                        <span aria-hidden="true">·</span>
                        <a
                          href={`https://wa.me/${(settings as any).contact_phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-neon transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" /> WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {(settings as any)?.contact_address && (
                  <div className="flex items-start gap-4 p-5 bg-card border border-border rounded-2xl shadow-card">
                    <div className="w-12 h-12 bg-neon/10 rounded-full flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-neon" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold uppercase tracking-wider text-sm text-foreground mb-1">Address</h3>
                      <p className="font-body text-sm text-muted-foreground">{(settings as any).contact_address}</p>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContactPage;
