import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import Link from 'next/link';
import { Button } from 'rizzui';
import { PiPlusBold } from 'react-icons/pi';
import ParentCategoryTable from '@/app/shared/ecommerce/parent-category/parent-category-list/table';

export const metadata = {
  ...metaObject('Parent categories'),
};

const pageHeader = {
  title: 'Parent categories',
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
      name: 'Parent categories',
    },
  ],
};

export default function ParentCategoriesPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Link
            href={routes.pharmacy.products.createParentCategory}
            className="w-full @lg:w-auto"
          >
            <Button as="span" className="w-full @lg:w-auto">
              <PiPlusBold className="me-1.5 h-[17px] w-[17px]" />
              Add parent category
            </Button>
          </Link>
        </div>
      </PageHeader>
      <ParentCategoryTable />
    </>
  );
}
