import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { usePageContent } from '@/hooks/usePageContents';
import { motion } from 'framer-motion';

const AboutPage = () => {
  const { data: page, isLoading } = usePageContent('about');

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="">
        <div className="container mx-auto px-4 lg:px-8 py-12 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto rounded-3xl border border-border bg-card p-6 shadow-card md:p-12"
          >
            <p className="mb-3 font-body text-xs font-extrabold uppercase tracking-[0.18em] text-neon">Foysal Electronics</p>
            <h1 className="heading-display text-3xl md:text-4xl font-bold mb-8 text-foreground">
              {isLoading ? 'Loading...' : page?.page_title || 'About Us'}
            </h1>
            {page?.content && (
              <div className="prose prose-lg max-w-none">
                {page.content.split('\n').map((paragraph, i) => (
                  paragraph.trim() ? (
                    <p key={i} className="font-body text-muted-foreground leading-relaxed mb-6 text-sm md:text-base">
                      {paragraph}
                    </p>
                  ) : null
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AboutPage;
