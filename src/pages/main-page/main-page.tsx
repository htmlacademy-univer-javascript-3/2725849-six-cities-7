import classNames from 'classnames';
import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import CitiesList from '../../components/cities-list/cities-list';
import OfferMap from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';
import SortOptions from '../../components/sort-options/sort-options';
import Spinner from '../../components/spinner/spinner';
import { AppRoute, CITIES, CITY_CENTERS, RequestStatus } from '../../const';
import type { City, SortOption } from '../../const';
import type { AppDispatch } from '../../store';
import { changeCity } from '../../store/action';
import { fetchOffers } from '../../store/api-actions';
import { selectCity, selectCityOffers, selectFavoriteOffers, selectOffersStatus } from '../../store/selectors';
import type { Offer } from '../../types/offer';

const SORT_COMPARATORS: Record<Exclude<SortOption, 'Popular'>, (first: Offer, second: Offer) => number> = {
  'Price: low to high': (first, second) => first.price - second.price,
  'Price: high to low': (first, second) => second.price - first.price,
  'Top rated first': (first, second) => second.rating - first.rating,
};

function MainPage(): JSX.Element {
  const city = useSelector(selectCity);
  const offers = useSelector(selectCityOffers);
  const favoriteCount = useSelector(selectFavoriteOffers).length;
  const dispatch = useDispatch<AppDispatch>();
  const [activeOfferId, setActiveOfferId] = useState<Offer['id'] | null>(null);
  const [sortOption, setSortOption] = useState<SortOption>('Popular');
  const offersStatus = useSelector(selectOffersStatus);
  const isLoading = offersStatus === RequestStatus.Idle || offersStatus === RequestStatus.Loading;
  const isEmpty = offersStatus === RequestStatus.Success && offers.length === 0;
  const sortedOffers = useMemo(
    () => sortOption === 'Popular' ? offers : [...offers].sort(SORT_COMPARATORS[sortOption]),
    [offers, sortOption]
  );

  function handleCityChange(nextCity: City): void {
    setActiveOfferId(null);
    dispatch(changeCity(nextCity));
  }

  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <a className="header__logo-link header__logo-link--active">
                <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </a>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Favorites}>
                    <div className="header__avatar-wrapper user__avatar-wrapper"></div>
                    <span className="header__user-name user__name">Oliver.conner@gmail.com</span>
                    <span className="header__favorite-count">{favoriteCount}</span>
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

      <main className={classNames('page__main page__main--index', { 'page__main--index-empty': isEmpty })}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <CitiesList cities={CITIES} activeCity={city} onCityChange={handleCityChange} />
        </div>
        {offersStatus === RequestStatus.Error && (
          <div className="container">
            <p role="alert">Could not load offers. Please try again.</p>
            <button type="button" onClick={() => {
              void dispatch(fetchOffers());
            }}
            >Try again
            </button>
          </div>
        )}
        {isLoading && <Spinner />}
        {offersStatus === RequestStatus.Success && (
          <div className="cities">
            <div className={classNames('cities__places-container container', { 'cities__places-container--empty': isEmpty })}>
              {isEmpty ? (
                <section className="cities__no-places">
                  <div className="cities__status-wrapper tabs__content">
                    <b className="cities__status">No places to stay available</b>
                    <p className="cities__status-description">
                      We could not find any property available at the moment in {city}
                    </p>
                  </div>
                </section>
              ) : (
                <section className="cities__places places">
                  <h2 className="visually-hidden">Places</h2>
                  <b className="places__found">
                    {offers.length} {offers.length === 1 ? 'place' : 'places'} to stay in {city}
                  </b>
                  <SortOptions value={sortOption} onChange={setSortOption} />
                  <OffersList
                    offers={sortedOffers}
                    activeOfferId={activeOfferId}
                    onActiveOfferChange={setActiveOfferId}
                  />
                </section>
              )}
              <div className="cities__right-section">
                {!isEmpty && (
                  <OfferMap
                    className="cities__map map"
                    center={CITY_CENTERS[city]}
                    offers={offers}
                    activeOfferId={activeOfferId}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default MainPage;
