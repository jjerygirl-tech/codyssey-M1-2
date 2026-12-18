import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import GameForm from '../src/components/GameForm.jsx';
import { EMPTY_GAME } from '../src/lib/games.js';

function setup(props = {}) {
  const onSubmit = vi.fn();
  render(<GameForm initialValues={EMPTY_GAME} onSubmit={onSubmit} submitLabel="저장" {...props} />);
  return { onSubmit, user: userEvent.setup() };
}

describe('GameForm', () => {
  it('빈 제목을 제출하면 필드 오류를 보여 주고 저장하지 않는다', async () => {
    const { onSubmit, user } = setup();
    expect(screen.queryByText('게임 이름을 입력하세요.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(screen.getByText('게임 이름을 입력하세요.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it('controlled 입력과 카드 미리보기를 갱신한다', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/게임 이름/), '아줄');
    expect(screen.getByLabelText(/게임 이름/)).toHaveValue('아줄');
    expect(screen.getByText('2/80')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '아줄' })).toBeInTheDocument();
  });
  it('정상 값을 다듬어 숫자 플레이 시간과 함께 제출한다', async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText(/게임 이름/), '  카탄 ');
    await user.selectOptions(screen.getByLabelText('기록 상태'), 'played');
    await user.click(screen.getByRole('button', { name: '4점' }));
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(onSubmit).toHaveBeenCalledWith({ title: '카탄', category: 'strategy', playerCount: '2–4명', playMinutes: 60, status: 'played', rating: 4, memo: '' });
  });
  it('저장 중에는 버튼과 입력을 비활성화한다', () => {
    setup({ submitting: true });
    expect(screen.getByRole('button', { name: '저장 중…' })).toBeDisabled();
    expect(screen.getByLabelText(/게임 이름/)).toBeDisabled();
  });
  it('저장 요청 실패를 안내한다', () => {
    setup({ submitError: new Error('네트워크 오류') });
    expect(screen.getByRole('alert')).toHaveTextContent('저장하지 못했어요. 네트워크 오류');
  });
});
