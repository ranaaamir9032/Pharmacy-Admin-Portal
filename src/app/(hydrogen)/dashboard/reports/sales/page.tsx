'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { paymentsData } from '@/data/payments-data';
import { orderData } from '@/data/order-data';
import { Select, type SelectOption } from 'rizzui';
import { useState, useMemo } from 'react';
import MetricCard from '@components/cards/metric-card';
import WidgetCard from '@components/cards/widget-card';
import { PiCurrencyDollarDuotone, PiShoppingCartDuotone, PiTrendUpDuotone } from 'react-icons/pi';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { CustomTooltip } from '@components/charts/custom-tooltip';
import { CustomYAxisTick } from '@components/charts/custom-yaxis-tick';
import SimpleBar from '@ui/simplebar';

const pageHeader = {
  title: 'Sales Report',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Reports',
    },
    {
      name: 'Sales Report',
    },
  ],
};

export default function SalesReportPage() {
  const [period, setPeriod] = useState('today');

  const totalRevenue = paymentsData
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalOrders = orderData.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Generate monthly revenue data
  const monthlyRevenueData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => {
      // Simulate revenue data based on payments
      const baseRevenue = totalRevenue / 12;
      const variance = (Math.random() - 0.5) * 0.4; // ±20% variance
      return {
        month,
        revenue: Math.round(baseRevenue * (1 + variance)),
        orders: Math.round(totalOrders / 12 * (1 + variance)),
      };
    });
  }, [totalRevenue, totalOrders]);

  // Order status distribution
  const orderStatusData = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    orderData.forEach(order => {
      const status = order.status || 'Unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  }, []);

  const COLORS = ['#3872FA', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb}>
        <div className="mt-4 flex items-center gap-3 @lg:mt-0">
          <Select
            value={period}
            onChange={(option: SelectOption) => setPeriod(option.value as string)}
            options={[
              { label: 'Today', value: 'today' },
              { label: 'This Week', value: 'week' },
              { label: 'This Month', value: 'month' },
              { label: 'Custom Range', value: 'custom' },
            ]}
            className="w-40"
          />
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 gap-5 @2xl:grid-cols-3 mt-6">
        <MetricCard
          title="Total Revenue"
          metric={`$${totalRevenue.toFixed(2)}`}
          icon={<PiCurrencyDollarDuotone className="h-6 w-6" />}
          iconClassName="text-[#10b981]"
        />
        <MetricCard
          title="Total Orders"
          metric={totalOrders.toString()}
          icon={<PiShoppingCartDuotone className="h-6 w-6" />}
          iconClassName="text-[#3872FA]"
        />
        <MetricCard
          title="Average Order Value"
          metric={`$${averageOrderValue.toFixed(2)}`}
          icon={<PiTrendUpDuotone className="h-6 w-6" />}
          iconClassName="text-[#7928ca]"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 @4xl:grid-cols-2 gap-6">
        <WidgetCard title="Revenue Trend" className="h-full">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={<CustomYAxisTick prefix="$" />}
                  />
                  <Tooltip
                    content={<CustomTooltip prefix="$" />}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3872FA"
                    strokeWidth={3}
                    dot={{ fill: '#3872FA', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        <WidgetCard title="Order Status Distribution" className="h-full">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>

        <WidgetCard title="Monthly Orders" className="h-full @4xl:col-span-2">
          <SimpleBar>
            <div className="h-80 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.435} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={<CustomYAxisTick />}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SimpleBar>
        </WidgetCard>
      </div>
    </>
  );
}
