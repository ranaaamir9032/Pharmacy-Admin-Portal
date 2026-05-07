'use client';

import { paymentsData } from '@/data/payments-data';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Badge, Button } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function PaymentsTable() {
  const [pageSize, setPageSize] = useState(10);
  
  function getColumns() {
    return [
      {
        title: <HeaderCell title="Transaction ID" />,
        dataIndex: 'id',
        key: 'id',
        width: 120,
        render: (id: string) => <Text className="font-medium font-mono">{id}</Text>,
      },
      {
        title: <HeaderCell title="Order ID" />,
        dataIndex: 'orderId',
        key: 'orderId',
        width: 120,
        render: (id: string) => <Text className="font-mono">{id}</Text>,
      },
      {
        title: <HeaderCell title="Customer" />,
        dataIndex: 'customerName',
        key: 'customerName',
        width: 150,
        render: (name: string) => <Text>{name}</Text>,
      },
      {
        title: <HeaderCell title="Amount" />,
        dataIndex: 'amount',
        key: 'amount',
        width: 120,
        render: (amount: number) => <Text className="font-semibold">${amount.toFixed(2)}</Text>,
      },
      {
        title: <HeaderCell title="Payment Method" />,
        dataIndex: 'paymentMethod',
        key: 'paymentMethod',
        width: 150,
        render: (method: string) => <Text>{method}</Text>,
      },
      {
        title: <HeaderCell title="Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 120,
        render: (status: string) => (
          <Badge color={status === 'completed' ? 'success' : 'warning'}>
            {status}
          </Badge>
        ),
      },
      {
        title: <HeaderCell title="Date" />,
        dataIndex: 'date',
        key: 'date',
        width: 120,
        render: (date: string) => <Text>{date}</Text>,
      },
      {
        title: <HeaderCell title="Actions" />,
        dataIndex: 'action',
        key: 'action',
        width: 150,
        render: (_: any, record: any) => (
          <div>
            {record.paymentMethod === 'COD' && record.status === 'pending' && (
              <Button
                size="sm"
                color="success"
                onClick={() => {
                  toast.success(`COD payment marked as paid for ${record.orderId}`);
                }}
              >
                Mark as Paid
              </Button>
            )}
            {record.paymentMethod !== 'COD' && record.status === 'pending' && (
              <Button
                size="sm"
                color="success"
                onClick={() => {
                  toast.success(`Payment verified for ${record.orderId}`);
                }}
              >
                Verify Payment
              </Button>
            )}
          </div>
        ),
      },
    ];
  }

  // Ensure paymentsData is an array
  const safePaymentsData = Array.isArray(paymentsData) ? paymentsData : [];
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(safePaymentsData, pageSize);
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
        total: safePaymentsData.length,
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
