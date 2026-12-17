import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import BookForm from '../src/components/BookForm.jsx';
import { EMPTY_BOOK } from '../src/lib/books.js';

function setup(props = {}) {
  const onSubmit = vi.fn();
  render(<BookForm initialValues={EMPTY_BOOK} onSubmit={onSubmit} submitLabel="저장" {...props} />);
  return { onSubmit, user: userEvent.setup() };
}

describe('BookForm', () => {
  it('처음엔 오류를 숨기고, 빈 채로 제출하면 필드 옆에 오류를 띄우고 onSubmit 을 부르지 않는다', async () => {
    const { onSubmit, user } = setup();
    expect(screen.queryByText('제목을 입력하세요.')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(screen.getByText('제목을 입력하세요.')).toBeInTheDocument();
    expect(screen.getByText('지은이를 입력하세요.')).toBeInTheDocument();
    expect(screen.getByText(/2개 항목에 문제가 있습니다/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('controlled input: 친 글자가 state 를 거쳐 칸·글자수·미리보기에 바로 나온다', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText(/제목/), '데미안');
    expect(screen.getByLabelText(/제목/)).toHaveValue('데미안');
    expect(screen.getByText('3/100')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '데미안' })).toBeInTheDocument(); // 미리보기 카드
  });

  it('다 읽음인데 별점이 없으면 막고, 별을 누르면 통과해 다듬은 값을 넘긴다', async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText(/제목/), '  어린 왕자 ');
    await user.type(screen.getByLabelText(/지은이/), '생텍쥐페리');
    await user.selectOptions(screen.getByLabelText('읽기 상태'), 'done');
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(screen.getByText('다 읽은 책은 별점(1~5)을 골라 주세요.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: '4점' }));
    await user.click(screen.getByRole('button', { name: '저장' }));
    expect(onSubmit).toHaveBeenCalledWith({ title: '어린 왕자', author: '생텍쥐페리', status: 'done', rating: 4, memo: '' });
  });

  it('제출 중이면 버튼이 「저장 중…」으로 바뀌고 비활성화된다', () => {
    setup({ submitting: true });
    expect(screen.getByRole('button', { name: '저장 중…' })).toBeDisabled();
    expect(screen.getByLabelText(/제목/)).toBeDisabled();
  });

  it('요청 실패를 폼 위에 보여 준다', () => {
    setup({ submitError: new Error('네트워크 오류로 서버에 닿지 못했습니다.') });
    expect(screen.getByRole('alert')).toHaveTextContent('저장에 실패했습니다. 네트워크 오류로 서버에 닿지 못했습니다.');
  });
});
