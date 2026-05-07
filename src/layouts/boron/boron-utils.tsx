'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { routes } from '@/config/routes';

type NavigationKey = keyof typeof navigations;

const navigations = {
  '1': '/',
  '2': routes.pharmacy.dashboard,
  '3': routes.pharmacy.dashboard,
  '4': routes.pharmacy.dashboard,
  '5': routes.pharmacy.dashboard,
  '6': routes.pharmacy.dashboard,
  '7': routes.pharmacy.dashboard,
  '8': routes.pharmacy.dashboard,
  '9': routes.pharmacy.dashboard,
  '0': routes.pharmacy.dashboard,
  q: routes.pharmacy.dashboard,
};

const allowedNumKeys = Object.keys(navigations);

export function useBoronKbdShortcuts() {
  const router = useRouter();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        allowedNumKeys.includes(event.key)
      ) {
        event.preventDefault();
        router.push(navigations[event.key as NavigationKey]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
