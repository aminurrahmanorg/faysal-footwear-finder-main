import { Smartphone, Laptop, Headphones, Gamepad2, Watch, Camera, Lightbulb, Cable, Cpu, type LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  smartphones: Smartphone,
  'laptops-tablets': Laptop,
  audio: Headphones,
  gaming: Gamepad2,
  wearables: Watch,
  cameras: Camera,
  'smart-home': Lightbulb,
  accessories: Cable,
};

export const getCategoryIcon = (slug: string): LucideIcon => icons[slug] || Cpu;
