import classNames from 'classnames';
import { memo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppRoute, AuthorizationStatus } from '../../const';
import type { AppDispatch } from '../../store';
import { logout } from '../../store/api-actions';
import { selectAuthorizationStatus, selectFavoriteCount, selectUser } from '../../store/selectors';

type HeaderProps = {
  isMainPage?: boolean;
};

const Header = memo(({ isMainPage = false }: HeaderProps): JSX.Element => {
  const user = useSelector(selectUser);
  const favoriteCount = useSelector(selectFavoriteCount);
  const authorizationStatus = useSelector(selectAuthorizationStatus);
  const dispatch = useDispatch<AppDispatch>();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  function handleSignOut(): void {
    setIsSigningOut(true);
    setLogoutError('');
    void dispatch(logout()).unwrap()
      .catch(() => setLogoutError('Could not sign out. Please try again.'))
      .finally(() => setIsSigningOut(false));
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <div className="header__left">
            <Link
              className={classNames('header__logo-link', { 'header__logo-link--active': isMainPage })}
              to={AppRoute.Main}
            >
              <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
            </Link>
          </div>
          {authorizationStatus !== AuthorizationStatus.Unknown && (
            <nav className="header__nav">
              <ul className="header__nav-list">
                {user ? (
                  <>
                    <li className="header__nav-item user">
                      <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Favorites}>
                        <div
                          className="header__avatar-wrapper user__avatar-wrapper"
                          style={{ backgroundImage: `url("${user.avatarUrl}")` }}
                        >
                        </div>
                        <span className="header__user-name user__name">{user.email}</span>
                        <span className="header__favorite-count">{favoriteCount}</span>
                      </Link>
                    </li>
                    <li className="header__nav-item">
                      <button className="button header__nav-link" type="button" onClick={handleSignOut} disabled={isSigningOut}>
                        <span className="header__signout">Sign out</span>
                      </button>
                    </li>
                  </>
                ) : (
                  <li className="header__nav-item user">
                    <Link className="header__nav-link header__nav-link--profile" to={AppRoute.Login}>
                      <div className="header__avatar-wrapper user__avatar-wrapper"></div>
                      <span className="header__login">Sign in</span>
                    </Link>
                  </li>
                )}
              </ul>
              {logoutError && <p role="alert">{logoutError}</p>}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';

export default Header;
