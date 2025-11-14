export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  image?: string | null;
}

export interface MenuCategory {
  categoryName: string;
  items: MenuItem[];
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface RestaurantProfile {
  name: string;
  logo: string | null; // base64 encoded image
  whatsappNumber: string;
  location: string;
}