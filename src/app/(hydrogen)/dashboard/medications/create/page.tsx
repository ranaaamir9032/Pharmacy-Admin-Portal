import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import CreateProduct from '@/app/shared/ecommerce/product/create-edit';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Create Medication'),
};

const pageHeader = {
  title: 'Create Medication',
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
      name: 'Create',
    },
  ],
};

export default function CreateMedicationPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <CreateProduct />
    </>
  );
}
