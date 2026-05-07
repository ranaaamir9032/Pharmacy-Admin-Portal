'use client';

import { useEffect, useState } from 'react';
import { SubmitHandler } from 'react-hook-form';
import { Button, Input, Text, Title } from 'rizzui';
import cn from '@utils/class-names';
import { Form } from '@ui/form';
import {
  parentCategoryFormSchema,
  type ParentCategoryFormInput,
} from '@/validators/parent-category.schema';
import { parentCategoriesAPI } from '@/lib/api/parent-categories-api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';

function BlockWrapper({
  title,
  description,
  children,
  isModalView = true,
}: React.PropsWithChildren<{
  title: string;
  description?: string;
  isModalView?: boolean;
}>) {
  return (
    <div
      className={cn(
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
          'grid grid-cols-1 gap-3 @lg:grid-cols-2 @lg:gap-4 @2xl:gap-5',
          isModalView ? 'col-span-4' : ' '
        )}
      >
        {children}
      </div>
    </div>
  );
}

export default function ParentCategoryForm({
  id,
  isModalView = true,
}: {
  id?: string;
  isModalView?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [defaults, setDefaults] = useState<ParentCategoryFormInput>({
    name: '',
    slug: '',
  });

  useEffect(() => {
    if (!id) {
      setDefaults({ name: '', slug: '' });
      setFetching(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setFetching(true);
      try {
        const row = await parentCategoriesAPI.getById(id);
        if (cancelled) return;
        setDefaults({
          name: row.name || '',
          slug: row.slug || '',
        });
      } catch (e: any) {
        toast.error(e?.message || 'Failed to load parent category');
      } finally {
        if (!cancelled) setFetching(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const onSubmit: SubmitHandler<ParentCategoryFormInput> = async (data) => {
    setLoading(true);
    try {
      const slug = data.slug?.trim();
      const payload = {
        name: data.name.trim(),
        ...(slug ? { slug } : {}),
      };

      if (id) {
        await parentCategoriesAPI.update(id, payload);
        toast.success('Parent category updated');
      } else {
        await parentCategoriesAPI.create(payload);
        toast.success('Parent category created');
      }

      router.push(
        `${routes.pharmacy.products.parentCategories}?refresh=${Date.now()}`
      );
    } catch (e: any) {
      const msg =
        e?.response?.data?.error || e?.message || 'Something went wrong';
      toast.error(typeof msg === 'string' ? msg : 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex justify-center py-20 text-gray-600">
        Loading parent category…
      </div>
    );
  }

  return (
    <Form<ParentCategoryFormInput>
      key={id ?? 'create'}
      validationSchema={parentCategoryFormSchema}
      resetValues={defaults}
      onSubmit={onSubmit}
      useFormProps={{
        mode: 'onChange',
        defaultValues: { name: '', slug: '' },
      }}
      className="isomorphic-form flex flex-grow flex-col @container"
    >
      {({ register, formState: { errors } }) => (
        <>
          <div className="flex-grow pb-10">
            <div
              className={cn(
                'grid grid-cols-1 ',
                isModalView
                  ? 'grid grid-cols-1 gap-8 divide-y divide-dashed divide-gray-200 @2xl:gap-10 @3xl:gap-12 [&>div]:pt-7 first:[&>div]:pt-0 @2xl:[&>div]:pt-9 @3xl:[&>div]:pt-11'
                  : 'gap-5'
              )}
            >
              <BlockWrapper
                title={id ? 'Edit parent category' : 'Add parent category'}
                description="Parent categories group child categories for navigation and filters."
                isModalView={isModalView}
              >
                <Input
                  label="Name"
                  placeholder="e.g. Prescription medicines"
                  {...register('name')}
                  error={errors.name?.message}
                />
                <Input
                  label="Slug"
                  placeholder="auto-generated if left empty"
                  {...register('slug')}
                  error={errors.slug?.message}
                />
              </BlockWrapper>
            </div>
          </div>

          <div
            className={cn(
              'sticky bottom-0 z-40 flex items-center justify-end gap-3 bg-gray-0/10 backdrop-blur @lg:gap-4',
              isModalView ? '-mx-10 -mb-7 px-10 py-5' : 'py-1'
            )}
          >
            <Button
              type="submit"
              isLoading={loading}
              className="w-full @xl:w-auto"
            >
              {id ? 'Update' : 'Create'} parent category
            </Button>
          </div>
        </>
      )}
    </Form>
  );
}
