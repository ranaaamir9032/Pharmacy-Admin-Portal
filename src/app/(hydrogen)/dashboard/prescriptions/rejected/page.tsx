'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { prescriptionsData } from '@/data/prescriptions-data';
import ExportButton from '@/app/shared/export-button';
import ControlledTable from '@/app/shared/controlled-table';
import { HeaderCell } from '@/app/shared/table';
import { Text, Title, Badge } from 'rizzui';
import { useTable } from '@hooks/use-table';
import { useColumn } from '@hooks/use-column';
import { useState } from 'react';

const pageHeader = {
  title: 'Rejected Prescriptions',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Prescriptions',
    },
    {
      name: 'Rejected',
    },
  ],
};

function RejectedPrescriptionsTable() {
  const [pageSize, setPageSize] = useState(10);
  
  function getColumns() {
    return [
      {
        title: <HeaderCell title="Prescription ID" />,
        dataIndex: 'id',
        key: 'id',
        width: 120,
        render: (id: string) => <Text className="font-medium">{id}</Text>,
      },
      {
        title: <HeaderCell title="Customer" />,
        dataIndex: 'customerName',
        key: 'customerName',
        width: 200,
        render: (name: string, record: any) => (
          <div>
            <Title as="h6" className="!text-sm font-medium">
              {name}
            </Title>
            <Text className="text-xs text-gray-500">{record.customerEmail}</Text>
          </div>
        ),
      },
      {
        title: <HeaderCell title="Medicines" />,
        dataIndex: 'medicines',
        key: 'medicines',
        width: 250,
        render: (medicines: string[]) => (
          <Text className="text-sm">{medicines.join(', ')}</Text>
        ),
      },
      {
        title: <HeaderCell title="Rejection Reason" />,
        dataIndex: 'rejectionReason',
        key: 'rejectionReason',
        width: 200,
        render: (reason: string) => <Text className="text-sm text-red-600">{reason || 'N/A'}</Text>,
      },
      {
        title: <HeaderCell title="Date" />,
        dataIndex: 'date',
        key: 'date',
        width: 120,
        render: (date: string) => <Text>{date}</Text>,
      },
      {
        title: <HeaderCell title="Status" />,
        dataIndex: 'status',
        key: 'status',
        width: 100,
        render: () => <Badge color="danger">Rejected</Badge>,
      },
    ];
  }

  // Filter and ensure data is an array
  const safePrescriptionsData = Array.isArray(prescriptionsData) ? prescriptionsData : [];
  const rejectedPrescriptions = safePrescriptionsData.filter(p => p.status === 'rejected');
  const { tableData, currentPage, handlePaginate, searchTerm, handleSearch } = useTable(rejectedPrescriptions, pageSize);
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
        total: rejectedPrescriptions.length,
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

export default function RejectedPrescriptionsPage() {
  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <ExportButton
            data={prescriptionsData.filter(p => p.status === 'rejected')}
            fileName="rejected_prescriptions"
            header="ID,Customer,Medicines,Rejection Reason,Date"
          />
        </div>
      </PageHeader>
      <RejectedPrescriptionsTable />
    </>
  );
}
