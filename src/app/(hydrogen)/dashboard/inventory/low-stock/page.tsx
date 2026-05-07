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
  title: 'Low Stock Alerts',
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
      name: 'Low Stock Alerts',
    },
  ],
};

function LowStockAlertsTable() {
  const [pageSize, setPageSize] = useState(10);
  const LOW_STOCK_THRESHOLD = 20;
  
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
        title: <HeaderCell title="Available Stock" />,
        dataIndex: 'availableStock',
        key: 'availableStock',
        width: 140,
        render: (stock: number) => (
          <Badge color={stock === 0 ? 'danger' : 'warning'}>
            {stock} units
          </Badge>
        ),
      },
      {
        title: <HeaderCell title="Total Stock" />,
        dataIndex: 'quantity',
        key: 'quantity',
        width: 120,
        render: (qty: number) => <Text>{qty}</Text>,
      },
      {
        title: <HeaderCell title="Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: string) => (
          <Badge color={status === 'low_stock' ? 'warning' : 'danger'}>
            Low Stock
          </Badge>
        ),
      },
    ];
  }

  // Filter and ensure data is an array
  const safeInventoryData = Array.isArray(inventoryData) ? inventoryData : [];
  const lowStockItems = safeInventoryData.filter(item => item.availableStock < LOW_STOCK_THRESHOLD);
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(lowStockItems, pageSize);
  const allColumns = getColumns();
  const { visibleColumns, checkedColumns, setCheckedColumns } = useColumn(allColumns);

  // Safety checks
  const safeTableData = Array.isArray(tableData) ? tableData : [];
  const safeColumns = Array.isArray(visibleColumns) ? visibleColumns : allColumns;
  const safeAllColumns = Array.isArray(allColumns) ? allColumns : [];

  return (
    <ControlledTable
      variant="modern"
      data={safeTableData}
      columns={safeColumns}
      paginatorOptions={{
        pageSize,
        setPageSize,
        total: lowStockItems.length,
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
  );
}

export default function LowStockAlertsPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={inventoryData.filter(item => item.availableStock < 20)}
            fileName="low_stock_alerts"
            header="ID,Medicine Name,Batch,Available Stock,Total Stock,Status"
          />
        </div>
      </PageHeader>
      <LowStockAlertsTable />
    </>
  );
}
