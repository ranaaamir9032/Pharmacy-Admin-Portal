'use client';

import { useEffect } from 'react';
import { Button } from 'rizzui';
import { PiArrowLeftBold } from 'react-icons/pi';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h2 className="text-2xl font-bold mb-4">Something went wrong!</h2>
      <p className="text-gray-600 mb-6">{error.message}</p>
      <Button onClick={reset} color="primary">
        <PiArrowLeftBold className="mr-2" />
        Try again
      </Button>
    </div>
  );
}
