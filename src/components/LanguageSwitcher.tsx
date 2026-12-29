import { useLanguage } from '@/context/LanguageContext';
import { Globe } from 'lucide-react';

const LanguageSwitcher = ({ className = 'text-foreground hover-neon' }: { className?: string }) => {
  const { language, setLanguage } = useLanguage();

  const toggle = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <button
      onClick={toggle}
      className={`flex items-center gap-1.5 font-body text-xs font-semibold tracking-wide transition-colors duration-300 ${className}`}
      aria-label="Switch language"
    >
      <Globe className="w-4 h-4" />
      <span>{language === 'en' ? 'عربي' : 'EN'}</span>
    </button>
  );
};

export default LanguageSwitcher;
