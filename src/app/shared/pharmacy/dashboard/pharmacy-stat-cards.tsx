'use client';

import MetricCard from '@components/cards/metric-card';
import { Text } from 'rizzui';
import cn from '@utils/class-names';
import {
  PiShoppingCartDuotone,
  PiCurrencyDollarDuotone,
  PiClockDuotone,
  PiClipboardTextDuotone,
  PiWarningDuotone,
  PiCalendarDuotone,
} from 'react-icons/pi';
import Link from 'next/link';
import { routes } from '@/config/routes';

export default function PharmacyStatCards({
  className,
}: {
  className?: string;
}) {
  const pharmacyStatData = [
    {
      id: '1',
      icon: <PiShoppingCartDuotone className="h-6 w-6" />,
      title: 'Total Orders (Today)',
      metric: '24',
      link: routes.pharmacy?.orders?.all || '/pharmacy/orders',
      style: 'text-[#3872FA]',
    },
    {
      id: '2',
      icon: <PiCurrencyDollarDuotone className="h-6 w-6" />,
      title: 'Total Revenue (Today)',
      metric: '$2,450',
      link: routes.pharmacy?.reports?.sales || '/pharmacy/reports/sales',
      style: 'text-[#10b981]',
    },
    {
      id: '3',
      icon: <PiClockDuotone className="h-6 w-6" />,
      title: 'Pending Orders',
      metric: '8',
      link: routes.pharmacy?.orders?.pending || '/pharmacy/orders/pending',
      style: 'text-[#f59e0b]',
    },
    {
      id: '4',
      icon: <PiClipboardTextDuotone className="h-6 w-6" />,
      title: 'Pending Prescriptions',
      metric: '5',
      link: routes.pharmacy?.prescriptions?.pending || '/pharmacy/prescriptions/pending',
      style: 'text-[#8b5cf6]',
    },
    {
      id: '5',
      icon: <PiWarningDuotone className="h-6 w-6" />,
      title: 'Low Stock Medicines',
      metric: '12',
      link: routes.pharmacy?.inventory?.lowStockAlerts || '/pharmacy/inventory/low-stock',
      style: 'text-[#ef4444]',
    },
    {
      id: '6',
      icon: <PiCalendarDuotone className="h-6 w-6" />,
      title: 'Expiring Soon (30 days)',
      metric: '7',
      link: routes.pharmacy?.inventory?.expiryTracking || '/pharmacy/inventory/expiry-tracking',
      style: 'text-[#f97316]',
    },
  ];

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-5 @2xl:grid-cols-2 @4xl:grid-cols-3 3xl:gap-8',
        className
      )}
    >
      {pharmacyStatData.map((stat) => {
        const href = typeof stat.link === 'string' ? stat.link : '/pharmacy';
        return (
          <Link key={stat.id} href={href}>
            <MetricCard
              title={stat.title}
              metric={stat.metric}
              metricClassName="lg:text-[22px]"
              icon={stat.icon}
              iconClassName={cn(
                '[&>svg]:w-10 [&>svg]:h-8 lg:[&>svg]:w-11 lg:[&>svg]:h-9 w-auto h-auto p-0 bg-transparent -mx-1.5',
                stat.style
              )}
              className="@container [&>div]:items-center cursor-pointer hover:shadow-md transition-shadow"
            />
          </Link>
        );
      })}
    </div>
  );
}
