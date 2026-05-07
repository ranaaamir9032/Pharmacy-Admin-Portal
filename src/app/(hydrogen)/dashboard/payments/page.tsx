import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { paymentsData } from '@/data/payments-data';
import ExportButton from '@/app/shared/export-button';
import PaymentsTable from './payments-table';

const pageHeader = {
  title: 'All Transactions',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Payments',
    },
    {
      name: 'All Transactions',
    },
  ],
};

export default function AllTransactionsPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={paymentsData}
            fileName="transactions"
            header="ID,Order ID,Customer,Amount,Payment Method,Status,Date"
          />
        </div>
      </PageHeader>
      <PaymentsTable />
    </>
  );
}
