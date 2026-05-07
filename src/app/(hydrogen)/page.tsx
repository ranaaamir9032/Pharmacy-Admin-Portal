import { redirect } from 'next/navigation';
import { routes } from '@/config/routes';

export default function HomePage() {
  // Redirect to signup page first
  redirect(routes.signUp);
}
