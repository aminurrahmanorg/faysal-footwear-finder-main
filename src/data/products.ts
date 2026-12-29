export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images: string[];
  sizes: number[];
  colors: string[];
  description: string;
  rating: number;
  reviews: number;
  isTrending?: boolean;
  isNew?: boolean;
}

export const products: Product[] = [
  { id: 'demo-phone', name: 'Nova X Pro 5G', brand: 'Nova', price: 2899, originalPrice: 3199, category: 'smartphones', image: '/assets/electronics/phones.jpg', images: ['/assets/electronics/phones.jpg'], sizes: [128, 256, 512], colors: ['Midnight Black', 'Pearl White', 'Crimson Red'], description: 'Flagship 5G smartphone with a vivid OLED display, pro-grade camera system and all-day battery.', rating: 4.8, reviews: 184, isTrending: true, isNew: true },
  { id: 'demo-laptop', name: 'AirBook Pro 14', brand: 'AirBook', price: 4599, originalPrice: 4999, category: 'laptops-tablets', image: '/assets/electronics/laptops.jpg', images: ['/assets/electronics/laptops.jpg'], sizes: [512, 1024], colors: ['Space Grey', 'Silver'], description: 'Slim performance laptop with a sharp 14-inch display, fast processor and long battery life.', rating: 4.9, reviews: 126, isTrending: true, isNew: true },
  { id: 'demo-audio', name: 'Pulse ANC Headphones', brand: 'Pulse', price: 699, originalPrice: 849, category: 'audio', image: '/assets/electronics/audio.jpg', images: ['/assets/electronics/audio.jpg'], sizes: [1], colors: ['Black', 'Red', 'White'], description: 'Immersive wireless headphones with adaptive noise cancellation and rich spatial sound.', rating: 4.7, reviews: 231, isTrending: true },
  { id: 'demo-gaming', name: 'GameCore Wireless Controller', brand: 'GameCore', price: 299, originalPrice: 349, category: 'gaming', image: '/assets/electronics/gaming.jpg', images: ['/assets/electronics/gaming.jpg'], sizes: [1], colors: ['Carbon Black', 'Racing Red'], description: 'Responsive wireless controller with precision triggers and multi-platform support.', rating: 4.8, reviews: 98, isTrending: true, isNew: true },
  { id: 'demo-watch', name: 'Active One Smartwatch', brand: 'Active', price: 899, originalPrice: 999, category: 'wearables', image: '/assets/electronics/wearables.jpg', images: ['/assets/electronics/wearables.jpg'], sizes: [42, 46], colors: ['Black', 'Silver', 'Red'], description: 'Advanced fitness, health and notification tracking in a durable smartwatch.', rating: 4.6, reviews: 145, isNew: true },
  { id: 'demo-camera', name: 'Creator X Mirrorless Camera', brand: 'Creator', price: 3799, originalPrice: 4199, category: 'cameras', image: '/assets/electronics/cameras.jpg', images: ['/assets/electronics/cameras.jpg'], sizes: [1], colors: ['Black'], description: 'Compact mirrorless camera with crisp 4K video and fast autofocus.', rating: 4.9, reviews: 73, isTrending: true },
  { id: 'demo-home', name: 'Home Mini Smart Speaker', brand: 'HomeSync', price: 249, originalPrice: 299, category: 'smart-home', image: '/assets/electronics/smart-home.jpg', images: ['/assets/electronics/smart-home.jpg'], sizes: [1], colors: ['Chalk', 'Charcoal'], description: 'Voice-controlled smart speaker with room-filling sound and connected-home controls.', rating: 4.6, reviews: 318, isNew: true },
  { id: 'demo-power', name: 'PowerMax 20000 Power Bank', brand: 'PowerMax', price: 179, originalPrice: 229, category: 'accessories', image: '/assets/electronics/accessories.jpg', images: ['/assets/electronics/accessories.jpg'], sizes: [20], colors: ['Black', 'White'], description: 'High-capacity fast-charging power bank with USB-C and dual-device charging.', rating: 4.7, reviews: 407, isTrending: true },
];

export const categories = [
  { id: 'smartphones', name: 'Smartphones', count: 24, emoji: '📱' },
  { id: 'laptops-tablets', name: 'Laptops & Tablets', count: 18, emoji: '💻' },
  { id: 'audio', name: 'Audio', count: 32, emoji: '🎧' },
  { id: 'gaming', name: 'Gaming', count: 21, emoji: '🎮' },
  { id: 'wearables', name: 'Wearables', count: 16, emoji: '⌚' },
  { id: 'cameras', name: 'Cameras', count: 12, emoji: '📷' },
  { id: 'smart-home', name: 'Smart Home', count: 27, emoji: '🏠' },
  { id: 'accessories', name: 'Accessories', count: 48, emoji: '🔌' },
] as const;

export const brands = ['Nova', 'AirBook', 'Pulse', 'GameCore', 'Active', 'Creator', 'HomeSync', 'PowerMax'] as const;