import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import CreateProduct from '@/app/shared/ecommerce/product/create-edit';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Edit Medication'),
};

export default function EditMedicationPage({ params }: any) {
  const pageHeader = {
    title: 'Edit Medication',
    breadcrumb: [
      {
        href: routes.pharmacy.dashboard,
        name: 'Pharmacy',
      },
      {
        href: routes.pharmacy.medications,
        name: 'Medications',
      },
      {
        href: routes.pharmacy.medicationDetails(params.slug),
        name: params.slug,
      },
      {
        name: 'Edit',
      },
    ],
  };
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <CreateProduct />
    </>
  );
}
