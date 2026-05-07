import { routes } from '@/config/routes';
import { DUMMY_ID } from '@/config/constants';
import { PiShoppingCartDuotone } from 'react-icons/pi';
import { IconType } from 'react-icons/lib';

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

export const carbonMenuItems: MenuItemsType[] = [
  {
    id: '1',
    name: 'Dashboard',
    title: 'Overview',
    icon: PiShoppingCartDuotone,
    menuItems: [
      {
        name: 'Pharmacy',
        href: routes.pharmacy.dashboard,
        icon: PiShoppingCartDuotone,
      },
    ],
  },
  {
    id: '2',
    name: 'Pharmacy',
    title: 'Pharmacy Management',
    icon: PiShoppingCartDuotone,
    menuItems: [
      {
        name: 'Dashboard',
        href: routes.pharmacy.dashboard,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Medications',
        href: routes.pharmacy.medications,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Medication Details',
        href: routes.pharmacy.medicationDetails(DUMMY_ID),
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Create Medication',
        href: routes.pharmacy.createMedication,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Edit Medication',
        href: routes.pharmacy.editMedication(DUMMY_ID),
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Categories',
        href: routes.pharmacy.categories,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Create Category',
        href: routes.pharmacy.createCategory,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Edit Category',
        href: routes.pharmacy.editCategory(DUMMY_ID),
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Prescriptions',
        href: routes.pharmacy.prescriptions,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Prescription Details',
        href: routes.pharmacy.prescriptionDetails(DUMMY_ID),
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Create Prescription',
        href: routes.pharmacy.createPrescription,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Edit Prescription',
        href: routes.pharmacy.editPrescription(DUMMY_ID),
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Reviews',
        href: routes.pharmacy.reviews,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Inventory',
        href: routes.pharmacy.inventory,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Suppliers',
        href: routes.pharmacy.suppliers,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Customers',
        href: routes.pharmacy.customers,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Shop',
        href: routes.pharmacy.shop,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Cart',
        href: routes.pharmacy.cart,
        icon: PiShoppingCartDuotone,
      },
      {
        name: 'Checkout & Payment',
        href: routes.pharmacy.checkout,
        icon: PiShoppingCartDuotone,
      },
    ],
  },
];
