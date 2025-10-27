export type UserRole = 'customer' | 'owner' | 'admin';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivering' | 'delivered' | 'cancelled';

export type CertificationStatus = 'pending' | 'approved' | 'rejected';

export type PaymentMethod = 'card' | 'cash';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  phone: string;
  role: UserRole;
  address?: string;
  avatar?: string;
  createdAt: string;
  restaurantId?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  description: string;
  image: string;
  coverImage?: string;
  cuisineTypes: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder: number;
  halalCertified: boolean;
  isOpen: boolean;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
  ownerId: string;
  createdAt: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  displayOrder: number;
}

export interface MenuItemOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuItemOptionGroup {
  id: string;
  name: string;
  required: boolean;
  multiSelect: boolean;
  options: MenuItemOption[];
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  image: string;
  price: number;
  categoryId: string;
  categoryName: string;
  isPopular: boolean;
  isAvailable: boolean;
  hasPromo?: boolean;
  promoLabel?: string;
  discountedPrice?: number;
  tags?: string[];
  optionGroups?: MenuItemOptionGroup[];
  createdAt: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: {
    groupId: string;
    groupName: string;
    options: MenuItemOption[];
  }[];
  notes?: string;
  itemTotal: number;
}

export interface OrderItem {
  menuItemId: string;
  menuItemName: string;
  menuItemImage: string;
  quantity: number;
  price: number;
  selectedOptions: {
    groupId: string;
    groupName: string;
    options: MenuItemOption[];
  }[];
  notes?: string;
  itemTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  deliveryAddress: string;
  deliveryType: 'delivery' | 'pickup';
  deliveryInstructions?: string;
  estimatedDeliveryTime?: string;
  placedAt: string;
  confirmedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
}

export interface Certification {
  id: string;
  restaurantId: string;
  restaurantName: string;
  documentType: string;
  documentUrl: string;
  issuedBy: string;
  issuedDate: string;
  expiryDate: string;
  status: CertificationStatus;
  uploadedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewNotes?: string;
}

export interface Review {
  id: string;
  restaurantId: string;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  orderId: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: string;
  response?: {
    text: string;
    respondedAt: string;
  };
}

export interface Offer {
  id: string;
  restaurantId: string;
  title: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  code?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface FilterState {
  categories: string[];
  dietaryPreferences: string[];
  priceRange: string[];
  sortBy: 'relevance' | 'rating' | 'fastest' | 'priceLowToHigh' | 'priceHighToLow';
  searchQuery: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}
