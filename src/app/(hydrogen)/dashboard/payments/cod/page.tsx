import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { paymentsData } from '@/data/payments-data';
import ExportButton from '@/app/shared/export-button';
import CODOrdersTable from './cod-orders-table';

export const metadata = {
  ...metaObject('COD Orders'),
};

const pageHeader = {
  title: 'COD Orders',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.payments.all,
      name: 'Payments',
    },
    {
      name: 'COD Orders',
    },
  ],
};

export default function CODOrdersPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={paymentsData.filter(p => p.paymentMethod === 'COD')}
            fileName="cod_orders"
            header="ID,Order ID,Customer,Amount,Status,Date"
          />
        </div>
      </PageHeader>
      <CODOrdersTable />
    </>
  );
}
