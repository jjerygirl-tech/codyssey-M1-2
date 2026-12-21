import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { NotificationProvider } from '../src/context/NotificationContext.jsx';
import { RepositoryProvider } from '../src/context/RepositoryContext.jsx';
import { DEFAULT_MEMBERS, localDateString } from '../src/lib/sessions.js';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';

export function createTestStorage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    clear: () => values.clear(),
  };
}

export function validSession(overrides = {}) {
  return {
    playedOn: localDateString(),
    title: 'Splendor',
    mechanisms: ['set-collection'],
    durationMinutes: 60,
    participants: DEFAULT_MEMBERS.map(({ id, name }) => ({ id, name })),
    rounds: [{ id: 'round-1', roundNumber: 1, winnerIds: ['member-joo-yeon'] }],
    memo: '',
    playPhotos: [],
    rulebookImages: [],
    ...overrides,
  };
}

export function renderApp(path = '/', { repository = createMemoryRepository() } = {}) {
  const view = render(
    <RepositoryProvider repository={repository}>
      <NotificationProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes backend="memory" />
        </MemoryRouter>
      </NotificationProvider>
    </RepositoryProvider>,
  );
  return { ...view, repository };
}
