import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import CreateOrder from '@/app/shared/ecommerce/order/create-order';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Create Prescription'),
};

const pageHeader = {
  title: 'Create Prescription',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.prescriptions,
      name: 'Prescriptions',
    },
    {
      name: 'Create',
    },
  ],
};

export default function CreatePrescriptionPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <CreateOrder />
    </>
  );
}
