import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useItemDetail } from '../src/hooks/useItemDetail.js';
import { useItems } from '../src/hooks/useItems.js';
import { SEED_BOOKS } from '../src/lib/books.js';
import { RepositoryError } from '../src/lib/repository/errors.js';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';
import { deferredRepository, wrapperWith } from './helpers.jsx';

describe('useItems', () => {
  it('loading → success, 목록을 채운다', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    const { result } = renderHook(() => useItems(), { wrapper: wrapperWith(repo) });
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.items).toHaveLength(4);
  });

  it('실패하면 error, reload 하면 다시 요청해 회복한다', async () => {
    let fail = true;
    const repo = createMemoryRepository({ seed: SEED_BOOKS, shouldFail: () => fail });
    const { result } = renderHook(() => useItems(), { wrapper: wrapperWith(repo) });
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBeInstanceOf(RepositoryError);

    fail = false;
    act(() => result.current.reload());
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.error).toBeNull();
  });
});

describe('useItemDetail(id)', () => {
  it('있는 id → success, 없는 id → notfound', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    const { result, rerender } = renderHook(({ id }) => useItemDetail(id), {
      wrapper: wrapperWith(repo),
      initialProps: { id: '1' },
    });
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.item.title).toBe('어린 왕자');

    rerender({ id: '999' }); // 의존성 id 가 바뀌면 다시 요청
    await waitFor(() => expect(result.current.status).toBe('notfound'));
    expect(result.current.item).toBeNull();
  });

  it('id 를 빨리 바꾸면 늦게 도착한 옛 응답은 버린다', async () => {
    const repo = deferredRepository();
    const { result, rerender } = renderHook(({ id }) => useItemDetail(id), {
      wrapper: wrapperWith(repo),
      initialProps: { id: '1' },
    });
    rerender({ id: '2' });
    const [first, second] = repo.pending;
    expect([first.args[0], second.args[0]]).toEqual(['1', '2']);

    await act(async () => second.resolve({ ...SEED_BOOKS[1] }));
    await act(async () => first.resolve({ ...SEED_BOOKS[0] })); // 1번 응답이 나중에 도착
    expect(result.current.item.title).toBe('데미안');
  });
});
