import type { Metadata } from 'next';
import { OfferDetailPage } from '@/features/recruit/components/offers/offerDetail/OfferDetailPage';
import { RequireAbility } from '@/features/recruit/components/shared/RequireAbility';

export const metadata: Metadata = { title: 'Offer Detail' };

export default function Page() {
  // PE-395: block direct-URL access to an offer for roles without offer read.
  return (
    <RequireAbility action="read" subject="Offer" redirectTo="/recruit/dashboard">
      <OfferDetailPage />
    </RequireAbility>
  );
}
