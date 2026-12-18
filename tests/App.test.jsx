import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';
import { SEED_GAMES } from '../src/lib/games.js';
import { renderApp } from './helpers.jsx';

describe('PLAYLOG 화면', () => {
  it('공통 메뉴와 404 화면을 렌더링한다', () => {
    renderApp('/no/such/page');
    expect(within(screen.getByRole('navigation', { name: '주 메뉴' })).getAllByRole('link')).toHaveLength(4);
    expect(screen.getByRole('heading', { name: /404/ })).toBeInTheDocument();
  });

  it('목록에서 상태를 거르고 이름을 검색한다', async () => {
    const user = userEvent.setup();
    renderApp('/items');
    expect(await screen.findByText('4개 기록')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^플레이 완료/ }));
    expect(screen.getByText('1개 기록')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '아줄' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^전체/ }));
    await user.type(screen.getByRole('searchbox'), '없는 게임');
    expect(screen.getByText('조건에 맞는 기록이 없어요.')).toBeInTheDocument();
  });

  it('새 게임 기록을 등록하고 상세 화면에서 확인한다', async () => {
    const user = userEvent.setup();
    const { repository } = renderApp('/items/new', { repository: createMemoryRepository({ seed: SEED_GAMES }) });
    await user.type(screen.getByLabelText(/게임 이름/), '카탄');
    await user.click(screen.getByRole('button', { name: '기록 저장' }));
    expect(await screen.findByText('카탄 기록을 저장했어요.')).toBeInTheDocument();
    expect(await repository.get(5)).toMatchObject({ title: '카탄' });
  });
});
