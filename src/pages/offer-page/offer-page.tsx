import classNames from 'classnames';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import OfferMap from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';
import ReviewsList from '../../components/reviews-list/reviews-list';
import Spinner from '../../components/spinner/spinner';
import { AppRoute } from '../../const';
import type { AppDispatch } from '../../store';
import { fetchOffer } from '../../store/api-actions';
import type { Offer, OfferDetails } from '../../types/offer';
import type { Review } from '../../types/review';
import { getRatingWidth } from '../../utils';
import NotFoundPage from '../not-found-page/not-found-page';

const NEARBY_OFFERS_COUNT = 3;

type OfferPageProps = {
  offers: Offer[];
};

type OfferContentProps = OfferPageProps & {
  id: Offer['id'];
};

type OfferState =
  | { status: 'loading' | 'error' | 'not-found' }
  | { status: 'ready'; offer: OfferDetails; reviews: Review[] };

function OfferContent({ id, offers }: OfferContentProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const [state, setState] = useState<OfferState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const request = dispatch(fetchOffer(id));

    void request.then((action) => {
      if (!isCurrent) {
        return;
      }

      if (fetchOffer.fulfilled.match(action)) {
        setState({ status: 'ready', ...action.payload });
      } else {
        setState({ status: action.payload === 'not-found' ? 'not-found' : 'error' });
      }
    });

    return () => {
      isCurrent = false;
      request.abort();
    };
  }, [attempt, dispatch, id]);

  if (state.status === 'not-found') {
    return <NotFoundPage />;
  }

  if (state.status === 'error') {
    return (
      <div className="container">
        <p role="alert">Could not load the offer. Please try again.</p>
        <button type="button" onClick={() => {
          setState({ status: 'loading' });
          setAttempt((count) => count + 1);
        }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (state.status !== 'ready') {
    return <Spinner message="Loading offer…" />;
  }

  const { offer, reviews } = state;
  const { host } = offer;
  const nearbyOffers = offers
    .filter((item) => item.id !== offer.id && item.city.name === offer.city.name)
    .slice(0, NEARBY_OFFERS_COUNT);

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to={AppRoute.Main}>
                <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Favorites}>
                    <div className="header__avatar-wrapper user__avatar-wrapper"></div>
                    <span className="header__user-name user__name">Oliver.conner@gmail.com</span>
                    <span className="header__favorite-count">{offers.filter((item) => item.isFavorite).length}</span>
                  </Link>
                </li>
                <li className="header__nav-item">
                  <Link className="header__nav-link" to={AppRoute.Login}>
                    <span className="header__signout">Sign out</span>
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, 6).map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">{offer.title}</h1>
                <button
                  className={classNames('offer__bookmark-button button', {
                    'offer__bookmark-button--active': offer.isFavorite,
                  })}
                  type="button"
                >
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use xlinkHref="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">{offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: getRatingWidth(offer.rating) }}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">{offer.type}</li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                </li>
                <li className="offer__feature offer__feature--adults">Max {offer.maxAdults} adults</li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((amenity) => (
                    <li className="offer__inside-item" key={amenity}>{amenity}</li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={classNames('offer__avatar-wrapper user__avatar-wrapper', {
                    'offer__avatar-wrapper--pro': host.isPro,
                  })}
                  >
                    <img className="offer__avatar user__avatar" src={host.avatarUrl} width="74" height="74" alt="Host avatar" />
                  </div>
                  <span className="offer__user-name">{host.name}</span>
                  {host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{offer.description}</p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewsList reviews={reviews} />
              </section>
            </div>
          </div>
          <OfferMap
            className="offer__map map"
            center={offer.location}
            offers={[offer, ...nearbyOffers]}
            activeOfferId={offer.id}
          />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            <OffersList offers={nearbyOffers} layout="near-places" />
          </section>
        </div>
      </main>
    </div>
  );
}

function OfferPage({ offers }: OfferPageProps): JSX.Element {
  const { id } = useParams<'id'>();
  return id ? <OfferContent key={id} id={id} offers={offers} /> : <NotFoundPage />;
}

export default OfferPage;
