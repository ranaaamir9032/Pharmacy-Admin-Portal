'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { orderData } from '@/data/order-data';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge, Button, Select } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';
import toast from 'react-hot-toast';

const pageHeader = {
  title: 'Update Order Status',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Delivery',
    },
    {
      name: 'Update Order Status',
    },
  ],
};

const orderStatuses = [
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Packed', value: 'packed' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

function DeliveryTable() {
  const [pageSize, setPageSize] = useState(10);
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(orderData, pageSize);
  const { visibleColumns } = useColumn(getColumns());

  function getColumns() {
    return [
      {
        title: <HeaderCell title="Order ID" />,
        dataIndex: 'id',
        key: 'id',
        width: 120,
        render: (id: string) => <Text className="font-medium font-mono">{id}</Text>,
      },
      {
        title: <HeaderCell title="Customer" />,
        dataIndex: 'name',
        key: 'name',
        width: 200,
        render: (name: string, record: any) => (
          <div>
            <Title as="h6" className="!text-sm font-medium">
              {name}
            </Title>
            <Text className="text-xs text-gray-500">{record.email}</Text>
          </div>
        ),
      },
      {
        title: <HeaderCell title="Items" />,
        dataIndex: 'items',
        key: 'items',
        width: 100,
        render: (items: number) => <Text>{items} items</Text>,
      },
      {
        title: <HeaderCell title="Amount" />,
        dataIndex: 'price',
        key: 'price',
        width: 120,
        render: (price: string) => <Text className="font-semibold">${price}</Text>,
      },
      {
        title: <HeaderCell title="Current Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 150,
        render: (status: string) => {
          const colorMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
            'Delivered': 'success',
            'Pending': 'warning',
            'Cancelled': 'danger',
            'Shipped': 'info',
          };
          return <Badge color={colorMap[status] || 'info'}>{status}</Badge>;
        },
      },
      {
        title: <HeaderCell title="Update Status" />,
        dataIndex: 'action',
        key: 'action',
        width: 200,
        render: (_: any, record: any) => (
          <div className="flex items-center gap-2">
            <Select
              placeholder="Select status"
              options={orderStatuses}
              value={record.status.toLowerCase()}
              onChange={(value: string) => {
                toast.success(`Order ${record.id} status updated to ${value}`);
              }}
              className="w-40"
            />
            <Button
              size="sm"
              color="success"
              onClick={() => {
                toast.success(`Order ${record.id} marked as delivered`);
              }}
            >
              Mark Delivered
            </Button>
          </div>
        ),
      },
    ];
  }

  return (
    <ControlledTable
      variant="modern"
      data={tableData}
      columns={visibleColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total: orderData.length,
        current: currentPage,
        onChange: (page: number) => handlePaginate(page),
      }}
      filterOptions={{
        searchTerm,
        onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => handleSearch(event.target.value),
        hasSearched: !!searchTerm,
      }}
    />
  );
}

export default function UpdateOrderStatusPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={orderData}
            fileName="delivery_orders"
            header="ID,Customer,Items,Amount,Status"
          />
        </div>
      </PageHeader>
      <DeliveryTable />
    </>
  );
}
