'use client';

import { customersData } from '@/data/customers-data';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge, Avatar } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';

export default function CustomersTable() {
  const [pageSize, setPageSize] = useState(10);
  
  function getColumns() {
    return [
      {
        title: <HeaderCell title="Customer" />,
        dataIndex: 'name',
        key: 'name',
        width: 200,
        render: (name: string, record: any) => (
          <div className="flex items-center gap-3">
            <Avatar src={record.avatar} name={name} />
            <div>
              <Title as="h6" className="!text-sm font-medium">
                {name}
              </Title>
              <Text className="text-xs text-gray-500">{record.email}</Text>
            </div>
          </div>
        ),
      },
      {
        title: <HeaderCell title="Phone" />,
        dataIndex: 'phone',
        key: 'phone',
        width: 150,
        render: (phone: string) => <Text>{phone}</Text>,
      },
      {
        title: <HeaderCell title="Total Orders" align="center" />,
        dataIndex: 'totalOrders',
        key: 'totalOrders',
        width: 120,
        render: (orders: number) => <div className="text-center">{orders}</div>,
      },
      {
        title: <HeaderCell title="Total Spent" />,
        dataIndex: 'totalSpent',
        key: 'totalSpent',
        width: 120,
        render: (amount: number) => <Text>${amount.toFixed(2)}</Text>,
      },
      {
        title: <HeaderCell title="Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 100,
        render: (status: string) => (
          <Badge color={status === 'active' ? 'success' : 'danger'} renderAsDot>
            {status}
          </Badge>
        ),
      },
    ];
  }

  // Ensure customersData is an array
  const safeCustomersData = Array.isArray(customersData) ? customersData : [];
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(safeCustomersData, pageSize);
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
        total: safeCustomersData.length,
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
