import { render, screen, within } from '@testing-library/react';
import { AppRoute, AuthorizationStatus, CITIES } from '../const';
import LoginPage from '../pages/login-page/login-page';
import NotFoundPage from '../pages/not-found-page/not-found-page';
import { fetchFavorites } from '../store/favorites-actions';
import { makeOffer, makeReview, testUser } from '../test/fixtures';
import { createTestStore, renderComponent } from '../test/test-utils';
import BookmarkButton from './bookmark-button/bookmark-button';
import CitiesEmpty from './cities-empty/cities-empty';
import CitiesList from './cities-list/cities-list';
import Header from './header/header';
import OffersList from './offers-list/offers-list';
import PlaceCard from './place-card/place-card';
import ReviewItem from './review-item/review-item';
import ReviewsList from './reviews-list/reviews-list';
import SortOptions from './sort-options/sort-options';
import Spinner from './spinner/spinner';

describe('simple components', () => {
  it('shows a spinner message in a status region', () => {
    render(<Spinner message="Loading saved offers" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading saved offers');
  });

  it('marks only the active city in the list', () => {
    render(<CitiesList cities={CITIES} activeCity="Cologne" onCityChange={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(6);
    expect(screen.getByRole('button', { name: 'Cologne' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Paris' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('names the selected city in the empty list', () => {
    render(<CitiesEmpty city="Hamburg" />);
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/at the moment in Hamburg/)).toBeInTheDocument();
  });

  it('renders selected sorting and hides the options by default', () => {
    render(<SortOptions value="Popular" onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Sort by: Popular' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Price: low to high' })).not.toBeInTheDocument();
  });

  it('shows the photo, price, premium label and offer link', () => {
    const { store } = createTestStore();
    const offer = makeOffer({ isPremium: true });
    renderComponent(<PlaceCard offer={offer} />, store);

    expect(screen.getByRole('img', { name: offer.title })).toHaveAttribute('src', offer.previewImage);
    expect(screen.getByRole('heading', { name: offer.title })).toBeInTheDocument();
    expect(screen.getByText('€85')).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(within(screen.getByRole('heading', { name: offer.title })).getByRole('link')).toHaveAttribute('href', '/offer/paris-room');
  });

  it('renders a card for each offer in the list', () => {
    const { store } = createTestStore();
    const second = makeOffer({ id: 'other', title: 'Another apartment' });
    renderComponent(<OffersList offers={[makeOffer(), second]} />, store);

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: second.title })).toBeInTheDocument();
  });

  it('renders author, date, avatar and review text', () => {
    const review = makeReview();
    render(<ul><ReviewItem review={review} /></ul>);

    expect(screen.getByText(testUser.name)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Reviewer avatar' })).toHaveAttribute('src', testUser.avatarUrl);
    expect(screen.getByText('January 2026')).toHaveAttribute('datetime', review.date);
    expect(screen.getByText(review.comment)).toBeInTheDocument();
  });

  it('renders the latest ten reviews and keeps the total count', () => {
    const reviews = Array.from({ length: 12 }, (_, index) => makeReview({
      id: `review-${index}`,
      comment: `Review ${index + 1}`,
      date: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
    }));
    render(<ReviewsList reviews={reviews} />);

    expect(screen.getByRole('heading', { name: /Reviews.*12/ })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Review 12');
    expect(screen.queryByText('Review 1', { exact: true })).not.toBeInTheDocument();
  });

  it('shows the guest sign-in link in the header', () => {
    const { store } = createTestStore();
    renderComponent(<Header />, store);

    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', AppRoute.Login);
  });

  it('renders the authorized header and the active bookmark', async () => {
    const { store, apiMock } = createTestStore(AuthorizationStatus.Auth);
    const offer = makeOffer({ isFavorite: true });
    apiMock.onGet('/favorite').reply(200, [offer]);
    await store.dispatch(fetchFavorites());
    renderComponent(<><Header /><BookmarkButton layout="place-card" offerId={offer.id} /></>, store);

    expect(screen.getByRole('link', { name: /visitor@example\.com/ })).toHaveAttribute('href', AppRoute.Favorites);
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'In bookmarks' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('renders the email and password inputs for a guest', () => {
    const { store } = createTestStore();
    renderComponent(<LoginPage />, store);

    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('provides a link back to the main page from 404', () => {
    const { store } = createTestStore();
    renderComponent(<NotFoundPage />, store);

    expect(screen.getByRole('heading', { name: '404 Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go back to Main page' })).toHaveAttribute('href', AppRoute.Main);
  });
});
