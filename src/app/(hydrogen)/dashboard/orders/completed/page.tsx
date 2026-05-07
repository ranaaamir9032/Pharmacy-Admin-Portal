import { metaObject } from '@/config/site.config';
import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import OrdersTable from '@/app/shared/ecommerce/order/order-list/table';
import { orderData } from '@/data/order-data';

export const metadata = {
  ...metaObject('Completed Orders'),
};

const pageHeader = {
  title: 'Completed Orders',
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
      name: 'Completed',
    },
  ],
};

export default function CompletedOrdersPage() {
  const completedOrders = orderData.filter((order) => order.status === 'delivered');
  
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <OrdersTable data={completedOrders} />
    </>
  );
}
