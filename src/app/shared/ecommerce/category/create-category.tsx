'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { SubmitHandler, Controller } from 'react-hook-form';
import SelectLoader from '@components/loader/select-loader';
import QuillLoader from '@components/loader/quill-loader';
import { Button, Input, Text, Title } from 'rizzui';
import cn from '@utils/class-names';
import { Form } from '@ui/form';
import {
  CategoryFormInput,
  categoryFormSchema,
} from '@/validators/create-category.schema';
import ImageUpload from './image-upload';
import ParentCategorySelect from './parent-category-select';
import { categoriesAPI, type ParentCategory } from '@/lib/api/categories-api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';
import type { SelectOption } from 'rizzui';
const Select = dynamic(() => import('rizzui').then((mod) => mod.Select), {
  ssr: false,
  loading: () => <SelectLoader />,
});
const QuillEditor = dynamic(() => import('@ui/quill-editor'), {
  ssr: false,
  loading: () => <QuillLoader className="col-span-full h-[168px]" />,
});

// Parent categories will be fetched from backend in ParentCategorySelect component

// Type option
const typeOption = [
  {
    value: 'products',
    label: 'Products',
  },
  {
    value: 'subcategories',
    label: 'Subcategories',
  },
  {
    value: 'both',
    label: 'Both',
  },
  {
    value: 'featured',
    label: 'Featured',
  },
  {
    value: 'hidden',
    label: 'Hidden',
  },
];

// a reusable form wrapper component
function HorizontalFormBlockWrapper({
  title,
  description,
  children,
  className,
  isModalView = true,
}: React.PropsWithChildren<{
  title: string;
  description?: string;
  className?: string;
  isModalView?: boolean;
}>) {
  return (
    <div
      className={cn(
        className,
        isModalView ? '@5xl:grid @5xl:grid-cols-6' : ' '
      )}
    >
      {isModalView && (
        <div className="col-span-2 mb-6 pe-4 @5xl:mb-0">
          <Title as="h6" className="font-semibold">
            {title}
          </Title>
          <Text className="mt-1 text-sm text-gray-500">{description}</Text>
        </div>
      )}

      <div
        className={cn(
          'grid grid-cols-2 gap-3 @lg:gap-4 @2xl:gap-5',
          isModalView ? 'col-span-4' : ' '
        )}
      >
        {children}
      </div>
    </div>
  );
}

// main category form component for create and update category
export default function CreateCategory({
  id,
  category,
  isModalView = true,
}: {
  id?: string;
  isModalView?: boolean;
  category?: CategoryFormInput;
}) {
  const [reset, setReset] = useState({});
  const [isLoading, setLoading] = useState(false);
  const [isLoadingCategory, setIsLoadingCategory] = useState(!!id);
  const [categoryData, setCategoryData] = useState<CategoryFormInput | undefined>(category);
  const [parentCategoryOptions, setParentCategoryOptions] = useState<SelectOption[]>([]);
  const [parentCategories, setParentCategories] = useState<ParentCategory[]>([]);
  const router = useRouter();

  // Fetch category data when editing
  useEffect(() => {
    const fetchCategory = async () => {
      if (!id) return;

      setIsLoadingCategory(true);
      try {
        console.log('[CreateCategory] Fetching category for edit:', id);
        const fetchedCategory = await categoriesAPI.getCategory(id);
        console.log('[CreateCategory] Category fetched:', fetchedCategory);

        // Transform backend data to form format
        let imageUrl = fetchedCategory.thumbnailUrl || fetchedCategory.thumbnailUrl  || '';
        
        // Convert full URL to relative path if needed
        if (imageUrl && (imageUrl.startsWith('http://localhost:') || imageUrl.startsWith('https://localhost:'))) {
          const urlObj = new URL(imageUrl);
          imageUrl = urlObj.pathname;
        }

        // Use parent object directly from backend response (already included!)
        let parentCategoryValue = '';
        if (fetchedCategory.parent) {
          // Match ParentCategorySelect option values (parent id)
          parentCategoryValue =
            fetchedCategory.parent.id ||
            fetchedCategory.parent.slug ||
            String(fetchedCategory.parent.id);
          console.log('[CreateCategory] Using parent from response:', fetchedCategory.parent, 'Value:', parentCategoryValue);
        } else if (fetchedCategory.parentId || fetchedCategory.parentId) {
          // Fallback: if parent object is not included, use the ID
          const parentId = fetchedCategory.parentId || fetchedCategory.parentId;
          parentCategoryValue = String(parentId);
          console.warn('[CreateCategory] Parent object not in response, using parentId:', parentId);
        }

        const formData: CategoryFormInput = {
          name: fetchedCategory.name || '',
          slug: fetchedCategory.slug || '',
          type: fetchedCategory.displayType || fetchedCategory.displayType  || 'grid',
          parentCategory: parentCategoryValue,
          description: fetchedCategory.description || '',
          images: imageUrl,
        };

        console.log('[CreateCategory] Form data prepared:', formData);
        setCategoryData(formData);
      } catch (error: any) {
        console.error('[CreateCategory] Error fetching category:', error);
        toast.error(error.message || 'Failed to load category data');
      } finally {
        setIsLoadingCategory(false);
      }
    };

    fetchCategory();
  }, [id]);

  const onSubmit: SubmitHandler<CategoryFormInput> = async (data) => {
    setLoading(true);
    try {
      console.log('[CreateCategory] Form data:', data);

      // Find parent category ID from slug/id
      let parent_id: string | null = null;
      if (data.parentCategory) {
        const parentCategory = parentCategories.find(
          (cat) => cat.slug === data.parentCategory || cat.id === data.parentCategory || String(cat.id) === data.parentCategory
        );
        if (parentCategory) {
          parent_id = parentCategory.id;
        } else {
          console.warn('[CreateCategory] Parent category not found for:', data.parentCategory);
        }
      }

      // Use relative path for thumbnail_url (backend will handle it)
      // Store relative path like /uploads/categories/image.jpg instead of full URL
      let thumbnail_url: string | undefined = undefined;
      if (data.images) {
        // If it's already a full URL with localhost, extract the path
        if (data.images.startsWith('http://localhost:') || data.images.startsWith('https://localhost:')) {
          const urlObj = new URL(data.images);
          thumbnail_url = urlObj.pathname;
        }
        // If it's a full URL with other domain, keep it
        else if (data.images.startsWith('http://') || data.images.startsWith('https://')) {
          thumbnail_url = data.images;
        }
        // If it's already a relative path, use it as is
        else {
          thumbnail_url = data.images.startsWith('/') ? data.images : `/${data.images}`;
        }
      }

      // Map display_type - default to "grid" if not provided
      // The form has: products, subcategories, both, featured, hidden
      // Backend expects: grid (or other display types)
      const display_type = data?.type || 'products';

      // Prepare API payload
      const apiData = {
        name: data.name,
        slug: data.slug,
        parent_id: parent_id,
        description: data.description || undefined,
        display_type: display_type,
        thumbnail_url: thumbnail_url,
      };

      console.log('[CreateCategory] API payload:', apiData);

      // Call API - create or update based on id
      let result;
      if (id) {
        // Update existing category
        result = await categoriesAPI.updateCategory(id, apiData);
        console.log('[CreateCategory] Category updated successfully:', result);
        toast.success('Category updated successfully!');
      } else {
        // Create new category
        result = await categoriesAPI.createCategory(apiData);
        console.log('[CreateCategory] Category created successfully:', result);
        toast.success('Category created successfully!');
      }

      // Reset form only if creating (not updating)
      if (!id) {
        setReset({
          name: '',
          slug: '',
          type: '',
          parentCategory: '',
          description: '',
          images: '',
        });
      }

      // Redirect to categories list page with refresh parameter
      router.push(`${routes.pharmacy.categories}?refresh=${Date.now()}`);
    } catch (error: any) {
      console.error('[CreateCategory] Error creating category:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to create category';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while fetching category data
  if (isLoadingCategory) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="mb-4 text-gray-600">Loading category data...</div>
        </div>
      </div>
    );
  }

  return (
    <Form<CategoryFormInput>
      validationSchema={categoryFormSchema}
      resetValues={reset}
      onSubmit={onSubmit}
      useFormProps={{
        mode: 'onChange',
        defaultValues: categoryData || category,
      }}
      className="isomorphic-form flex flex-grow flex-col @container"
    >
      {({ register, control, getValues, setValue, formState: { errors } }) => (
        <>
          <div className="flex-grow pb-10">
            <div
              className={cn(
                'grid grid-cols-1 ',
                isModalView
                  ? 'grid grid-cols-1 gap-8 divide-y divide-dashed  divide-gray-200 @2xl:gap-10 @3xl:gap-12 [&>div]:pt-7 first:[&>div]:pt-0 @2xl:[&>div]:pt-9 @3xl:[&>div]:pt-11'
                  : 'gap-5'
              )}
            >
              <HorizontalFormBlockWrapper
                title={id ? 'Edit category:' : 'Add new category:'}
                description={'Edit your category information from here'}
                isModalView={isModalView}
              >
                <Input
                  label="Category Name"
                  placeholder="category name"
                  {...register('name')}
                  error={errors.name?.message}
                />
                <Input
                  label="Slug"
                  placeholder="slug"
                  {...register('slug')}
                  error={errors.slug?.message}
                />
                <Controller
                  name="parentCategory"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <ParentCategorySelect
                      value={value}
                      onChange={onChange}
                      label="Parent Category"
                      error={errors?.parentCategory?.message as string}
                      onOptionsChange={setParentCategoryOptions}
                      onCategoriesChange={setParentCategories}
                    />
                  )}
                />
                <Controller
                  name="type"
                  control={control}
                  render={({ field: { onChange, value } }) => (
                    <Select
                      defaultValue={typeOption[0].value}
                      dropdownClassName="!z-0"
                      options={typeOption}
                      value={value}
                      onChange={onChange}
                      label="Display Type"
                      error={errors?.type?.message as string}
                      getOptionValue={(option) => option.label}
                    />
                  )}
                />

                <div className="col-span-2">
                  <Controller
                    control={control}
                    name="description"
                    render={({ field: { onChange, value } }) => (
                      <QuillEditor
                        value={value}
                        onChange={onChange}
                        label="Description"
                        className="[&>.ql-container_.ql-editor]:min-h-[100px]"
                        labelClassName="font-medium text-gray-700 dark:text-gray-600 mb-1.5"
                      />
                    )}
                  />
                </div>
              </HorizontalFormBlockWrapper>
              <HorizontalFormBlockWrapper
                title="Upload new thumbnail image"
                description="Upload category thumbnail image (PNG, JPG, WEBP or GIF - MAX. 5MB)"
                isModalView={isModalView}
              >
                <div className="col-span-full">
                  <Controller
                    name="images"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <ImageUpload
                        name="images"
                        value={value}
                        onChange={onChange}
                        label="Category Thumbnail"
                        error={errors?.images?.message as string}
                        folder="categories"
                      />
                    )}
                  />
                </div>
              </HorizontalFormBlockWrapper>
            </div>
          </div>

          <div
            className={cn(
              'sticky bottom-0 z-40 flex items-center justify-end gap-3 bg-gray-0/10 backdrop-blur @lg:gap-4 @xl:grid @xl:auto-cols-max @xl:grid-flow-col',
              isModalView ? '-mx-10 -mb-7 px-10 py-5' : 'py-1'
            )}
          >
            <Button variant="outline" className="w-full @xl:w-auto">
              Save as Draft
            </Button>
            <Button
              type="submit"
              isLoading={isLoading}
              className="w-full @xl:w-auto"
            >
              {id ? 'Update' : 'Create'} Category
            </Button>
          </div>
        </>
      )}
    </Form>
  );
}
