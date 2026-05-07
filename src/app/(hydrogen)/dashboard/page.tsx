import PharmacyDashboard from '@/app/shared/pharmacy/dashboard';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Pharmacy Admin'),
};

export default function PharmacyDashboardPage() {
  return <PharmacyDashboard />;
}
