import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import CreateOrder from '@/app/shared/ecommerce/order/create-order';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Edit Prescription'),
};

export default function EditPrescriptionPage({ params }: any) {
  const pageHeader = {
    title: 'Edit Prescription',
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
        href: routes.pharmacy.prescriptionDetails(params.id),
        name: params.id,
      },
      {
        name: 'Edit',
      },
    ],
  };
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <CreateOrder />
    </>
  );
}
