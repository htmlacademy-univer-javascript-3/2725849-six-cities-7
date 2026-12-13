import type { Offer } from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OffersListProps = {
  offers: Offer[];
  layout?: 'cities' | 'near-places';
  activeOfferId?: Offer['id'] | null;
  onActiveOfferChange?: (id: Offer['id'] | null) => void;
};

function OffersList({ offers, layout = 'cities', activeOfferId, onActiveOfferChange }: OffersListProps): JSX.Element {
  const listClassName = layout === 'cities'
    ? 'cities__places-list places__list tabs__content'
    : 'near-places__list places__list';

  return (
    <div className={listClassName}>
      {offers.map((offer) => (
        <PlaceCard
          key={offer.id}
          offer={offer}
          layout={layout}
          isActive={activeOfferId === offer.id}
          onActiveOfferChange={onActiveOfferChange}
        />
      ))}
    </div>
  );
}

export default OffersList;
