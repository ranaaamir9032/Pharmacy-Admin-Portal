import Image from 'next/image';

interface ProductDetailsGalleryProps {
  images?: string[];
}

export default function ProductDetailsGallery({ images = [] }: ProductDetailsGalleryProps) {
  // If no images provided, show placeholder
  if (images.length === 0) {
    return (
      <div className="grid grid-cols-2 gap-3 @md:gap-4 @xl:gap-5 @2xl:gap-7">
        <div className="relative mx-auto aspect-[4/4.65] w-full overflow-hidden rounded bg-gray-100 @xl:rounded-md flex items-center justify-center">
          <span className="text-gray-400">No image available</span>
        </div>
      </div>
    );
  }

  // Display up to 4 images in a 2x2 grid
  const displayImages = images.slice(0, 4);
  
  // If only 1 image, show it larger
  if (displayImages.length === 1) {
    return (
      <div className="grid grid-cols-1 gap-3 @md:gap-4 @xl:gap-5 @2xl:gap-7">
        <div className="relative mx-auto aspect-[4/4.65] w-full overflow-hidden rounded bg-gray-100 @xl:rounded-md">
          <Image
            fill
            priority
            src={displayImages[0].startsWith('/') ? displayImages[0] : `/${displayImages[0]}`}
            alt={'Product Image'}
            sizes="(max-width: 768px) 100vw"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 @md:gap-4 @xl:gap-5 @2xl:gap-7">
      {displayImages.map((image, idx) => (
        <div
          key={`product-gallery-${idx}`}
          className="relative mx-auto aspect-[4/4.65] w-full overflow-hidden rounded bg-gray-100 @xl:rounded-md"
        >
          <Image
            fill
            priority={idx === 0}
            src={image.startsWith('/') ? image : `/${image}`}
            alt={`Product Image ${idx + 1}`}
            sizes="(max-width: 768px) 100vw"
            className="h-full w-full object-cover"
          />
        </div>
      ))}
    </div>
  );
}
