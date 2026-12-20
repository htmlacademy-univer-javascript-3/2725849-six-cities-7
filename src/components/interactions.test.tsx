import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { AppRoute, AuthorizationStatus, CITIES } from '../const';
import { makeOffer } from '../test/fixtures';
import { createTestStore, renderComponent } from '../test/test-utils';
import type { NewReview } from '../types/review';
import CitiesList from './cities-list/cities-list';
import OfferMap from './map/map';
import PrivateRoute from './private-route/private-route';
import ReviewForm from './review-form/review-form';
import SortOptions from './sort-options/sort-options';

const reviewText = 'The room was comfortable and the host was helpful throughout the stay.';

describe('PrivateRoute', () => {
  it.each([
    [AuthorizationStatus.Auth, 'Protected content'],
    [AuthorizationStatus.NoAuth, 'Login destination'],
  ])('renders the correct page for status %s', (status, expectedTitle) => {
    const { store } = createTestStore(status);
    renderComponent(
      <Routes>
        <Route path={AppRoute.Main} element={<PrivateRoute><h1>Protected content</h1></PrivateRoute>} />
        <Route path={AppRoute.Login} element={<h1>Login destination</h1>} />
      </Routes>,
      store
    );

    expect(screen.getByRole('heading', { name: expectedTitle })).toBeInTheDocument();
  });

  it('waits while the session is being checked', () => {
    const { store } = createTestStore(AuthorizationStatus.Unknown);
    renderComponent(<PrivateRoute><h1>Protected content</h1></PrivateRoute>, store);

    expect(screen.getByRole('status')).toHaveTextContent('Checking authorization');
    expect(screen.queryByRole('heading', { name: 'Protected content' })).not.toBeInTheDocument();
  });
});

describe('interactive components', () => {
  it('passes the city selected by the user to the parent', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<CitiesList cities={CITIES} activeCity="Paris" onCityChange={change} />);

    await user.click(screen.getByRole('button', { name: 'Brussels' }));
    expect(change).toHaveBeenCalledWith('Brussels');
  });

  it('opens the sorting menu and closes it after selecting a value', async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(<SortOptions value="Popular" onChange={change} />);
    const toggle = screen.getByRole('button', { name: 'Sort by: Popular' });

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.click(screen.getByRole('button', { name: 'Price: low to high' }));

    expect(change).toHaveBeenCalledWith('Price: low to high');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('highlights the marker for the active offer and clears the previous highlight', () => {
    const first = makeOffer();
    const second = makeOffer({ id: 'other', title: 'Another room' });
    const offers = [first, second];
    const { rerender } = render(<OfferMap className="map" center={first.location} offers={offers} />);
    const getPin = (name: string) => within(screen.getByRole('region', { name: 'Map of rental offers' })).getByAltText(name);

    expect(getPin(first.title)).toHaveAttribute('src', 'img/pin.svg');
    rerender(<OfferMap className="map" center={first.location} offers={offers} activeOfferId={first.id} />);
    expect(getPin(first.title)).toHaveAttribute('src', 'img/pin-active.svg');

    rerender(<OfferMap className="map" center={first.location} offers={offers} activeOfferId={second.id} />);
    expect(getPin(first.title)).toHaveAttribute('src', 'img/pin.svg');
    expect(getPin(second.title)).toHaveAttribute('src', 'img/pin-active.svg');
  });
});

describe('ReviewForm', () => {
  it('requires a rating and a comment of 50 to 300 characters', async () => {
    const user = userEvent.setup();
    render(<ReviewForm onSubmit={vi.fn()} />);
    const text = screen.getByLabelText('Your review');
    const submit = screen.getByRole('button', { name: 'Submit' });

    fireEvent.change(text, { target: { value: 'a'.repeat(49) } });
    const rating = screen.getByRole('radio', { name: 'perfect' });
    expect(rating).toHaveAttribute('id', '5-stars');
    await user.click(rating);
    expect(submit).toBeDisabled();

    fireEvent.change(text, { target: { value: 'a'.repeat(50) } });
    expect(submit).toBeEnabled();
    fireEvent.change(text, { target: { value: 'a'.repeat(300) } });
    expect(submit).toBeEnabled();
    expect(text).toHaveAttribute('aria-invalid', 'false');
    fireEvent.change(text, { target: { value: 'a'.repeat(301) } });
    expect(submit).toBeDisabled();
    expect(text).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables editing while sending and clears the form on success', async () => {
    const user = userEvent.setup();
    let complete: () => void = () => undefined;
    const send = vi.fn<[NewReview], Promise<void>>().mockImplementation(() => new Promise<void>((resolve) => {
      complete = resolve;
    }));
    render(<ReviewForm onSubmit={send} />);
    const text = screen.getByLabelText('Your review');
    const rating = screen.getByRole('radio', { name: 'perfect' });
    const submit = screen.getByRole('button', { name: 'Submit' });

    await user.click(rating);
    fireEvent.change(text, { target: { value: reviewText } });
    await user.click(submit);

    expect(send).toHaveBeenCalledWith({ rating: 5, comment: reviewText });
    expect(text).toBeDisabled();
    expect(rating).toBeDisabled();
    expect(submit).toBeDisabled();

    await act(async () => {
      complete();
      await Promise.resolve();
    });
    expect(text).toHaveValue('');
    expect(rating).not.toBeChecked();
    expect(submit).toBeDisabled();
  });

  it('retains the draft and enables retry after a failure', async () => {
    const user = userEvent.setup();
    const send = vi.fn<[NewReview], Promise<void>>().mockRejectedValue(new Error('Server error'));
    render(<ReviewForm onSubmit={send} />);
    const text = screen.getByLabelText('Your review');
    const rating = screen.getByRole('radio', { name: 'good' });

    await user.click(rating);
    fireEvent.change(text, { target: { value: reviewText } });
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not submit');
    expect(text).toHaveValue(reviewText);
    expect(rating).toBeChecked();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
  });
});
