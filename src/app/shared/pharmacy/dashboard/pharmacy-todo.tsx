'use client';

import WidgetCard from '@components/cards/widget-card';
import { AdvancedCheckbox } from 'rizzui';
import cn from '@utils/class-names';
import { PiCheckBold } from 'react-icons/pi';
import SimpleBar from 'simplebar-react';

const todoData = [
  {
    id: 1,
    title: 'Update sidebar menu structure with new menu items',
    completed: true,
  },
  {
    id: 2,
    title: 'Create/update Dashboard page with required metrics (Orders, Revenue, Pending Orders, Pending Prescriptions, Low Stock, Expiring Soon)',
    completed: true,
  },
  {
    id: 3,
    title: 'Create Products section pages (All Medicines, Add Medicine, Categories, Manufacturers)',
    completed: true,
  },
  {
    id: 4,
    title: 'Create Inventory section pages (Add Stock, Stock Overview, Expiry Tracking, Low Stock Alerts)',
    completed: true,
  },
  {
    id: 5,
    title: 'Create Orders section pages (All Orders, Pending, Completed, Cancelled)',
    completed: true,
  },
  {
    id: 6,
    title: 'Create Prescriptions section pages (Pending Approval, Approved, Rejected)',
    completed: true,
  },
  {
    id: 7,
    title: 'Create Customers section pages (All Customers, Order History)',
    completed: true,
  },
  {
    id: 8,
    title: 'Create Payments section pages (All Transactions, COD Orders)',
    completed: true,
  },
  {
    id: 9,
    title: 'Create Delivery section pages (Update Order Status, Track Deliveries)',
    completed: true,
  },
  {
    id: 10,
    title: 'Create Reports section pages (Sales Report, Inventory Report, Expiry Report)',
    completed: true,
  },
  {
    id: 11,
    title: 'Create Settings section pages (Store Information, Tax Settings, Shipping Charges)',
    completed: true,
  },
  {
    id: 12,
    title: 'Implement functional components for all placeholder pages',
    completed: true,
  },
];

export default function PharmacyTodo({ className }: { className?: string }) {
  const completedCount = todoData.filter(item => item.completed).length;
  const totalCount = todoData.length;

  return (
    <WidgetCard
      title={`${completedCount} of ${totalCount} To-dos Completed`}
      className={cn('flex flex-col', className)}
    >
      <SimpleBar className="max-h-[400px]">
        <div className="space-y-3">
          {todoData.map((item) => (
            <div
              key={item.id}
              className={cn(
                'flex items-start gap-3 rounded-lg border border-gray-200 p-3',
                item.completed && 'bg-gray-50'
              )}
            >
              <AdvancedCheckbox
                checked={item.completed}
                className="mt-0.5"
                onChange={() => {
                  // Handle toggle if needed
                }}
              />
              <span
                className={cn(
                  'flex-1 text-sm',
                  item.completed ? 'text-gray-500 line-through' : 'text-gray-900'
                )}
              >
                {item.title}
              </span>
              {item.completed && (
                <PiCheckBold className="h-4 w-4 text-green-600 shrink-0" />
              )}
            </div>
          ))}
        </div>
      </SimpleBar>
    </WidgetCard>
  );
}
