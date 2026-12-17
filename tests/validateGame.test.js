import { describe, expect, it } from 'vitest';
import { validateBook } from '../src/lib/validateBook.js';

const ok = { title: '데미안', author: '헤르만 헤세', status: 'reading', rating: 0, memo: '' };

describe('validateBook — 폼 검증 규칙', () => {
  it('정상 값은 통과하고 앞뒤 공백을 다듬는다', () => {
    const result = validateBook({ ...ok, title: '  데미안  ' });
    expect(result.valid).toBe(true);
    expect(result.value.title).toBe('데미안');
  });

  it('제목·지은이가 비면(공백만 있어도) 필수값 오류', () => {
    const { valid, errors } = validateBook({ ...ok, title: '   ', author: '' });
    expect(valid).toBe(false);
    expect(errors).toEqual({ title: '제목을 입력하세요.', author: '지은이를 입력하세요.' });
  });

  it('길이 제한을 넘으면 오류', () => {
    const { errors } = validateBook({ ...ok, title: 'a'.repeat(101), author: 'b'.repeat(51), memo: 'c'.repeat(1001) });
    expect(errors.title).toMatch(/100자/);
    expect(errors.author).toMatch(/50자/);
    expect(errors.memo).toMatch(/1000자/);
  });

  it('다 읽은 책은 별점 1~5 가 필요하다', () => {
    expect(validateBook({ ...ok, status: 'done', rating: 0 }).errors.rating).toBe('다 읽은 책은 별점(1~5)을 골라 주세요.');
    expect(validateBook({ ...ok, status: 'done', rating: 3 }).valid).toBe(true);
  });

  it('모르는 상태·범위 밖 별점은 거부', () => {
    const { errors } = validateBook({ ...ok, status: 'lost', rating: 9 });
    expect(errors.status).toBe('읽기 상태를 고르세요.');
    expect(errors.rating).toMatch(/0~5/);
  });
});
