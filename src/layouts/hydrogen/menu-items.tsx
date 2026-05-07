import { routes } from '@/config/routes';
import {
  PiShoppingCartDuotone,
  PiPackageDuotone,
  PiChartBarDuotone,
  PiCurrencyDollarDuotone,
  PiUserDuotone,
  PiCreditCardDuotone,
  PiTruckDuotone,
  PiFileTextDuotone,
  PiGearDuotone,
  PiPillDuotone,
  PiWarehouseDuotone,
  PiClipboardTextDuotone,
  PiTagDuotone,
} from 'react-icons/pi';

export const menuItems = [
  {
    name: 'Dashboard',
    href: routes.pharmacy.dashboard,
    icon: <PiChartBarDuotone />,
  },
  {
    name: 'Products',
    href: '#',
    icon: <PiPillDuotone />,
    dropdownItems: [
      {
        name: 'All Products',
        href: routes.pharmacy.products.allMedicines,
      },
      {
        name: 'Add Product',
        href: routes.pharmacy.products.addMedicine,
      },
      {
        name: 'Manufacturers',
        href: routes.pharmacy.products.manufacturers,
      },
    ],
  },
  {
    name: 'Categories',
    href: '#',
    icon: <PiTagDuotone />,
    dropdownItems: [
      {
        name: 'All Categories',
        href: routes.pharmacy.products.categories,
      },
      {
        name: 'Add Category',
        href: routes.pharmacy.products.categories + '/create',
      },
      {
        name: 'Parent Categories',
        href: routes.pharmacy.products.parentCategories,
      },
      {
        name: 'Add Parent Category',
        href: routes.pharmacy.products.createParentCategory,
      },
    ],
  },
  {
    name: 'Inventory',
    href: '#',
    icon: <PiWarehouseDuotone />,
    dropdownItems: [
      {
        name: 'Add Stock (Batch Entry)',
        href: routes.pharmacy.inventory.addStock,
      },
      {
        name: 'Stock Overview',
        href: routes.pharmacy.inventory.stockOverview,
      },
      {
        name: 'Expiry Tracking',
        href: routes.pharmacy.inventory.expiryTracking,
      },
      {
        name: 'Low Stock Alerts',
        href: routes.pharmacy.inventory.lowStockAlerts,
      },
    ],
  },
  {
    name: 'Orders',
    href: '#',
    icon: <PiShoppingCartDuotone />,
    dropdownItems: [
      {
        name: 'All Orders',
        href: routes.pharmacy.orders.all,
      },
      {
        name: 'Pending Orders',
        href: routes.pharmacy.orders.pending,
      },
      {
        name: 'Completed Orders',
        href: routes.pharmacy.orders.completed,
      },
      {
        name: 'Cancelled Orders',
        href: routes.pharmacy.orders.cancelled,
      },
    ],
  },
  {
    name: 'Prescriptions',
    href: '#',
    icon: <PiClipboardTextDuotone />,
    dropdownItems: [
      {
        name: 'Pending Approval',
        href: routes.pharmacy.prescriptions.pending,
      },
      {
        name: 'Approved',
        href: routes.pharmacy.prescriptions.approved,
      },
      {
        name: 'Rejected',
        href: routes.pharmacy.prescriptions.rejected,
      },
    ],
  },
  {
    name: 'Customers',
    href: '#',
    icon: <PiUserDuotone />,
    dropdownItems: [
      {
        name: 'All Customers',
        href: routes.pharmacy.customers.all,
      },
    ],
  },
  {
    name: 'Payments',
    href: '#',
    icon: <PiCreditCardDuotone />,
    dropdownItems: [
      {
        name: 'All Transactions',
        href: routes.pharmacy.payments.all,
      },
      {
        name: 'COD Orders',
        href: routes.pharmacy.payments.cod,
      },
    ],
  },
  {
    name: 'Delivery',
    href: '#',
    icon: <PiTruckDuotone />,
    dropdownItems: [
      {
        name: 'Update Order Status',
        href: routes.pharmacy.delivery.updateStatus,
      },
      {
        name: 'Track Deliveries',
        href: routes.pharmacy.delivery.track,
      },
    ],
  },
  {
    name: 'Reports',
    href: '#',
    icon: <PiFileTextDuotone />,
    dropdownItems: [
      {
        name: 'Sales Report',
        href: routes.pharmacy.reports.sales,
      },
      {
        name: 'Inventory Report',
        href: routes.pharmacy.reports.inventory,
      },
      {
        name: 'Expiry Report',
        href: routes.pharmacy.reports.expiry,
      },
    ],
  },
  {
    name: 'Settings',
    href: '#',
    icon: <PiGearDuotone />,
    dropdownItems: [
      {
        name: 'Store Information',
        href: routes.pharmacy.settings.storeInfo,
      },
      {
        name: 'Tax Settings',
        href: routes.pharmacy.settings.tax,
      },
      {
        name: 'Shipping Charges',
        href: routes.pharmacy.settings.shipping,
      },
    ],
  },
];
