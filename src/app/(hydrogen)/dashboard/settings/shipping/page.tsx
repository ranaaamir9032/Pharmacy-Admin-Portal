'use client';

import PageHeader from '@/app/shared/page-header';
import { routes } from '@/config/routes';
import { Input, Button } from 'rizzui';
import { useState } from 'react';
import toast from 'react-hot-toast';

const pageHeader = {
  title: 'Shipping Charges',
  breadcrumb: [
    {
      href: routes.pharmacy.dashboard,
      name: 'Pharmacy',
    },
    {
      name: 'Settings',
    },
    {
      name: 'Shipping Charges',
    },
  ],
};

export default function ShippingChargesPage() {
  const [formData, setFormData] = useState({
    standardShipping: '5.00',
    expressShipping: '10.00',
    freeShippingThreshold: '50.00',
    minimumOrderAmount: '10.00',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Shipping charges updated successfully');
  };

  return (
    <>
      <PageHeader title={pageHeader.title} breadcrumb={pageHeader.breadcrumb} />
      <div className="mt-6 max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Standard Shipping Charge ($)"
            type="number"
            step="0.01"
            value={formData.standardShipping}
            onChange={(e) => setFormData({ ...formData, standardShipping: e.target.value })}
            placeholder="5.00"
          />
          <Input
            label="Express Shipping Charge ($)"
            type="number"
            step="0.01"
            value={formData.expressShipping}
            onChange={(e) => setFormData({ ...formData, expressShipping: e.target.value })}
            placeholder="10.00"
          />
          <Input
            label="Free Shipping Threshold ($)"
            type="number"
            step="0.01"
            value={formData.freeShippingThreshold}
            onChange={(e) => setFormData({ ...formData, freeShippingThreshold: e.target.value })}
            placeholder="50.00"
            helperText="Orders above this amount qualify for free shipping"
          />
          <Input
            label="Minimum Order Amount ($)"
            type="number"
            step="0.01"
            value={formData.minimumOrderAmount}
            onChange={(e) => setFormData({ ...formData, minimumOrderAmount: e.target.value })}
            placeholder="10.00"
            helperText="Minimum order value required to place an order"
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline">
              Cancel
            </Button>
            <Button type="submit" color="primary">
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
