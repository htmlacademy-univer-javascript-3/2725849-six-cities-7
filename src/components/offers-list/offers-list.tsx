import { useState } from 'react';
import type { Offer } from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OffersListProps = {
  offers: Offer[];
};

function OffersList({ offers }: OffersListProps): JSX.Element {
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);

  return (
    <div className="cities__places-list places__list tabs__content">
      {offers.map((offer) => (
        <PlaceCard
          key={offer.id}
          offer={offer}
          isActive={activeOfferId === offer.id}
          onActiveOfferChange={setActiveOfferId}
        />
      ))}
    </div>
  );
}

export default OffersList;
