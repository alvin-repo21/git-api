import type { Metadata } from 'next';
import { OfferDetailPage } from '@/features/recruit/components/offers/offerDetail/OfferDetailPage';

export const metadata: Metadata = { title: 'Offer Detail' };

export default function Page() {
  return <OfferDetailPage />;
}
