import { Controller, useFormContext } from 'react-hook-form';
import FormGroup from '@/app/shared/form-group';
import cn from '@utils/class-names';
import ProductImageUpload from '@/app/shared/ecommerce/product/create-edit/product-image-upload';

interface ProductMediaProps {
  className?: string;
}

export default function ProductMedia({ className }: ProductMediaProps) {
  const { control } = useFormContext();

  return (
    <FormGroup
      title="Upload new product images"
      description="Upload your product image gallery here. You can upload multiple images (max 10)."
      className={cn(className)}
    >
      <Controller
        name="productImages"
        control={control}
        render={({ field: { value, onChange } }) => (
          <ProductImageUpload
            name="productImages"
            value={Array.isArray(value) ? value : value ? [value] : []}
            onChange={(paths) => onChange(paths)}
            folder="products"
          />
        )}
      />
    </FormGroup>
  );
}
