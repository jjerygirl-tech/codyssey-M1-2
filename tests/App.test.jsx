import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';
import { deferredRepository, renderApp } from './helpers.jsx';

describe('라우팅', () => {
  it('공통 헤더의 메뉴 4개가 모든 페이지에 있다', async () => {
    renderApp('/about');
    const nav = screen.getByRole('navigation', { name: '주 메뉴' });
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual(['홈', '내 서재', '새 기록', '소개']);
  });

  it('없는 주소는 404 페이지', () => {
    renderApp('/no/such/page');
    expect(screen.getByRole('heading', { name: /404/ })).toBeInTheDocument();
    expect(screen.getByText('「/no/such/page」 주소에는 페이지가 없습니다.')).toBeInTheDocument();
  });

  it('/items/:id 는 주소의 id 로 1건을 불러온다', async () => {
    renderApp('/items/2');
    expect(await screen.findByRole('heading', { name: '데미안' })).toBeInTheDocument();
    expect(screen.getByText('헤르만 헤세')).toBeInTheDocument();
  });

  it('/items/abc 처럼 없는 id 는 「찾을 수 없습니다」', async () => {
    renderApp('/items/abc');
    expect(await screen.findByText('abc번 기록을 찾을 수 없습니다.')).toBeInTheDocument();
  });
});

describe('목록 화면의 로딩·에러·빈 상태', () => {
  it('로딩 중 → 스피너, 실패 → 원문 문구 + 다시 시도', async () => {
    const repo = deferredRepository();
    renderApp('/items', { repository: repo });
    expect(screen.getByRole('status')).toHaveTextContent('목록을 불러오는 중…');
    repo.pending[0].reject(new Error('boom'));
    expect(await screen.findByText('요청에 실패했습니다. 다시 시도하세요.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument();
  });

  it('데이터 0건 → 「표시할 데이터가 없습니다.」', async () => {
    renderApp('/items', { repository: createMemoryRepository({ seed: [] }) });
    expect(await screen.findByText('표시할 데이터가 없습니다.')).toBeInTheDocument();
  });

  it('필터·검색을 바꾸면 보이는 카드가 바뀐다', async () => {
    const user = userEvent.setup();
    renderApp('/items');
    await screen.findByText('4권 표시 중');
    await user.click(screen.getByRole('button', { name: /^읽는 중/ }));
    expect(screen.getByText('1권 표시 중')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^전체/ }));
    await user.type(screen.getByRole('searchbox'), '없는책');
    expect(screen.getByText('조건에 맞는 기록이 없습니다.')).toBeInTheDocument();
  });
});

describe('CRUD 흐름(memory 저장소)', () => {
  it('등록 → 상세로 이동 + 알림 → 수정 → 삭제 → 목록 갱신', async () => {
    const user = userEvent.setup();
    const { repository } = renderApp('/items/new');

    await user.type(screen.getByLabelText(/제목/), '파친코');
    await user.type(screen.getByLabelText(/지은이/), '이민진');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByText('「파친코」 기록을 저장했습니다.')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: '파친코' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: '수정' }));
    const title = await screen.findByLabelText(/제목/);
    expect(title).toHaveValue('파친코');
    await user.clear(title);
    await user.type(title, '파친코 1');
    await user.click(screen.getByRole('button', { name: '수정 저장' }));
    expect(await screen.findByRole('heading', { name: '파친코 1' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '삭제' }));
    await user.click(within(screen.getByRole('group', { name: /삭제할까요/ })).getByRole('button', { name: '삭제' }));
    expect(await screen.findByText('「파친코 1」 기록을 삭제했습니다.')).toBeInTheDocument();
    expect(await screen.findByText('4권 표시 중')).toBeInTheDocument();
    expect(await repository.list()).toHaveLength(4);
  });

  it('삭제가 실패하면 상세에 남아 실패를 보여 준다', async () => {
    const user = userEvent.setup();
    const repository = createMemoryRepository({ seed: [{ id: 1, title: 'A', author: 'B', status: 'wish', rating: 0, memo: '', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' }], shouldFail: (op) => op === 'remove' });
    renderApp('/items/1', { repository });
    await screen.findByRole('heading', { name: 'A' });
    await user.click(screen.getByRole('button', { name: '삭제' }));
    await user.click(within(screen.getByRole('group', { name: /삭제할까요/ })).getByRole('button', { name: '삭제' }));
    await waitFor(() => expect(screen.getByText(/삭제에 실패했습니다/)).toBeInTheDocument());
    expect(screen.getByRole('heading', { name: 'A' })).toBeInTheDocument();
  });
});
