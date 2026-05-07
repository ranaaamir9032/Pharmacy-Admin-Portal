import { Button } from 'rizzui';
import { routes } from '@/config/routes';
import PageHeader from '@/app/shared/page-header';
import Link from 'next/link';
import OrderView from '@/app/shared/ecommerce/order/order-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Prescription Details'),
};

export default function PrescriptionDetailsPage({ params }: any) {
  const pageHeader = {
    title: `Prescription #${params.id}`,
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
        name: params.id,
      },
    ],
  };
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <Link
          href={routes.pharmacy.editPrescription(params.id)}
          className="mt-4 w-full @lg:mt-0 @lg:w-auto"
        >
          <Button as="span" className="w-full @lg:w-auto ">
            Edit Prescription
          </Button>
        </Link>
      </PageHeader>
      <OrderView />
    </>
  );
}
