# Halal Eats App - Complete Documentation

## 📱 About This App

**Halal Eats** is a comprehensive food delivery mobile application focusing on halal-certified restaurants. Built as a **frontend-only** React Native + Expo app with full CRUD operations on mock data, it's designed to be connected to a Spring Boot backend in the future.

### Key Features
- 🕌 Halal certification system for restaurants
- 👥 Role-based access (Customer, Owner, Admin)
- 🍽️ Full menu management with options and variations
- 🛒 Shopping cart with item customization
- 🔍 Advanced search and filtering
- 📊 Owner dashboard for restaurant management
- ✅ Admin certification validation system
- 💾 Local data persistence with AsyncStorage

---

## 🎨 Design References

The app UI is based on the following design principles:
- **Home Screen**: Clean layout with location header, search bar, filter chips, horizontal "Popular Dishes" section, and vertical restaurant list with halal badges
- **Search/Filters**: Prominent search bar, orange "Filters" button, expandable filters panel with category chips, dietary preferences, price range, and sort options
- **Color Scheme**: Orange (#FF6B35) primary color, green (#00C851) for halal badges, clean white backgrounds

---

## 🚀 Quick Start

### Test Accounts

Login with these pre-configured accounts:

| Role | Email | Password |
|------|-------|----------|
| **Customer** | customer@test.com | password123 |
| **Owner** | owner@test.com | password123 |
| **Admin** | admin@test.com | password123 |

### Running the App

```bash
# Start development server
npm start
# or
npx expo start

# For mobile testing
npx expo start --tunnel
```

---

## 📁 Project Structure

```
halal-eats-app/
│
├── app/                              # Expo Router screens
│   ├── _layout.tsx                   # ✅ Root layout with auth guards
│   │
│   ├── auth/                         # ✅ Authentication flow
│   │   ├── onboarding.tsx           # ✅ Welcome screen
│   │   ├── login.tsx                # ✅ Login with test accounts
│   │   └── signup.tsx               # ✅ Signup with role selection
│   │
│   ├── (tabs)/                       # ✅ Tab navigation (role-based)
│   │   ├── _layout.tsx              # ✅ Dynamic tabs based on user role
│   │   │
│   │   ├── index.tsx                # ✅ Customer Home (Popular Dishes, Restaurants)
│   │   ├── search.tsx               # ✅ Search & Filters
│   │   ├── orders.tsx               # ⏳ Customer Orders List
│   │   ├── profile.tsx              # ⏳ User Profile
│   │   │
│   │   ├── owner/                   # ⏳ Owner Screens
│   │   │   ├── dashboard.tsx       # ⏳ Sales overview, active orders
│   │   │   ├── orders.tsx          # ⏳ Manage incoming orders
│   │   │   └── menu.tsx            # ⏳ Menu CRUD with image upload
│   │   │
│   │   └── admin/                   # ⏳ Admin Screens
│   │       ├── dashboard.tsx       # ⏳ System overview
│   │       ├── restaurants.tsx     # ⏳ Manage all restaurants
│   │       └── certifications.tsx  # ⏳ Validate halal certifications
│   │
│   ├── restaurant/[id].tsx          # ⏳ Restaurant Details & Menu
│   ├── cart.tsx                     # ⏳ Shopping Cart Modal
│   ├── checkout.tsx                 # ⏳ Checkout & Payment
│   └── order/[id].tsx               # ⏳ Order Details & Tracking
│
├── src/
│   │
│   ├── api/                         # ✅ Mock API Layer (Full CRUD)
│   │   ├── storage.ts               # ✅ AsyncStorage wrapper
│   │   ├── users.ts                 # ✅ User CRUD operations
│   │   ├── restaurants.ts           # ✅ Restaurant CRUD
│   │   ├── menu.ts                  # ✅ Menu items CRUD
│   │   ├── orders.ts                # ✅ Order CRUD & status updates
│   │   ├── certifications.ts        # ✅ Certification CRUD & review
│   │   └── offers.ts                # ✅ Offer/promo CRUD
│   │
│   ├── mock/
│   │   └── data.ts                  # ✅ Initial mock data
│   │
│   ├── store/                       # ✅ Zustand State Management
│   │   ├── authStore.ts             # ✅ Authentication state & persistence
│   │   └── cartStore.ts             # ✅ Shopping cart with item management
│   │
│   ├── components/                  # ✅ Reusable UI Components
│   │   ├── HalalBadge.tsx           # ✅ Green "HALAL" badge
│   │   ├── RestaurantCard.tsx       # ✅ Restaurant card with rating, distance
│   │   ├── DishCard.tsx             # ✅ Menu item card (horizontal & vertical)
│   │   └── FilterChip.tsx           # ✅ Toggleable filter chips
│   │
│   └── utils/                       # ✅ Utilities & Helpers
│       ├── types.ts                 # ✅ TypeScript definitions
│       ├── constants.ts             # ✅ Colors, cuisine types, config
│       └── filters.ts               # ✅ Search, filter, sort logic
│
├── assets/                          # Static assets
├── package.json
└── tsconfig.json

Legend:
✅ = Fully Implemented
⏳ = TODO / Not Yet Implemented
```

---

## 🗄️ Data Architecture

### Entities & Types

All TypeScript types are defined in `src/utils/types.ts`:

#### Core Entities
- **User**: Authentication, profile, role (customer/owner/admin)
- **Restaurant**: Details, location, halal certification, ratings
- **MenuItem**: Dishes with prices, options, categories
- **Order**: Customer orders with items, status, delivery info
- **Certification**: Halal certificates for restaurants
- **Offer**: Promotional offers and discounts

#### Key Features
- **Option Groups**: Required and optional selections (size, extras, toppings)
- **Cart Items**: Menu items with selected options and quantities
- **Order Status**: pending → confirmed → preparing → ready → delivering → delivered
- **Certification Status**: pending → approved/rejected
- **Filter State**: Categories, dietary prefs, price range, sort

### Mock Data Persistence

All data is stored in **AsyncStorage** with these keys:
- `@halal_eats/users`
- `@halal_eats/restaurants`
- `@halal_eats/menu_items`
- `@halal_eats/orders`
- `@halal_eats/certifications`
- `@halal_eats/offers`
- `@halal_eats/current_user`

**To reset data:**
```tsx
import { clearAllData } from './src/api/storage';
await clearAllData();
```

---

## 🎯 Implemented Features

### ✅ Authentication & Authorization
- Onboarding screen with beautiful background
- Login with email/password
- Signup with name, email, phone, role selection
- Persistent auth state across sessions
- Role-based navigation (Customer/Owner/Admin see different tabs)
- Auto-redirect based on login status

### ✅ Customer Home Screen
- **Header**: Location display + cart button with badge
- **Search Bar**: Navigates to search screen
- **Filter Chips**: Quick filters (Delivery, Rating)
- **Popular Dishes**: Horizontal scroll of trending items
- **Restaurants List**: Vertical list with:
  - Restaurant image
  - Name, cuisine types
  - Rating with review count
  - Delivery time
  - Distance from user
  - Delivery fee
  - **HALAL badge** (green) if certified
  - "Closed" badge if not open

### ✅ Search & Filters Screen
- **Search Input**: Real-time search by restaurant/dish name
- **Orange "Filters" Button**: Toggle filters panel
- **Filters Panel**:
  - **Categories**: Burgers, Pizza, Healthy, Japanese, Mexican, American
  - **Dietary Preferences**: Halal, Vegetarian, Vegan, Gluten-Free
  - **Price Range**: $, $$, $$$, $$$$
  - **Sort By**: Relevance, Top Rated, Fastest, Price: Low to High, Price: High to Low
- Results count display
- Filtered restaurant cards

### ✅ CRUD API Layer
All operations in `src/api/`:
- **Create**: Add new entities
- **Read**: Get all, get by ID, search, filter
- **Update**: Modify existing entities
- **Delete**: Remove entities
- **Persist**: All changes saved to AsyncStorage

### ✅ State Management
- **Auth Store**: User login/logout, persistent session
- **Cart Store**: Add items, update quantity, remove items, clear cart, calculate subtotal

### ✅ UI Components
- **HalalBadge**: Green badge for certified restaurants
- **RestaurantCard**: Complete restaurant info card
- **DishCard**: Menu item card with horizontal/vertical layouts
- **FilterChip**: Toggleable filter buttons

### ✅ Utilities
- **Distance Calculation**: Haversine formula for location distance
- **Filter Logic**: Client-side filtering and sorting
- **Search Logic**: Multi-field search across restaurants and dishes

---

## ⏳ TODO: Screens to Build

### 🛒 Restaurant Details (`app/restaurant/[id].tsx`)
**Purpose**: Display restaurant menu and allow adding items to cart

**Key Features**:
- Restaurant cover image and info
- Menu items grouped by category
- "Add to Cart" with option selection modal
- Active offers display
- Customer reviews section

**Implementation Guide**:
```tsx
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getRestaurantById } from '../../src/api/restaurants';
import { getMenuItemsByRestaurant } from '../../src/api/menu';

export default function RestaurantDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: restaurant } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: () => getRestaurantById(id as string),
  });

  const { data: menuItems } = useQuery({
    queryKey: ['menu', id],
    queryFn: () => getMenuItemsByRestaurant(id as string),
  });

  // Group menu items by category
  // Render menu with "Add to Cart" buttons
  // Show modal for option selection
}
```

---

### 🛒 Cart Screen (`app/cart.tsx`)
**Purpose**: View cart items, adjust quantities, proceed to checkout

**Key Features**:
- List all cart items with selected options
- Quantity increment/decrement buttons
- Remove individual items
- "Clear Cart" action
- Subtotal, delivery fee, tax calculation
- Promo code input
- "Checkout" button

**Implementation Guide**:
```tsx
import { useCartStore } from '../src/store/cartStore';

export default function CartScreen() {
  const items = useCartStore(state => state.items);
  const restaurant = useCartStore(state => state.restaurant);
  const updateQuantity = useCartStore(state => state.updateQuantity);
  const removeItem = useCartStore(state => state.removeItem);
  const clearCart = useCartStore(state => state.clearCart);
  const subtotal = useCartStore(state => state.getSubtotal());

  // Render cart items
  // Calculate totals
  // Handle checkout navigation
}
```

---

### 💳 Checkout Screen (`app/checkout.tsx`)
**Purpose**: Finalize order with delivery details and payment

**Key Features**:
- Delivery address selection
- Delivery vs Pickup toggle
- Delivery instructions input
- Payment method selection (Card/Cash)
- Order summary with itemized breakdown
- "Place Order" button

**Implementation Guide**:
```tsx
import { useMutation } from '@tanstack/react-query';
import { createOrder } from '../src/api/orders';
import { useCartStore } from '../src/store/cartStore';

export default function CheckoutScreen() {
  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      clearCart();
      router.push(`/order/${order.id}`);
    },
  });

  const handlePlaceOrder = () => {
    orderMutation.mutate({
      customerId: user.id,
      restaurantId: restaurant.id,
      items: cartItems.map(convertToOrderItem),
      // ... other order fields
    });
  };
}
```

---

### 📦 Orders List (`app/(tabs)/orders.tsx`)
**Purpose**: View customer order history with tabs

**Key Features**:
- Tabs: Active, Cancelled, Delivered
- Order cards showing:
  - Order number
  - Restaurant name and image
  - Item count
  - Total price
  - Status badge
  - Date/time
- Navigate to order details on tap

**Implementation Guide**:
```tsx
import { useQuery } from '@tanstack/react-query';
import { getOrdersByCustomer } from '../../src/api/orders';

export default function OrdersScreen() {
  const user = useAuthStore(state => state.user);
  const { data: orders } = useQuery({
    queryKey: ['orders', user?.id],
    queryFn: () => getOrdersByCustomer(user!.id),
  });

  // Filter by tab (active, cancelled, delivered)
  // Render order cards
}
```

---

### 📋 Order Details (`app/order/[id].tsx`)
**Purpose**: View full order details and status

**Key Features**:
- Order status timeline
- Restaurant info
- Itemized list with quantities
- Subtotal, fees, tax, total
- Delivery address
- Estimated delivery time (if active)
- "Reorder" button
- "Cancel Order" button (if active)

**Implementation Guide**:
```tsx
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getOrderById, cancelOrder } from '../../src/api/orders';

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: order } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderById(id as string),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason: string) => cancelOrder(id, reason),
  });

  // Render order details
  // Handle reorder (add items back to cart)
  // Handle cancel
}
```

---

### 👤 Profile Screen (`app/(tabs)/profile.tsx`)
**Purpose**: View and edit user profile

**Key Features**:
- User avatar and name
- Email and phone display
- Edit profile button
- Address management
- Order history link
- Settings
- **Logout button**

**Implementation Guide**:
```tsx
import { useAuthStore } from '../../src/store/authStore';

export default function ProfileScreen() {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/onboarding');
  };

  // Display user info
  // Edit profile form
}
```

---

### 🏪 Owner Dashboard (`app/(tabs)/owner/dashboard.tsx`)
**Purpose**: Restaurant owner overview

**Key Features**:
- Sales summary (today, this week, this month)
- Active orders count with link
- Pending certifications status
- Restaurant info card
- Quick actions:
  - Manage Menu
  - View Orders
  - Upload Certification
  - Edit Restaurant Info

**Implementation Guide**:
```tsx
import { useQuery } from '@tanstack/react-query';
import { getRestaurantsByOwner } from '../../../src/api/restaurants';
import { getOrdersByRestaurant } from '../../../src/api/orders';

export default function OwnerDashboardScreen() {
  const user = useAuthStore(state => state.user);

  const { data: restaurants } = useQuery({
    queryKey: ['ownerRestaurants', user?.id],
    queryFn: () => getRestaurantsByOwner(user!.id),
  });

  // Calculate stats
  // Display quick actions
}
```

---

### 📝 Menu Manager (`app/(tabs)/owner/menu.tsx`)
**Purpose**: Full CRUD for restaurant menu items

**Key Features**:
- List all menu items with edit/delete buttons
- "Add New Item" button
- Form for create/edit:
  - Name, description, price
  - Category selection
  - Image upload (Expo ImagePicker)
  - Available toggle
  - Popular toggle
  - Promo settings
  - Option groups (size, extras, etc.)
- Delete confirmation dialog

**Implementation Guide**:
```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createMenuItem, updateMenuItem, deleteMenuItem } from '../../../src/api/menu';
import * as ImagePicker from 'expo-image-picker';

export default function MenuManagerScreen() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
    },
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Render menu list
  // Handle CRUD operations
}
```

---

### ✅ Certification Upload (Owner Action)
**Purpose**: Upload halal certification documents for approval

**Key Features**:
- File picker for image/PDF
- Document preview
- Issuer name input
- Issue date and expiry date
- Submit for admin review

**Implementation Guide**:
```tsx
import * as ImagePicker from 'expo-image-picker';
import { useMutation } from '@tanstack/react-query';
import { createCertification } from '../../../src/api/certifications';

export default function UploadCertificationScreen() {
  const [document, setDocument] = useState<string | null>(null);

  const uploadMutation = useMutation({
    mutationFn: createCertification,
    onSuccess: () => {
      Alert.alert('Success', 'Certification submitted for review');
    },
  });

  const pickDocument = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    // Handle selection
  };

  // Form to collect certification info
  // Submit to API
}
```

---

### 🔧 Admin Dashboard (`app/(tabs)/admin/dashboard.tsx`)
**Purpose**: System overview for admins

**Key Features**:
- Total restaurants count
- Pending certifications count with link
- Total orders today
- Total users
- Quick actions:
  - Validate Certifications
  - Manage Restaurants
  - View Reports

**Implementation Guide**:
```tsx
import { useQuery } from '@tanstack/react-query';
import { getRestaurants } from '../../../src/api/restaurants';
import { getCertificationsByStatus } from '../../../src/api/certifications';

export default function AdminDashboardScreen() {
  const { data: restaurants } = useQuery({
    queryKey: ['restaurants'],
    queryFn: getRestaurants,
  });

  const { data: pendingCerts } = useQuery({
    queryKey: ['certifications', 'pending'],
    queryFn: () => getCertificationsByStatus('pending'),
  });

  // Display stats
  // Quick navigation
}
```

---

### 🏪 Manage Restaurants (`app/(tabs)/admin/restaurants.tsx`)
**Purpose**: Admin CRUD for all restaurants

**Key Features**:
- List all restaurants
- Search and filter
- View restaurant details
- Edit restaurant (inline or modal)
- Delete restaurant with confirmation
- Approve/reject halal status

**Implementation Guide**:
```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateRestaurant, deleteRestaurant } from '../../../src/api/restaurants';

export default function ManageRestaurantsScreen() {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: deleteRestaurant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
    },
  });

  const handleDelete = (id: string) => {
    Alert.alert('Confirm', 'Delete this restaurant?', [
      { text: 'Cancel' },
      { text: 'Delete', onPress: () => deleteMutation.mutate(id) },
    ]);
  };

  // Render restaurant list
  // Handle CRUD
}
```

---

### ✅ Validate Certifications (`app/(tabs)/admin/certifications.tsx`)
**Purpose**: Review and approve/reject halal certifications

**Key Features**:
- List pending certifications
- View uploaded document (image/PDF preview)
- Restaurant details
- Approve button (updates status + restaurant.halalCertified)
- Reject button with reason input
- Review notes input

**Implementation Guide**:
```tsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewCertification } from '../../../src/api/certifications';
import { updateRestaurant } from '../../../src/api/restaurants';

export default function ValidateCertificationsScreen() {
  const queryClient = useQueryClient();

  const reviewMutation = useMutation({
    mutationFn: async ({ certId, status, notes }) => {
      const cert = await reviewCertification(certId, status, user.id, notes);
      
      // Update restaurant halal status
      if (status === 'approved') {
        await updateRestaurant(cert.restaurantId, { halalCertified: true });
      }
      
      return cert;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certifications'] });
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
    },
  });

  // List certifications
  // Preview documents
  // Approve/reject with notes
}
```

---

## 🔌 Connecting to Real Backend

When you're ready to connect to a **Spring Boot backend**:

### 1. Replace Mock API Calls

**Before** (Mock):
```tsx
// src/api/restaurants.ts
export async function getRestaurants() {
  return loadData(STORAGE_KEYS.RESTAURANTS, INITIAL_RESTAURANTS);
}
```

**After** (Real API):
```tsx
// src/api/restaurants.ts
const API_BASE_URL = 'https://your-backend.com/api';

export async function getRestaurants() {
  const response = await fetch(`${API_BASE_URL}/restaurants`);
  if (!response.ok) throw new Error('Failed to fetch restaurants');
  return response.json();
}
```

### 2. Add Authentication Headers

```tsx
// src/api/client.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

async function getAuthHeaders() {
  const token = await AsyncStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
}

export async function apiRequest(endpoint: string, options = {}) {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }
  
  return response.json();
}
```

### 3. Update Login to Store JWT

```tsx
// src/store/authStore.ts
login: async (email: string, password: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  
  if (data.token) {
    await AsyncStorage.setItem('token', data.token);
    await AsyncStorage.setItem('@halal_eats/current_user', JSON.stringify(data.user));
    set({ user: data.user });
    return true;
  }
  
  return false;
}
```

### 4. Image Upload to Backend

```tsx
// Upload menu item image
const uploadImage = async (uri: string) => {
  const formData = new FormData();
  formData.append('image', {
    uri,
    type: 'image/jpeg',
    name: 'menu-item.jpg',
  } as any);

  const token = await AsyncStorage.getItem('token');
  
  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json();
  return data.imageUrl;
};
```

### 5. Remove AsyncStorage Persistence

Once using a real backend:
- Remove `loadData()` and `saveData()` calls
- Keep AsyncStorage only for `token` and `current_user`
- All other data comes from API

---

## 🎨 Styling Guide

### Colors (`src/utils/constants.ts`)

```tsx
export const COLORS = {
  primary: '#FF6B35',       // Orange (buttons, accents)
  primaryDark: '#E85A2A',   // Darker orange (pressed states)
  secondary: '#4ECDC4',     // Teal (secondary actions)
  success: '#00C851',       // Green (halal badge, success)
  warning: '#FFB700',       // Yellow (warnings, popular badge)
  danger: '#FF4444',        // Red (errors, delete)
  dark: '#2D3436',          // Dark gray (primary text)
  gray: '#636E72',          // Medium gray (secondary text)
  lightGray: '#B2BEC3',     // Light gray (borders)
  veryLightGray: '#DFE6E9', // Very light gray (backgrounds)
  white: '#FFFFFF',         // White (cards, backgrounds)
  background: '#F8F9FA',    // Off-white (screen background)
  cardBackground: '#FFFFFF',// White (card backgrounds)
  border: '#E0E0E0',        // Light gray (borders)
  text: '#2D3436',          // Dark gray (primary text)
  textLight: '#636E72',     // Medium gray (secondary text)
  textMuted: '#95A5A6',     // Light gray (placeholders)
  halal: '#00C851',         // Green (halal badge)
  rating: '#FFB700',        // Yellow (star rating)
};
```

### Typography

- **Titles**: 32px, weight 800
- **Section Headers**: 22px, weight 700
- **Card Titles**: 18px, weight 700
- **Body Text**: 16px, weight 400
- **Secondary Text**: 14px, weight 400
- **Small Text**: 12px, weight 400

### Spacing

- **Padding (Horizontal)**: 20px (screens), 16px (cards)
- **Padding (Vertical)**: 12-16px
- **Gap Between Cards**: 16px
- **Border Radius**: 12px (cards), 20px (chips)

### Components Styling

Follow existing component styles in `src/components/` for consistency.

---

## 🧪 Testing

### Manual Testing Checklist

#### Authentication
- [ ] Can sign up as Customer
- [ ] Can sign up as Owner
- [ ] Can log in with test accounts
- [ ] Can log out
- [ ] Auth state persists after app restart

#### Customer Flow
- [ ] Home screen loads restaurants and popular dishes
- [ ] Can search restaurants
- [ ] Filters work correctly
- [ ] Can view restaurant details
- [ ] Can add items to cart with options
- [ ] Cart updates quantity correctly
- [ ] Can complete checkout
- [ ] Order appears in orders list

#### Owner Flow
- [ ] Can view dashboard
- [ ] Can add new menu item
- [ ] Can edit menu item
- [ ] Can delete menu item
- [ ] Can upload certification

#### Admin Flow
- [ ] Can view pending certifications
- [ ] Can approve certification (updates restaurant halal status)
- [ ] Can reject certification
- [ ] Can edit restaurant details
- [ ] Can delete restaurant

### Automated Testing (Future)

Add Jest and React Native Testing Library:
```bash
npm install --save-dev jest @testing-library/react-native
```

---

## 📚 Resources

### Documentation
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Expo Router Documentation](https://docs.expo.dev/router/introduction/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Zustand Documentation](https://docs.pmnd.rs/zustand/getting-started/introduction)

### Tutorials
- [Expo Router Tutorial](https://docs.expo.dev/tutorial/introduction/)
- [React Query Tutorial](https://tanstack.com/query/latest/docs/react/quick-start)
- [AsyncStorage Guide](https://react-native-async-storage.github.io/async-storage/)

### Tools
- [Expo ImagePicker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
- [Lucide Icons](https://lucide.dev/)

---

## 🆘 Troubleshooting

### Common Issues

**"Cannot find module" errors:**
- Run `npm install`
- Clear cache: `npx expo start -c`

**TypeScript errors on navigation:**
- Ensure all route files exist
- Check that file names match exactly (case-sensitive)

**Login doesn't work:**
- Use exact test credentials
- Check browser console for errors
- Verify AsyncStorage is working

**Cart not updating:**
- Check Zustand store in React DevTools
- Verify cart operations are called correctly

**Filters not working:**
- Check filter state in component
- Verify filter logic in `src/utils/filters.ts`

**Images not loading:**
- Check image URLs are valid
- Ensure internet connection
- Use placeholder images for development

---

## 🚀 Next Steps

1. **Complete TODO screens** (see sections above)
2. **Add image upload** with Expo ImagePicker
3. **Integrate maps** for restaurant locations
4. **Add push notifications** for order updates
5. **Implement real payments** with Stripe
6. **Connect to backend** API
7. **Add unit tests**
8. **Prepare for app stores**

---

## 📧 Support

For questions or issues:
- Check [Expo Documentation](https://docs.expo.dev/)
- Visit [React Native Community](https://reactnative.dev/community/overview)
- Review [Rork FAQ](https://rork.com/faq)

---

**Happy Coding! 🎉**
