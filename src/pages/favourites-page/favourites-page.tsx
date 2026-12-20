import classNames from 'classnames';
import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Header from '../../components/header/header';
import PlaceCard from '../../components/place-card/place-card';
import Spinner from '../../components/spinner/spinner';
import { AppRoute, RequestStatus } from '../../const';
import type { AppDispatch, RootState } from '../../store';
import { changeCity } from '../../store/action';
import { fetchFavorites } from '../../store/favorites-actions';
import { selectFavoriteGroups, selectFavoritesStatus } from '../../store/selectors';

function FavoritesPage(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const groups = useSelector(selectFavoriteGroups);
  const status = useSelector(selectFavoritesStatus);
  const hasPendingChanges = useSelector((state: RootState) => Object.keys(state.favorites.pendingById).length > 0);
  const requestStarted = useRef(false);
  const isLoading = status === RequestStatus.Idle || status === RequestStatus.Loading;
  const isEmpty = status === RequestStatus.Success && groups.length === 0;

  useEffect(() => {
    if (!requestStarted.current && !hasPendingChanges) {
      requestStarted.current = true;
      void dispatch(fetchFavorites(true));
    }
  }, [dispatch, hasPendingChanges]);

  function handleRetry(): void {
    void dispatch(fetchFavorites());
  }

  return (
    <div className={classNames('page', { 'page--favorites-empty': isEmpty })}>
      <Header />
      <main className={classNames('page__main page__main--favorites', { 'page__main--favorites-empty': isEmpty })}>
        <div className="page__favorites-container container">
          <section className={classNames('favorites', { 'favorites--empty': isEmpty })}>
            {isLoading && <Spinner message="Loading saved offers…" />}
            {status === RequestStatus.Error && (
              <div>
                <p role="alert">Could not load saved offers.</p>
                <button type="button" onClick={handleRetry}>Try again</button>
              </div>
            )}
            {isEmpty && (
              <>
                <h1 className="visually-hidden">Favorites (empty)</h1>
                <div className="favorites__status-wrapper">
                  <b className="favorites__status">Nothing yet saved.</b>
                  <p className="favorites__status-description">Save properties to narrow down search or plan your future trips.</p>
                </div>
              </>
            )}
            {status === RequestStatus.Success && !isEmpty && (
              <>
                <h1 className="favorites__title">Saved listing</h1>
                <ul className="favorites__list">
                  {groups.map(({ city, offers }) => (
                    <li className="favorites__locations-items" key={city}>
                      <div className="favorites__locations locations locations--current">
                        <div className="locations__item">
                          <Link
                            className="locations__item-link"
                            to={AppRoute.Main}
                            onClick={() => dispatch(changeCity(city))}
                          >
                            <span>{city}</span>
                          </Link>
                        </div>
                      </div>
                      <div className="favorites__places">
                        {offers.map((offer) => (
                          <PlaceCard key={offer.id} offer={offer} layout="favorites" />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={AppRoute.Main}>
          <img className="footer__logo" src="img/logo.svg" alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
