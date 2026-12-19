import { useState } from 'react';
import type { FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate } from 'react-router-dom';
import Spinner from '../../components/spinner/spinner';
import { AppRoute, AuthorizationStatus } from '../../const';
import type { AppDispatch } from '../../store';
import { login } from '../../store/api-actions';
import { selectAuthorizationStatus } from '../../store/selectors';

const HAS_LETTER = /\p{L}/u;
const HAS_DIGIT = /\d/;

function LoginPage(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const status = useSelector(selectAuthorizationStatus);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (status === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Main} replace />;
  }

  if (status === AuthorizationStatus.Unknown) {
    return <Spinner message="Checking authorization…" />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const email = form.get('email');
    const password = form.get('password');

    if (typeof email !== 'string' || typeof password !== 'string') {
      return;
    }

    if (!HAS_LETTER.test(password) || !HAS_DIGIT.test(password)) {
      setError('Password must contain at least one letter and one digit.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    void dispatch(login({ email, password })).catch(() => {
      setError('Could not sign in. Check your email and password and try again.');
      setIsSubmitting(false);
    });
  }

  return (
    <div className="page page--gray page--login">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to={AppRoute.Main}>
                <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>
            <form className="login__form form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-email">E-mail</label>
                <input className="login__input form__input" type="email" name="email" id="login-email" placeholder="Email" autoComplete="email" required disabled={isSubmitting} />
              </div>
              <div className="login__input-wrapper form__input-wrapper">
                <label className="visually-hidden" htmlFor="login-password">Password</label>
                <input className="login__input form__input" type="password" name="password" id="login-password" placeholder="Password" autoComplete="current-password" required disabled={isSubmitting} />
              </div>
              {error && <p role="alert">{error}</p>}
              <button className="login__submit form__submit button" type="submit" disabled={isSubmitting}>Sign in</button>
            </form>
          </section>
          <section className="locations locations--login locations--current">
            <div className="locations__item">
              <Link className="locations__item-link" to={AppRoute.Main}>
                <span>Amsterdam</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
