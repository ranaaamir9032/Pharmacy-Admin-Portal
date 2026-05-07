'use client';

import { Controller, useFormContext } from 'react-hook-form';
import { Select } from 'rizzui';
import FormGroup from '@/app/shared/form-group';
import cn from '@utils/class-names';

interface ProductStatusProps {
  className?: string;
}

const statusOptions = [
  { value: 'In Stock', label: 'In Stock' },
  { value: 'Out Of Stock', label: 'Out Of Stock' },
  { value: 'PreOrder', label: 'PreOrder' },
  { value: 'New Arrival', label: 'New Arrival' },
];

export default function ProductStatus({ className }: ProductStatusProps) {
  const { control, formState: { errors } } = useFormContext();

  return (
    <FormGroup
      title="Product Status"
      description="Set the availability status of this product"
      className={cn(className)}
    >
      <Controller
        name="productStatus"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Select
            placeholder="Select product status"
            options={statusOptions}
            value={value || 'In Stock'}
            onChange={onChange}
            error={errors.productStatus?.message as string}
            className="col-span-full"
          />
        )}
      />
    </FormGroup>
  );
}
