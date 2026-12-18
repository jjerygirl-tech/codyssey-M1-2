import { describe, expect, it } from 'vitest';
import { validateGame } from '../src/lib/validateGame.js';

const validGame = { title: '아줄', category: 'abstract', playerCount: '2~4명', playMinutes: 45, status: 'owned', rating: 0, memo: '' };

describe('validateGame', () => {
  it('정상 값을 통과시키고 제목 공백을 다듬는다', () => {
    const result = validateGame({ ...validGame, title: '  아줄  ' });
    expect(result.valid).toBe(true);
    expect(result.value.title).toBe('아줄');
  });
  it('필수값이 비면 오류를 반환한다', () => {
    const { valid, errors } = validateGame({ ...validGame, title: '  ', category: '', playerCount: '' });
    expect(valid).toBe(false);
    expect(errors.title).toBe('게임 이름을 입력하세요.');
    expect(errors.category).toBe('게임 장르를 선택하세요.');
    expect(errors.playerCount).toBe('플레이 인원 범위를 입력하세요.');
  });
  it('길이 제한과 플레이 시간 범위를 검사한다', () => {
    const { errors } = validateGame({ ...validGame, title: 'x'.repeat(81), playerCount: 'x'.repeat(31), playMinutes: 1000, memo: 'x'.repeat(1001) });
    expect(errors.title).toMatch(/80자/);
    expect(errors.playerCount).toMatch(/30자/);
    expect(errors.playMinutes).toMatch(/1~999/);
    expect(errors.memo).toMatch(/1000자/);
  });
  it('알 수 없는 장르·상태와 범위 밖 별점을 거부한다', () => {
    const { errors } = validateGame({ ...validGame, category: 'unknown', status: 'lost', rating: 9 });
    expect(errors.category).toBe('게임 장르를 선택하세요.');
    expect(errors.status).toBe('보유 상태를 선택하세요.');
    expect(errors.rating).toMatch(/0~5/);
  });
});
