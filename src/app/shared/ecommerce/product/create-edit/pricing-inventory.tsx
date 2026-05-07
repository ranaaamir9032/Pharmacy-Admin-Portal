import FormGroup from '@/app/shared/form-group';
import cn from '@utils/class-names';
import { Controller, useFormContext } from 'react-hook-form';
import { Input, Switch } from 'rizzui';
import ProductStatus from './product-status';

interface PricingInventoryProps {
  className?: string;
}

export default function PricingInventory({ className }: PricingInventoryProps) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <>
      <FormGroup
        title="Pricing & SKU"
        description="One sellable medicine per row: strength, pack size, SKU, and prices."
        className={cn(className)}
      >
        <Input
          label="Price"
          placeholder="e.g., 4.99"
          type="number"
          step="0.01"
          min={0}
          {...register('price')}
          error={errors.price?.message as string}
        />
        <Input
          label="Cost price"
          placeholder="Optional"
          type="number"
          step="0.01"
          min={0}
          {...register('costPrice')}
          error={errors.costPrice?.message as string}
        />
        <Input
          label="SKU"
          placeholder="e.g., PAR-500-20"
          {...register('sku')}
          error={errors.sku?.message as string}
        />
        <Input
          label="Strength"
          placeholder="e.g., 500mg"
          {...register('strength')}
          error={errors.strength?.message as string}
        />
        <Input
          label="Pack size"
          placeholder="e.g., 20 tablets"
          {...register('packSize')}
          error={errors.packSize?.message as string}
        />
      </FormGroup>
      <ProductStatus className={className} />
      <FormGroup
        title="Product Active Status"
        description="Control overall product availability"
        className={cn(className)}
      >
        <Controller
          name="isActive"
          control={control}
          render={({ field: { value, onChange } }) => (
            <Switch
              label="Active (Product is available for sale)"
              className="col-span-full"
              value={value}
              checked={value ?? true}
              onChange={onChange}
            />
          )}
        />
      </FormGroup>
    </>
  );
}
