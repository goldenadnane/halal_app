import { User, Restaurant, MenuItem, Order, Certification, Offer } from '../utils/types';

export const INITIAL_USERS: User[] = [
  {
    id: "user-1",
    email: "customer@test.com",
    password: "password123",
    name: "John Smith",
    phone: "+1234567890",
    role: "customer",
    address: "123 Main Street, New York, NY 10001",
    avatar: "https://i.pravatar.cc/150?img=12",
    createdAt: "2024-01-01T10:00:00Z"
  },
  {
    id: "user-2",
    email: "owner@test.com",
    password: "password123",
    name: "Mike Johnson",
    phone: "+1234567891",
    role: "owner",
    restaurantId: "rest-1",
    avatar: "https://i.pravatar.cc/150?img=33",
    createdAt: "2024-01-02T10:00:00Z"
  },
  {
    id: "user-3",
    email: "admin@test.com",
    password: "password123",
    name: "Sarah Admin",
    phone: "+1234567892",
    role: "admin",
    avatar: "https://i.pravatar.cc/150?img=45",
    createdAt: "2024-01-03T10:00:00Z"
  },
  {
    id: "user-4",
    email: "owner2@test.com",
    password: "password123",
    name: "Ahmed Khan",
    phone: "+1234567893",
    role: "owner",
    restaurantId: "rest-2",
    avatar: "https://i.pravatar.cc/150?img=60",
    createdAt: "2024-01-04T10:00:00Z"
  }
];

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    id: "rest-1",
    name: "Burger Palace",
    description: "Premium halal burgers and American classics made fresh daily",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800",
    coverImage: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200",
    cuisineTypes: ["Burgers", "American"],
    rating: 4.7,
    reviewCount: 234,
    deliveryTime: "20-30 min",
    deliveryFee: 2.99,
    minimumOrder: 10,
    halalCertified: true,
    isOpen: true,
    address: "456 Broadway, New York, NY 10013",
    latitude: 40.7205,
    longitude: -74.0031,
    ownerId: "user-2",
    createdAt: "2024-01-10T10:00:00Z"
  },
  {
    id: "rest-2",
    name: "Mediterranean Delight",
    description: "Authentic Mediterranean and Middle Eastern cuisine",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
    coverImage: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=1200",
    cuisineTypes: ["Mediterranean", "Middle Eastern"],
    rating: 4.8,
    reviewCount: 567,
    deliveryTime: "25-35 min",
    deliveryFee: 3.99,
    minimumOrder: 15,
    halalCertified: true,
    isOpen: true,
    address: "789 Park Avenue, New York, NY 10021",
    latitude: 40.7736,
    longitude: -73.9636,
    ownerId: "user-4",
    createdAt: "2024-01-12T10:00:00Z"
  },
  {
    id: "rest-3",
    name: "Healthy Bowls Co",
    description: "Fresh, healthy bowls and smoothies",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
    coverImage: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200",
    cuisineTypes: ["Healthy", "Vegetarian"],
    rating: 4.6,
    reviewCount: 189,
    deliveryTime: "15-25 min",
    deliveryFee: 1.99,
    minimumOrder: 8,
    halalCertified: false,
    isOpen: true,
    address: "321 5th Avenue, New York, NY 10016",
    latitude: 40.7484,
    longitude: -73.9857,
    ownerId: "user-2",
    createdAt: "2024-01-15T10:00:00Z"
  },
  {
    id: "rest-4",
    name: "Tokyo Express",
    description: "Authentic Japanese sushi and ramen",
    image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800",
    coverImage: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=1200",
    cuisineTypes: ["Japanese"],
    rating: 4.5,
    reviewCount: 432,
    deliveryTime: "30-40 min",
    deliveryFee: 4.99,
    minimumOrder: 20,
    halalCertified: false,
    isOpen: true,
    address: "654 Lexington Avenue, New York, NY 10022",
    latitude: 40.7574,
    longitude: -73.9686,
    ownerId: "user-4",
    createdAt: "2024-01-18T10:00:00Z"
  },
  {
    id: "rest-5",
    name: "Pizza Roma",
    description: "Wood-fired authentic Italian pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
    coverImage: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200",
    cuisineTypes: ["Pizza", "Italian"],
    rating: 4.9,
    reviewCount: 678,
    deliveryTime: "20-30 min",
    deliveryFee: 2.49,
    minimumOrder: 12,
    halalCertified: true,
    isOpen: true,
    address: "987 Madison Avenue, New York, NY 10075",
    latitude: 40.7736,
    longitude: -73.9625,
    ownerId: "user-2",
    createdAt: "2024-01-20T10:00:00Z"
  },
  {
    id: "rest-6",
    name: "Taco Fiesta",
    description: "Fresh and authentic Mexican street food",
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800",
    coverImage: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=1200",
    cuisineTypes: ["Mexican"],
    rating: 4.4,
    reviewCount: 312,
    deliveryTime: "25-35 min",
    deliveryFee: 3.49,
    minimumOrder: 10,
    halalCertified: true,
    isOpen: false,
    address: "159 Amsterdam Avenue, New York, NY 10023",
    latitude: 40.7770,
    longitude: -73.9821,
    ownerId: "user-4",
    createdAt: "2024-01-22T10:00:00Z"
  }
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: "menu-1",
    restaurantId: "rest-1",
    name: "Classic Cheeseburger",
    description: "100% halal beef patty with cheddar cheese, lettuce, tomato, and our special sauce",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500",
    price: 12.99,
    categoryId: "cat-1",
    categoryName: "Burgers",
    isPopular: true,
    isAvailable: true,
    hasPromo: true,
    promoLabel: "20% OFF",
    discountedPrice: 10.39,
    tags: ["halal", "popular"],
    optionGroups: [
      {
        id: "og-1",
        name: "Choose Your Size",
        required: true,
        multiSelect: false,
        options: [
          { id: "opt-1", name: "Regular", price: 0 },
          { id: "opt-2", name: "Large", price: 3 }
        ]
      },
      {
        id: "og-2",
        name: "Add Extras",
        required: false,
        multiSelect: true,
        options: [
          { id: "opt-3", name: "Extra Cheese", price: 1.5 },
          { id: "opt-4", name: "Bacon", price: 2 },
          { id: "opt-5", name: "Avocado", price: 2.5 }
        ]
      }
    ],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-2",
    restaurantId: "rest-1",
    name: "Chicken Burger",
    description: "Crispy halal chicken breast with mayo and pickles",
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500",
    price: 11.99,
    categoryId: "cat-1",
    categoryName: "Burgers",
    isPopular: false,
    isAvailable: true,
    tags: ["halal"],
    optionGroups: [
      {
        id: "og-1",
        name: "Choose Your Size",
        required: true,
        multiSelect: false,
        options: [
          { id: "opt-1", name: "Regular", price: 0 },
          { id: "opt-2", name: "Large", price: 3 }
        ]
      }
    ],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-3",
    restaurantId: "rest-1",
    name: "French Fries",
    description: "Crispy golden fries with your choice of dipping sauce",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500",
    price: 4.99,
    categoryId: "cat-2",
    categoryName: "Sides",
    isPopular: true,
    isAvailable: true,
    tags: ["vegetarian"],
    optionGroups: [
      {
        id: "og-3",
        name: "Size",
        required: true,
        multiSelect: false,
        options: [
          { id: "opt-6", name: "Small", price: 0 },
          { id: "opt-7", name: "Medium", price: 2 },
          { id: "opt-8", name: "Large", price: 3 }
        ]
      }
    ],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-4",
    restaurantId: "rest-2",
    name: "Mixed Grill Platter",
    description: "Assorted halal grilled meats with rice and salad",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500",
    price: 24.99,
    categoryId: "cat-3",
    categoryName: "Main Dishes",
    isPopular: true,
    isAvailable: true,
    hasPromo: true,
    promoLabel: "Chef's Special",
    tags: ["halal", "popular"],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-5",
    restaurantId: "rest-2",
    name: "Falafel Wrap",
    description: "Crispy falafel with tahini sauce and fresh vegetables",
    image: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=500",
    price: 9.99,
    categoryId: "cat-3",
    categoryName: "Main Dishes",
    isPopular: false,
    isAvailable: true,
    tags: ["vegetarian", "halal"],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-6",
    restaurantId: "rest-2",
    name: "Hummus Platter",
    description: "Creamy hummus with warm pita bread",
    image: "https://images.unsplash.com/photo-1541519920649-a1a4d7ad3d9d?w=500",
    price: 7.99,
    categoryId: "cat-4",
    categoryName: "Appetizers",
    isPopular: true,
    isAvailable: true,
    tags: ["vegetarian", "vegan", "halal"],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-7",
    restaurantId: "rest-5",
    name: "Margherita Pizza",
    description: "Classic pizza with fresh mozzarella, tomato sauce, and basil",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500",
    price: 15.99,
    categoryId: "cat-5",
    categoryName: "Pizza",
    isPopular: true,
    isAvailable: true,
    hasPromo: false,
    tags: ["vegetarian", "halal"],
    optionGroups: [
      {
        id: "og-4",
        name: "Size",
        required: true,
        multiSelect: false,
        options: [
          { id: "opt-9", name: "Small (10\")", price: 0 },
          { id: "opt-10", name: "Medium (12\")", price: 4 },
          { id: "opt-11", name: "Large (14\")", price: 7 }
        ]
      },
      {
        id: "og-5",
        name: "Extra Toppings",
        required: false,
        multiSelect: true,
        options: [
          { id: "opt-12", name: "Mushrooms", price: 2 },
          { id: "opt-13", name: "Olives", price: 1.5 },
          { id: "opt-14", name: "Extra Cheese", price: 3 }
        ]
      }
    ],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-8",
    restaurantId: "rest-5",
    name: "Pepperoni Pizza",
    description: "Classic pepperoni with mozzarella cheese",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500",
    price: 17.99,
    categoryId: "cat-5",
    categoryName: "Pizza",
    isPopular: true,
    isAvailable: true,
    hasPromo: true,
    promoLabel: "Buy 1 Get 1",
    tags: ["halal", "popular"],
    optionGroups: [
      {
        id: "og-4",
        name: "Size",
        required: true,
        multiSelect: false,
        options: [
          { id: "opt-9", name: "Small (10\")", price: 0 },
          { id: "opt-10", name: "Medium (12\")", price: 4 },
          { id: "opt-11", name: "Large (14\")", price: 7 }
        ]
      }
    ],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-9",
    restaurantId: "rest-3",
    name: "Power Bowl",
    description: "Quinoa, grilled chicken, avocado, and fresh vegetables",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500",
    price: 13.99,
    categoryId: "cat-6",
    categoryName: "Bowls",
    isPopular: true,
    isAvailable: true,
    tags: ["healthy", "gluten-free"],
    createdAt: "2024-02-01T10:00:00Z"
  },
  {
    id: "menu-10",
    restaurantId: "rest-3",
    name: "Green Smoothie",
    description: "Spinach, banana, mango, and coconut milk",
    image: "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=500",
    price: 7.99,
    categoryId: "cat-7",
    categoryName: "Drinks",
    isPopular: false,
    isAvailable: true,
    tags: ["vegan", "healthy"],
    createdAt: "2024-02-01T10:00:00Z"
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "order-1",
    orderNumber: "ORD-1001",
    customerId: "user-1",
    customerName: "John Smith",
    customerPhone: "+1234567890",
    restaurantId: "rest-1",
    restaurantName: "Burger Palace",
    restaurantImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800",
    items: [
      {
        menuItemId: "menu-1",
        menuItemName: "Classic Cheeseburger",
        menuItemImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500",
        quantity: 2,
        price: 10.39,
        selectedOptions: [
          {
            groupId: "og-1",
            groupName: "Choose Your Size",
            options: [{ id: "opt-2", name: "Large", price: 3 }]
          },
          {
            groupId: "og-2",
            groupName: "Add Extras",
            options: [{ id: "opt-3", name: "Extra Cheese", price: 1.5 }]
          }
        ],
        itemTotal: 29.78
      },
      {
        menuItemId: "menu-3",
        menuItemName: "French Fries",
        menuItemImage: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500",
        quantity: 1,
        price: 4.99,
        selectedOptions: [
          {
            groupId: "og-3",
            groupName: "Size",
            options: [{ id: "opt-7", name: "Medium", price: 2 }]
          }
        ],
        itemTotal: 6.99
      }
    ],
    subtotal: 36.77,
    deliveryFee: 2.99,
    tax: 2.94,
    discount: 0,
    total: 42.70,
    status: "delivered",
    paymentMethod: "card",
    deliveryAddress: "123 Main Street, New York, NY 10001",
    deliveryType: "delivery",
    deliveryInstructions: "Leave at door",
    estimatedDeliveryTime: "30 mins",
    placedAt: "2025-10-25T18:30:00Z",
    confirmedAt: "2025-10-25T18:32:00Z",
    deliveredAt: "2025-10-25T19:05:00Z"
  },
  {
    id: "order-2",
    orderNumber: "ORD-1002",
    customerId: "user-1",
    customerName: "John Smith",
    customerPhone: "+1234567890",
    restaurantId: "rest-2",
    restaurantName: "Mediterranean Delight",
    restaurantImage: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
    items: [
      {
        menuItemId: "menu-4",
        menuItemName: "Mixed Grill Platter",
        menuItemImage: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500",
        quantity: 1,
        price: 24.99,
        selectedOptions: [],
        itemTotal: 24.99
      }
    ],
    subtotal: 24.99,
    deliveryFee: 3.99,
    tax: 2.00,
    discount: 0,
    total: 30.98,
    status: "delivering",
    paymentMethod: "card",
    deliveryAddress: "123 Main Street, New York, NY 10001",
    deliveryType: "delivery",
    estimatedDeliveryTime: "15 mins",
    placedAt: "2025-10-27T12:15:00Z",
    confirmedAt: "2025-10-27T12:17:00Z"
  },
  {
    id: "order-3",
    orderNumber: "ORD-1003",
    customerId: "user-1",
    customerName: "John Smith",
    customerPhone: "+1234567890",
    restaurantId: "rest-5",
    restaurantName: "Pizza Roma",
    restaurantImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
    items: [
      {
        menuItemId: "menu-8",
        menuItemName: "Pepperoni Pizza",
        menuItemImage: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500",
        quantity: 1,
        price: 17.99,
        selectedOptions: [
          {
            groupId: "og-4",
            groupName: "Size",
            options: [{ id: "opt-10", name: "Medium (12\")", price: 4 }]
          }
        ],
        itemTotal: 21.99
      }
    ],
    subtotal: 21.99,
    deliveryFee: 2.49,
    tax: 1.76,
    discount: 0,
    total: 26.24,
    status: "cancelled",
    paymentMethod: "cash",
    deliveryAddress: "123 Main Street, New York, NY 10001",
    deliveryType: "delivery",
    placedAt: "2025-10-26T20:00:00Z",
    confirmedAt: "2025-10-26T20:02:00Z",
    cancelledAt: "2025-10-26T20:10:00Z",
    cancelReason: "Customer requested cancellation"
  }
];

export const INITIAL_CERTIFICATIONS: Certification[] = [
  {
    id: "cert-1",
    restaurantId: "rest-1",
    restaurantName: "Burger Palace",
    documentType: "Halal Certification",
    documentUrl: "https://images.unsplash.com/photo-1586864387634-29a3f54d4b8e?w=600",
    issuedBy: "Islamic Food and Nutrition Council of America (IFANCA)",
    issuedDate: "2024-01-01",
    expiryDate: "2025-12-31",
    status: "approved",
    uploadedAt: "2024-01-10T10:00:00Z",
    reviewedAt: "2024-01-11T14:30:00Z",
    reviewedBy: "user-3",
    reviewNotes: "All documentation verified and valid"
  },
  {
    id: "cert-2",
    restaurantId: "rest-2",
    restaurantName: "Mediterranean Delight",
    documentType: "Halal Certification",
    documentUrl: "https://images.unsplash.com/photo-1586864387634-29a3f54d4b8e?w=600",
    issuedBy: "Halal Certification Europe",
    issuedDate: "2024-02-01",
    expiryDate: "2025-12-31",
    status: "approved",
    uploadedAt: "2024-02-05T10:00:00Z",
    reviewedAt: "2024-02-06T11:00:00Z",
    reviewedBy: "user-3",
    reviewNotes: "Approved"
  },
  {
    id: "cert-3",
    restaurantId: "rest-5",
    restaurantName: "Pizza Roma",
    documentType: "Halal Certification",
    documentUrl: "https://images.unsplash.com/photo-1586864387634-29a3f54d4b8e?w=600",
    issuedBy: "Halal Food Authority",
    issuedDate: "2024-01-15",
    expiryDate: "2025-12-31",
    status: "approved",
    uploadedAt: "2024-01-20T10:00:00Z",
    reviewedAt: "2024-01-21T09:00:00Z",
    reviewedBy: "user-3",
    reviewNotes: "All requirements met"
  },
  {
    id: "cert-4",
    restaurantId: "rest-6",
    restaurantName: "Taco Fiesta",
    documentType: "Halal Certification",
    documentUrl: "https://images.unsplash.com/photo-1586864387634-29a3f54d4b8e?w=600",
    issuedBy: "American Halal Foundation",
    issuedDate: "2024-03-01",
    expiryDate: "2025-12-31",
    status: "pending",
    uploadedAt: "2024-03-05T10:00:00Z"
  },
  {
    id: "cert-5",
    restaurantId: "rest-4",
    restaurantName: "Tokyo Express",
    documentType: "Food Safety Certificate",
    documentUrl: "https://images.unsplash.com/photo-1586864387634-29a3f54d4b8e?w=600",
    issuedBy: "NYC Health Department",
    issuedDate: "2024-01-01",
    expiryDate: "2025-12-31",
    status: "approved",
    uploadedAt: "2024-01-18T10:00:00Z",
    reviewedAt: "2024-01-19T10:00:00Z",
    reviewedBy: "user-3",
    reviewNotes: "Food safety standards met"
  }
];

export const INITIAL_OFFERS: Offer[] = [
  {
    id: "offer-1",
    restaurantId: "rest-1",
    title: "20% Off All Burgers",
    description: "Get 20% off on all burger items",
    discountType: "percentage",
    discountValue: 20,
    minOrderAmount: 10,
    code: "BURGER20",
    startDate: "2025-10-01T00:00:00Z",
    endDate: "2025-11-30T23:59:59Z",
    isActive: true,
    createdAt: "2025-09-25T10:00:00Z"
  },
  {
    id: "offer-2",
    restaurantId: "rest-5",
    title: "Buy 1 Get 1 Free Pizza",
    description: "Order any large pizza and get another one free",
    discountType: "percentage",
    discountValue: 50,
    minOrderAmount: 20,
    code: "PIZZA2FOR1",
    startDate: "2025-10-15T00:00:00Z",
    endDate: "2025-11-15T23:59:59Z",
    isActive: true,
    createdAt: "2025-10-10T10:00:00Z"
  },
  {
    id: "offer-3",
    restaurantId: "rest-2",
    title: "$5 Off Your Order",
    description: "Get $5 off on orders over $25",
    discountType: "fixed",
    discountValue: 5,
    minOrderAmount: 25,
    code: "SAVE5",
    startDate: "2025-10-01T00:00:00Z",
    endDate: "2025-12-31T23:59:59Z",
    isActive: true,
    createdAt: "2025-09-28T10:00:00Z"
  },
  {
    id: "offer-4",
    restaurantId: "rest-3",
    title: "Free Smoothie",
    description: "Free smoothie with any bowl purchase",
    discountType: "fixed",
    discountValue: 7.99,
    minOrderAmount: 15,
    code: "FREESMOOTHIE",
    startDate: "2025-10-20T00:00:00Z",
    endDate: "2025-11-20T23:59:59Z",
    isActive: true,
    createdAt: "2025-10-15T10:00:00Z"
  }
];
