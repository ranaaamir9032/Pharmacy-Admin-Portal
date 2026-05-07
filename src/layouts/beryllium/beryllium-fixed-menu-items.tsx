import { routes } from '@/config/routes';
import { DUMMY_ID } from '@/config/constants';
import { IconType } from 'react-icons/lib';
import { PiShoppingCart, PiHouse } from 'react-icons/pi';
import { atom } from 'jotai';

export interface SubMenuItemType {
  name: string;
  description?: string;
  href: string;
  badge?: string;
}

export interface ItemType {
  name: string;
  icon: IconType;
  href?: string;
  description?: string;
  badge?: string;
  subMenuItems?: SubMenuItemType[];
}

export interface MenuItemsType {
  id: string;
  name: string;
  title: string;
  icon: IconType;
  menuItems: ItemType[];
}

export const berylliumMenuItems: MenuItemsType[] = [
  {
    id: '1',
    name: 'Home',
    title: 'Overview',
    icon: PiHouse,
    menuItems: [
      {
        name: 'Pharmacy',
        href: routes.pharmacy.dashboard,
        icon: PiShoppingCart,
      },
    ],
  },
  {
    id: '2',
    name: 'Pharmacy',
    title: 'Pharmacy Management',
    icon: PiShoppingCart,
    menuItems: [
      {
        name: 'Dashboard',
        href: routes.pharmacy.dashboard,
        icon: PiShoppingCart,
      },
      {
        name: 'Medications',
        href: routes.pharmacy.medications,
        icon: PiShoppingCart,
      },
      {
        name: 'Medication Details',
        href: routes.pharmacy.medicationDetails(DUMMY_ID),
        icon: PiShoppingCart,
      },
      {
        name: 'Create Medication',
        href: routes.pharmacy.createMedication,
        icon: PiShoppingCart,
      },
      {
        name: 'Edit Medication',
        href: routes.pharmacy.editMedication(DUMMY_ID),
        icon: PiShoppingCart,
      },
      {
        name: 'Categories',
        href: routes.pharmacy.categories,
        icon: PiShoppingCart,
      },
      {
        name: 'Create Category',
        href: routes.pharmacy.createCategory,
        icon: PiShoppingCart,
      },
      {
        name: 'Edit Category',
        href: routes.pharmacy.editCategory(DUMMY_ID),
        icon: PiShoppingCart,
      },
      {
        name: 'Prescriptions',
        href: routes.pharmacy.prescriptions,
        icon: PiShoppingCart,
      },
      {
        name: 'Prescription Details',
        href: routes.pharmacy.prescriptionDetails(DUMMY_ID),
        icon: PiShoppingCart,
      },
      {
        name: 'Create Prescription',
        href: routes.pharmacy.createPrescription,
        icon: PiShoppingCart,
      },
      {
        name: 'Edit Prescription',
        href: routes.pharmacy.editPrescription(DUMMY_ID),
        icon: PiShoppingCart,
      },
      {
        name: 'Reviews',
        href: routes.pharmacy.reviews,
        icon: PiShoppingCart,
      },
      {
        name: 'Inventory',
        href: routes.pharmacy.inventory,
        icon: PiShoppingCart,
      },
      {
        name: 'Suppliers',
        href: routes.pharmacy.suppliers,
        icon: PiShoppingCart,
      },
      {
        name: 'Customers',
        href: routes.pharmacy.customers,
        icon: PiShoppingCart,
      },
      {
        name: 'Shop',
        href: routes.pharmacy.shop,
        icon: PiShoppingCart,
      },
      {
        name: 'Cart',
        href: routes.pharmacy.cart,
        icon: PiShoppingCart,
      },
      {
        name: 'Checkout & Payment',
        href: routes.pharmacy.checkout,
        icon: PiShoppingCart,
      },
    ],
  },
];

export const berylliumMenuItemAtom = atom(berylliumMenuItems[0]);
