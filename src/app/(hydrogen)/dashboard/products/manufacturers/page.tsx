import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import Link from 'next/link';
import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';

export const metadata = {
  ...metaObject('Manufacturers'),
};

const pageHeader = {
  title: 'Manufacturers',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.products.allMedicines,
      name: 'Products',
    },
    {
      name: 'Manufacturers',
    },
  ],
};

export default function ManufacturersPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Link href="#" className="w-full @lg:w-auto">
            <Button as="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Add Manufacturer
            </Button>
          </Link>
        </div>
      </PageHeader>

      <div className="flex h-full min-h-[400px] items-center justify-center">
        <p className="text-gray-500">Manufacturers management coming soon...</p>
      </div>
    </>
  );
}
