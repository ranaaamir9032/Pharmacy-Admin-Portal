import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import AddStockForm from './add-stock-form';

export const metadata = {
  ...metaObject('Add Stock'),
};

const pageHeader = {
  title: 'Add Stock (Batch Entry)',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    // {
    //   href: routes.pharmacy.inventory.stockOverview,
    //   name: 'Inventory',
    // },
    {
      name: 'Add Stock',
    },
  ],
};

export default function AddStockPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <AddStockForm />
    </>
  );
}
