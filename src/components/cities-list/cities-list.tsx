import classNames from 'classnames';
import { memo } from 'react';
import type { City } from '../../const';

type CitiesListProps = {
  cities: readonly City[];
  activeCity: City;
  onCityChange: (city: City) => void;
};

const CitiesList = memo(({ cities, activeCity, onCityChange }: CitiesListProps): JSX.Element => (
  <section className="locations container" aria-label="Cities">
    <ul className="locations__list tabs__list">
      {cities.map((city) => (
        <li className="locations__item" key={city}>
          <button
            className={classNames('button locations__item-link tabs__item', {
              'tabs__item--active': city === activeCity,
            })}
            type="button"
            aria-pressed={city === activeCity}
            onClick={() => onCityChange(city)}
          >
            <span>{city}</span>
          </button>
        </li>
      ))}
    </ul>
  </section>
));

CitiesList.displayName = 'CitiesList';

export default CitiesList;
