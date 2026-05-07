import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import CreateEditProduct from '@/app/shared/ecommerce/product/create-edit';

export const metadata = {
  ...metaObject('Add Medicine'),
};

const pageHeader = {
  title: 'Add Medicine',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.products.allMedicines,
      name: 'Products',
    },
    {
      name: 'Add Medicine',
    },
  ],
};

export default function AddMedicinePage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <CreateEditProduct />
    </>
  );
}
