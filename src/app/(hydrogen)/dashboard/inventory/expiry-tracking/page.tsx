'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { inventoryData } from '@/data/inventory-data';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';

const pageHeader = {
  title: 'Expiry Tracking',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      href: routes.pharmacy.inventory.stockOverview,
      name: 'Inventory',
    },
    {
      name: 'Expiry Tracking',
    },
  ],
};

function ExpiryTrackingTable() {
  const [pageSize, setPageSize] = useState(10);
  const [filter, setFilter] = useState<'all' | 'expired' | '7days' | '30days' | '60days'>('all');
  
  function getColumns() {
    return [
      {
        title: <HeaderCell title="Medicine Name" />,
        dataIndex: 'medicineName',
        key: 'medicineName',
        width: 200,
        render: (name: string) => (
          <Title as="h6" className="!text-sm font-medium">
            {name}
          </Title>
        ),
      },
      {
        title: <HeaderCell title="Batch Number" />,
        dataIndex: 'batchNumber',
        key: 'batchNumber',
        width: 150,
        render: (batch: string) => <Text className="font-mono text-xs">{batch}</Text>,
      },
      {
        title: <HeaderCell title="Expiry Date" />,
        dataIndex: 'expiryDate',
        key: 'expiryDate',
        width: 120,
        render: (date: string) => <Text>{date}</Text>,
      },
      {
        title: <HeaderCell title="Days to Expiry" />,
        dataIndex: 'daysToExpiry',
        key: 'daysToExpiry',
        width: 140,
        render: (days: number) => (
          <div>
            {days < 0 ? (
              <Badge color="danger">Expired ({Math.abs(days)} days ago)</Badge>
            ) : days <= 7 ? (
              <Badge color="danger">Expiring in {days} days</Badge>
            ) : days <= 30 ? (
              <Badge color="warning">Expiring in {days} days</Badge>
            ) : (
              <Text>{days} days</Text>
            )}
          </div>
        ),
      },
      {
        title: <HeaderCell title="Available Stock" />,
        dataIndex: 'availableStock',
        key: 'availableStock',
        width: 120,
        render: (stock: number) => <Text>{stock}</Text>,
      },
      {
        title: <HeaderCell title="Action" />,
        dataIndex: 'action',
        key: 'action',
        width: 150,
        render: (_: any, record: any) => (
          <div className="flex gap-2">
            {record.daysToExpiry < 0 && (
              <Badge color="danger" className="cursor-pointer">
                Mark as Expired
              </Badge>
            )}
          </div>
        ),
      },
    ];
  }

  // Filter and ensure data is an array
  const safeInventoryData = Array.isArray(inventoryData) ? inventoryData : [];
  const filteredData = safeInventoryData.filter(item => {
    if (filter === 'expired') return item.daysToExpiry < 0;
    if (filter === '7days') return item.daysToExpiry >= 0 && item.daysToExpiry <= 7;
    if (filter === '30days') return item.daysToExpiry >= 0 && item.daysToExpiry <= 30;
    if (filter === '60days') return item.daysToExpiry >= 0 && item.daysToExpiry <= 60;
    return true;
  });

  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(filteredData, pageSize);
  const allColumns = getColumns();
  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(allColumns);

  // Safety checks
  const safeTableData = Array.isArray(tableData) ? tableData : [];
  const safeColumns = Array.isArray(visibleColumns) ? visibleColumns : allColumns;
  const safeAllColumns = Array.isArray(allColumns) ? allColumns : [];

  return (
    <>
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`rounded-md px-4 py-2 text-sm ${filter === 'all' ? 'bg-primary text-white' : 'bg-gray-100'}`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('expired')}
          className={`rounded-md px-4 py-2 text-sm ${filter === 'expired' ? 'bg-primary text-white' : 'bg-gray-100'}`}
        >
          Expired
        </button>
        <button
          onClick={() => setFilter('7days')}
          className={`rounded-md px-4 py-2 text-sm ${filter === '7days' ? 'bg-primary text-white' : 'bg-gray-100'}`}
        >
          Expiring in 7 days
        </button>
        <button
          onClick={() => setFilter('30days')}
          className={`rounded-md px-4 py-2 text-sm ${filter === '30days' ? 'bg-primary text-white' : 'bg-gray-100'}`}
        >
          Expiring in 30 days
        </button>
        <button
          onClick={() => setFilter('60days')}
          className={`rounded-md px-4 py-2 text-sm ${filter === '60days' ? 'bg-primary text-white' : 'bg-gray-100'}`}
        >
          Expiring in 60 days
        </button>
      </div>
      <ControlledTable
        variant="modern"
        data={safeTableData}
        columns={safeColumns}
        paginatorOptions={{
          pageSize,
          setPageSize,
          total: filteredData.length,
          current: currentPage,
          onChange: (page: number) => handlePaginate(page),
        }}
        filterOptions={{
          searchTerm,
          onSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => handleSearch(event.target.value),
          onSearchClear: () => handleSearch(''),
          hasSearched: !!searchTerm,
          columns: safeAllColumns,
          checkedColumns: checkedColumns || [],
          setCheckedColumns: setCheckedColumns || (() => {}),
        }}
      />
    </>
  );
}

export default function ExpiryTrackingPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={inventoryData}
            fileName="expiry_tracking"
            header="ID,Medicine Name,Batch,Expiry Date,Days to Expiry,Stock"
          />
        </div>
      </PageHeader>
      <ExpiryTrackingTable />
    </>
  );
}
