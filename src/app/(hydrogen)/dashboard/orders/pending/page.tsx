import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import OrdersTable from '@/app/shared/ecommerce/order/order-list/table';
import { orderData } from '@/data/order-data';

export const metadata = {
  ...metaObject('Pending Orders'),
};

const pageHeader = {
  title: 'Pending Orders',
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
      name: 'Pending',
    },
  ],
};

export default function PendingOrdersPage() {
  // Filter pending orders
  const pendingOrders = orderData.filter((order) => order.status === 'pending');
  
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <OrdersTable data={pendingOrders} />
    </>
  );
}
