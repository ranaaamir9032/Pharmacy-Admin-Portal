import { routes } from '@/config/routes';
import { DUMMY_ID } from '@/config/constants';
import { PiShoppingCartDuotone } from 'react-icons/pi';

export const menuItems = [
  {
    name: 'Pharmacy',
    href: routes.pharmacy.dashboard,
    icon: PiShoppingCartDuotone,
    shortcut: {
      modifiers: 'alt',
      key: '1',
    },
  },
  {
    name: 'Pharmacy',
    href: '#',
    icon: PiShoppingCartDuotone,
    dropdownItems: [
      {
        name: 'Dashboard',
        href: routes.pharmacy.dashboard,
      },
      {
        name: 'Medications',
        href: routes.pharmacy.medications,
      },
      {
        name: 'Medication Details',
        href: routes.pharmacy.medicationDetails(DUMMY_ID),
      },
      {
        name: 'Create Medication',
        href: routes.pharmacy.createMedication,
      },
      {
        name: 'Edit Medication',
        href: routes.pharmacy.editMedication(DUMMY_ID),
      },
      {
        name: 'Categories',
        href: routes.pharmacy.categories,
      },
      {
        name: 'Create Category',
        href: routes.pharmacy.createCategory,
      },
      {
        name: 'Edit Category',
        href: routes.pharmacy.editCategory(DUMMY_ID),
      },
      {
        name: 'Prescriptions',
        href: routes.pharmacy.prescriptions,
      },
      {
        name: 'Prescription Details',
        href: routes.pharmacy.prescriptionDetails(DUMMY_ID),
      },
      {
        name: 'Create Prescription',
        href: routes.pharmacy.createPrescription,
      },
      {
        name: 'Edit Prescription',
        href: routes.pharmacy.editPrescription(DUMMY_ID),
      },
      {
        name: 'Reviews',
        href: routes.pharmacy.reviews,
      },
      {
        name: 'Inventory',
        href: routes.pharmacy.inventory,
      },
      {
        name: 'Suppliers',
        href: routes.pharmacy.suppliers,
      },
      {
        name: 'Customers',
        href: routes.pharmacy.customers,
      },
      {
        name: 'Shop',
        href: routes.pharmacy.shop,
      },
      {
        name: 'Cart',
        href: routes.pharmacy.cart,
      },
      {
        name: 'Checkout & Payment',
        href: routes.pharmacy.checkout,
      },
    ],
  },
];
