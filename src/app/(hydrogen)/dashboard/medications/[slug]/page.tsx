import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import ProductDetails from '@/app/shared/ecommerce/product/product-details';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Medication Details'),
};

export default function MedicationDetailsPage({ params }: any) {
  const pageHeader = {
    title: 'Medication Details',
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
        name: params.slug,
      },
    ],
  };
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <ProductDetails />
    </>
  );
}
