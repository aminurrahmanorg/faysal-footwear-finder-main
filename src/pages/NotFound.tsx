import { Link, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Cpu, ArrowRight } from "lucide-react";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-14 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-ink-gradient px-6 py-16 text-center text-ink-foreground">
          <div className="tech-grid pointer-events-none absolute inset-0" />
          <div className="relative">
            <Cpu className="mx-auto mb-5 h-12 w-12 text-spark" strokeWidth={1.3} />
            <p className="mb-4 font-body text-xs font-bold uppercase tracking-[0.18em] text-spark">Foysal Electronics</p>
            <h1 className="heading-display text-6xl font-bold">404</h1>
            <p className="mb-8 mt-4 font-body text-sm text-ink-foreground/70">Oops! Page not found</p>
            <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-spark px-6 py-3 font-body text-xs font-extrabold text-spark-foreground transition-colors hover:bg-spark/90">Return to Home<ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
