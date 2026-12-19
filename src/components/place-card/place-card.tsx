import classNames from 'classnames';
import { memo } from 'react';
import { generatePath, Link } from 'react-router-dom';
import { AppRoute } from '../../const';
import type { Offer } from '../../types/offer';
import { getRatingWidth } from '../../utils';

type PlaceCardProps = {
  offer: Offer;
  layout?: 'cities' | 'favorites' | 'near-places';
  isActive?: boolean;
  onActiveOfferChange?: (id: Offer['id'] | null) => void;
};

const PlaceCard = memo(({ offer, layout = 'cities', isActive, onActiveOfferChange }: PlaceCardProps): JSX.Element => {
  const offerPath = generatePath(AppRoute.Offer, { id: offer.id });
  const isFavoritesLayout = layout === 'favorites';

  function handleMouseEnter(): void {
    onActiveOfferChange?.(offer.id);
  }

  function handleMouseLeave(): void {
    onActiveOfferChange?.(null);
  }

  return (
    <article
      className={`${layout}__card place-card`}
      data-active={isActive}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={`${layout}__image-wrapper place-card__image-wrapper`}>
        <Link to={offerPath}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width={isFavoritesLayout ? 150 : 260}
            height={isFavoritesLayout ? 110 : 200}
            alt={offer.title}
          />
        </Link>
      </div>
      <div className={classNames('place-card__info', { 'favorites__card-info': isFavoritesLayout })}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <button
            className={classNames('place-card__bookmark-button button', {
              'place-card__bookmark-button--active': offer.isFavorite,
            })}
            type="button"
          >
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">{offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
          </button>
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: getRatingWidth(offer.rating) }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={offerPath}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">{offer.type}</p>
      </div>
    </article>
  );
});

PlaceCard.displayName = 'PlaceCard';

export default PlaceCard;
