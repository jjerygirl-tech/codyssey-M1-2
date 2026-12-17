import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { NotificationProvider } from '../src/context/NotificationContext.jsx';
import { RepositoryProvider } from '../src/context/RepositoryContext.jsx';
import { SEED_BOOKS } from '../src/lib/books.js';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';

// 테스트용 앱: 실제 라우트 표(AppRoutes)를 MemoryRouter 로 감싸고 memory 저장소를 끼운다.
export function renderApp(path = '/', { repository = createMemoryRepository({ seed: SEED_BOOKS }) } = {}) {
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

export function wrapperWith(repository) {
  return function Wrapper({ children }) {
    return <RepositoryProvider repository={repository}>{children}</RepositoryProvider>;
  };
}

// 손으로 답을 정할 수 있는 저장소(응답 순서·실패를 테스트가 쥔다)
export function deferredRepository() {
  const pending = [];
  const call = (op) => (...args) =>
    new Promise((resolve, reject) => {
      pending.push({ op, args, resolve, reject });
    });
  return {
    backend: 'test',
    pending,
    list: call('list'),
    get: call('get'),
    create: call('create'),
    update: call('update'),
    remove: call('remove'),
  };
}
