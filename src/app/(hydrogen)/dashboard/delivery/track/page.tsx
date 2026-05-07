'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { orderData } from '@/data/order-data';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';

const pageHeader = {
  title: 'Track Deliveries',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.delivery.updateStatus,
      name: 'Delivery',
    },
    {
      name: 'Track Deliveries',
    },
  ],
};

function TrackDeliveriesTable() {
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
        title: <HeaderCell title="Status" />,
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
        title: <HeaderCell title="Tracking Info" />,
        dataIndex: 'tracking',
        key: 'tracking',
        width: 200,
        render: (_: any, record: any) => (
          <div>
            <Text className="text-sm">Tracking ID: {record.id}</Text>
            <Text className="text-xs text-gray-500">Last updated: {new Date(record.updatedAt).toLocaleDateString()}</Text>
          </div>
        ),
      },
      {
        title: <HeaderCell title="Delivery Date" />,
        dataIndex: 'createdAt',
        key: 'createdAt',
        width: 150,
        render: (date: string) => <Text>{new Date(date).toLocaleDateString()}</Text>,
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

export default function TrackDeliveriesPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={orderData}
            fileName="delivery_tracking"
            header="ID,Customer,Status,Tracking Info,Date"
          />
        </div>
      </PageHeader>
      <TrackDeliveriesTable />
    </>
  );
}
