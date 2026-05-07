export const routes = {
  pharmacy: {
    dashboard: '/dashboard',
    
    // Products Section
    products: {
      allMedicines: '/dashboard/products',
      addMedicine: '/dashboard/products/create',
      editMedicine: (id: string) => `/dashboard/products/${id}/edit`,
      medicineDetails: (id: string) => `/dashboard/products/${id}`,
      categories: '/dashboard/products/categories',
      parentCategories: '/dashboard/products/parent-categories',
      createParentCategory: '/dashboard/products/parent-categories/create',
      editParentCategory: (id: string) =>
        `/dashboard/products/parent-categories/${id}/edit`,
      manufacturers: '/dashboard/products/manufacturers',
    },
    
    // Inventory Section
    inventory: {
      addStock: '/dashboard/inventory/add-stock',
      stockOverview: '/dashboard/inventory',
      expiryTracking: '/dashboard/inventory/expiry-tracking',
      lowStockAlerts: '/dashboard/inventory/low-stock',
    },
    
    // Orders Section
    orders: {
      all: '/dashboard/orders',
      pending: '/dashboard/orders/pending',
      completed: '/dashboard/orders/completed',
      cancelled: '/dashboard/orders/cancelled',
      details: (id: string) => `/dashboard/orders/${id}`,
    },
    
    // Prescriptions Section
    prescriptions: {
      pending: '/dashboard/prescriptions/pending',
      approved: '/dashboard/prescriptions/approved',
      rejected: '/dashboard/prescriptions/rejected',
      details: (id: string) => `/dashboard/prescriptions/${id}`,
    },
    
    // Customers Section
    customers: {
      all: '/dashboard/customers',
      orderHistory: (id: string) => `/dashboard/customers/${id}/orders`,
    },
    
    // Payments Section
    payments: {
      all: '/dashboard/payments',
      cod: '/dashboard/payments/cod',
    },
    
    // Delivery Section
    delivery: {
      updateStatus: '/dashboard/delivery',
      track: '/dashboard/delivery/track',
    },
    
    // Reports Section
    reports: {
      sales: '/dashboard/reports/sales',
      inventory: '/dashboard/reports/inventory',
      expiry: '/dashboard/reports/expiry',
    },
    
    // Settings Section
    settings: {
      storeInfo: '/dashboard/settings/store',
      tax: '/dashboard/settings/tax',
      shipping: '/dashboard/settings/shipping',
    },
    
    // Legacy routes for backward compatibility
    medications: '/dashboard/products',
    createMedication: '/dashboard/products/create',
    medicationDetails: (slug: string) => `/dashboard/products/${slug}`,
    editMedication: (slug: string) => `/dashboard/products/${slug}/edit`,
    categories: '/dashboard/categories',
    createCategory: '/dashboard/categories/create',
    editCategory: (id: string) => `/dashboard/categories/${id}/edit`,
    // prescriptions: '/pharmacy/prescriptions/pending',
    createPrescription: '/dashboard/prescriptions/create',
    prescriptionDetails: (id: string) => `/dashboard/prescriptions/${id}`,
    editPrescription: (id: string) => `/dashboard/prescriptions/${id}/edit`,
    reviews: '/dashboard/reviews',
    // inventory: '/pharmacy/inventory',
    suppliers: '/dashboard/products/manufacturers',
    // customers: '/pharmacy/customers',
    shop: '/dashboard/shop',
    cart: '/dashboard/cart',
    checkout: '/dashboard/checkout',
    trackingId: (id: string) => `/dashboard/tracking/${id}`,
  },
  
  // Keep eCommerce routes for backward compatibility with shared components
  eCommerce: {
    dashboard: '/dashboard',
    products: '/dashboard/products',
    createProduct: '/dashboard/products/create',
    productDetails: (slug: string) => `/dashboard/products/${slug}`,
    ediProduct: (slug: string) => `/dashboard/products/${slug}/edit`,
    categories: '/dashboard/products/categories',
    createCategory: '/dashboard/products/categories/create',
    editCategory: (id: string) => `/dashboard/products/categories/${id}/edit`,
    orders: '/dashboard/orders',
    createOrder: '/dashboard/orders/create',
    orderDetails: (id: string) => `/dashboard/orders/${id}`,
    editOrder: (id: string) => `/dashboard/orders/${id}/edit`,
    reviews: '/dashboard/reviews',
    shop: '/dashboard/shop',
    cart: '/dashboard/cart',
    checkout: '/dashboard/checkout',
    trackingId: (id: string) => `/dashboard/tracking/${id}`,
  },
  
  // Minimal routes for app functionality
  profile: '/profile',
  signIn: '/signin',
  signUp: '/signup',
  notFound: '/not-found',
  accessDenied: '/access-denied',
  comingSoon: '/coming-soon',
  maintenance: '/maintenance',
  blank: '/blank',
  forms: {
    profileSettings: '/profile',
  },
  support: {
    dashboard: '/pharmacy',
    inbox: '/pharmacy',
  },
  auth: {
    signUp1: '/auth/sign-up-1',
    signUp2: '/auth/sign-up-2',
    signUp3: '/auth/sign-up-3',
    signUp4: '/auth/sign-up-4',
    signUp5: '/auth/sign-up-5',
    signIn1: '/auth/sign-in-1',
    signIn2: '/auth/sign-in-2',
    signIn3: '/auth/sign-in-3',
    signIn4: '/auth/sign-in-4',
    signIn5: '/auth/sign-in-5',
    forgotPassword1: '/auth/forgot-password-1',
    forgotPassword2: '/auth/forgot-password-2',
    forgotPassword3: '/auth/forgot-password-3',
    forgotPassword4: '/auth/forgot-password-4',
    forgotPassword5: '/auth/forgot-password-5',
    otp1: '/auth/otp-1',
    otp2: '/auth/otp-2',
    otp3: '/auth/otp-3',
    otp4: '/auth/otp-4',
    otp5: '/auth/otp-5',
  },
};
