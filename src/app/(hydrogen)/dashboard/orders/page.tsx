import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import OrdersTable from '@/app/shared/ecommerce/order/order-list/table';
import { orderData } from '@/data/order-data';
import ExportButton from '@/app/shared/export-button';

export const metadata = {
  ...metaObject('All Orders'),
};

const pageHeader = {
  title: 'All Orders',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Orders',
    },
    {
      name: 'All Orders',
    },
  ],
};

export default function AllOrdersPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={orderData}
            fileName="orders"
            header="ID,Customer,Product,Date,Amount,Status"
          />
        </div>
      </PageHeader>

      <OrdersTable data={orderData} />
    </>
  );
}
