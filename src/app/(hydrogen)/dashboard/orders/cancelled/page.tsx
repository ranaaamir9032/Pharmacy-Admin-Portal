import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import OrdersTable from '@/app/shared/ecommerce/order/order-list/table';
import { orderData } from '@/data/order-data';

export const metadata = {
  ...metaObject('Cancelled Orders'),
};

const pageHeader = {
  title: 'Cancelled Orders',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.orders.all,
      name: 'Orders',
    },
    {
      name: 'Cancelled',
    },
  ],
};

export default function CancelledOrdersPage() {
  const cancelledOrders = orderData.filter((order) => order.status === 'cancelled');
  
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <OrdersTable data={cancelledOrders} />
    </>
  );
}
