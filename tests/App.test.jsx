import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';
import { renderApp, validSession } from './helpers.jsx';

describe('Boardlog routes and record flow', () => {
  it('renders shared navigation and a Not Found page for unknown routes', async () => {
    renderApp('/missing-route');
    expect(await screen.findByRole('heading', { name: '이 주소엔 기록이 없어요.' })).toBeInTheDocument();
    expect(within(screen.getByRole('navigation')).getAllByRole('link').length).toBeGreaterThanOrEqual(4);
  });

  it('creates a session through the form and opens its detail page', async () => {
    const user = userEvent.setup();
    const { repository } = renderApp('/records/new');

    await screen.findByRole('heading', { name: /모임 기록하기/ });
    await user.type(screen.getByLabelText(/게임 이름/), 'Splendor');
    await user.type(screen.getByLabelText(/총 진행시간/), '60');
    await user.click(screen.getByRole('checkbox', { name: '세트 수집' }));
    await user.click(screen.getByRole('button', { name: /기록 저장/ }));

    expect(await screen.findByRole('heading', { name: 'Splendor' })).toBeInTheDocument();
    expect((await repository.list()).map(({ title }) => title)).toEqual(['Splendor']);
  });

  it('renders saved sessions in date groups without a date-format error', async () => {
    const repository = createMemoryRepository();
    await repository.create(validSession({ playedOn: '2026-12-20' }));
    renderApp('/records', { repository });

    expect(await screen.findByText('2026년 12월 20일 일')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Splendor/ })).toBeInTheDocument();
  });

  it('edits and deletes a session through the routed screens', async () => {
    const user = userEvent.setup();
    const repository = createMemoryRepository();
    const session = await repository.create(validSession());
    renderApp(`/records/${session.id}`, { repository });

    await user.click(await screen.findByRole('link', { name: /수정/ }));
    const title = await screen.findByLabelText(/게임 이름/);
    await user.clear(title);
    await user.type(title, 'Azul');
    await user.click(screen.getByRole('button', { name: /저장/ }));
    expect(await screen.findByRole('heading', { name: 'Azul' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '삭제' }));
    await user.click(screen.getByRole('button', { name: '기록 삭제' }));
    expect(await screen.findByRole('heading', { name: /모임 기록/ })).toBeInTheDocument();
    expect(await repository.list()).toHaveLength(0);
  });
});
