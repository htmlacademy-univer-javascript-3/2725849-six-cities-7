import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Header from '../../components/header/header';
import PlaceCard from '../../components/place-card/place-card';
import { AppRoute } from '../../const';
import { selectFavoriteGroups } from '../../store/selectors';

function FavoritesPage(): JSX.Element {
  const groups = useSelector(selectFavoriteGroups);

  return (
    <div className="page">
      <Header />

      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>
            <ul className="favorites__list">
              {groups.map(({ city, offers }) => (
                <li className="favorites__locations-items" key={city}>
                  <div className="favorites__locations locations locations--current">
                    <div className="locations__item">
                      <Link className="locations__item-link" to={AppRoute.Main}>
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
