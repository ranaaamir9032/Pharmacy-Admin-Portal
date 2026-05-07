import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { customersData } from '@/data/customers-data';
import ExportButton from '@/app/shared/export-button';
import CustomersTable from './customers-table';

export const metadata = {
  ...metaObject('All Customers'),
};

const pageHeader = {
  title: 'All Customers',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Customers',
    },
    {
      name: 'All Customers',
    },
  ],
};

export default function AllCustomersPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={customersData}
            fileName="customers"
            header="ID,Name,Email,Phone,Total Orders,Total Spent,Status"
          />
        </div>
      </PageHeader>
      <CustomersTable />
    </>
  );
}
