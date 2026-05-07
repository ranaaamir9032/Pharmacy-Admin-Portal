'use client';

import { Collapse, Title, Text } from 'rizzui';
import cn from '@utils/class-names';
import { PiCaretDownBold, PiTagLight } from 'react-icons/pi';

interface ProductDetailsDescriptionProps {
  description?: string;
}

export default function ProductDetailsDescription({ description }: ProductDetailsDescriptionProps) {
  const hasDescription = description && description.trim().length > 0;

  return (
    <Collapse
      className="border-t last-of-type:border-t-0"
      defaultOpen={true}
      header={({ open, toggle }) => (
        <div
          role="button"
          onClick={toggle}
          className="flex w-full cursor-pointer items-center justify-between py-6 font-lexend text-lg font-semibold text-gray-900"
        >
          Product Details
          <div className="flex shrink-0 items-center justify-center">
            <PiCaretDownBold
              className={cn(
                'h-[18px] w-[18px] transform transition-transform duration-300',
                open && 'rotate-180'
              )}
            />
          </div>
        </div>
      )}
    >
      <div className="-mt-2 pb-7">
        {hasDescription ? (
          <div 
            className="pb-2 leading-relaxed prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: description || '' }}
          />
        ) : (
          <Text as="p" className="pb-2 leading-relaxed text-gray-500">
            No description available.
          </Text>
        )}
      </div>
    </Collapse>
  );
}
