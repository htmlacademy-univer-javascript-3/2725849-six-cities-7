import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import MockAdapter from 'axios-mock-adapter';
import type { ReactElement } from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import App from '../components/app/app';
import { AppRoute, AuthorizationStatus } from '../const';
import { createAPI } from '../services/api';
import { setAuthorizationStatus } from '../store/action';
import { reducer } from '../store/reducer';
import { testUser } from './fixtures';

export function createTestStore(authorizationStatus = AuthorizationStatus.NoAuth) {
  const api = createAPI();
  const apiMock = new MockAdapter(api);
  const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({
      thunk: { extraArgument: api },
    }),
  });

  store.dispatch(setAuthorizationStatus({
    authorizationStatus,
    user: authorizationStatus === AuthorizationStatus.Auth ? testUser : null,
  }));

  return { store, apiMock };
}

type TestStore = ReturnType<typeof createTestStore>['store'];

export function renderComponent(component: ReactElement, store: TestStore) {
  return render(
    <Provider store={store}>
      <MemoryRouter>{component}</MemoryRouter>
    </Provider>
  );
}

export function renderApp(store: TestStore, url: string = AppRoute.Main) {
  window.history.replaceState({}, '', url);

  return render(
    <Provider store={store}>
      <App />
    </Provider>
  );
}
