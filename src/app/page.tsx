import StorefrontLayout from '@/app/(storefront)/layout';
import StorefrontHomePage from '@/app/(storefront)/page';

export default function Home() {
  return (
    <StorefrontLayout>
      <StorefrontHomePage />
    </StorefrontLayout>
  );
}
