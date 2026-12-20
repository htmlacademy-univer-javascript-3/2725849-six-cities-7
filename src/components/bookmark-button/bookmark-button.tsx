import classNames from 'classnames';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppRoute, AuthorizationStatus, RequestStatus } from '../../const';
import type { AppDispatch, RootState } from '../../store';
import { fetchFavorites, toggleFavorite } from '../../store/favorites-actions';
import { selectAuthorizationStatus, selectFavoriteIds, selectFavoritesStatus } from '../../store/selectors';
import type { Offer } from '../../types/offer';

type BookmarkButtonProps = {
  offerId: Offer['id'];
  initialIsFavorite?: boolean;
  layout: 'place-card' | 'offer';
};

function BookmarkButton({ offerId, initialIsFavorite, layout }: BookmarkButtonProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authorization = useSelector(selectAuthorizationStatus);
  const favoritesStatus = useSelector(selectFavoritesStatus);
  const isFavorite = useSelector((state: RootState) => state.favorites.favoriteStatusById[offerId]
    ?? initialIsFavorite
    ?? selectFavoriteIds(state).has(offerId));
  const isUpdating = useSelector((state: RootState) => Boolean(state.favorites.pendingById[offerId]));
  const [error, setError] = useState('');
  const isAuthorized = authorization === AuthorizationStatus.Auth;
  const isActive = isAuthorized && isFavorite;
  const isDisabled = authorization === AuthorizationStatus.Unknown
    || (isAuthorized && (isUpdating || favoritesStatus === RequestStatus.Loading));
  const buttonClass = `${layout}__bookmark-button`;
  const isOfferPage = layout === 'offer';

  function handleClick(): void {
    if (!isAuthorized) {
      navigate(AppRoute.Login);
      return;
    }

    setError('');
    const ready = favoritesStatus === RequestStatus.Success
      ? Promise.resolve()
      : dispatch(fetchFavorites()).unwrap();
    const target = initialIsFavorite === undefined ? offerId : { id: offerId, initialIsFavorite };
    void ready
      .then(() => dispatch(toggleFavorite(target)).unwrap())
      .catch(() => setError('Could not update favorites. Try again.'));
  }

  return (
    <>
      <button
        className={classNames('button', buttonClass, { [`${buttonClass}--active`]: isActive })}
        type="button"
        aria-pressed={isActive}
        disabled={isDisabled}
        onClick={handleClick}
      >
        <svg
          className={`${layout}__bookmark-icon`}
          width={isOfferPage ? 31 : 18}
          height={isOfferPage ? 33 : 19}
          aria-hidden="true"
        >
          <use xlinkHref="#icon-bookmark"></use>
        </svg>
        <span className="visually-hidden">{isActive ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {error && <span role="alert">{error}</span>}
    </>
  );
}

export default BookmarkButton;
