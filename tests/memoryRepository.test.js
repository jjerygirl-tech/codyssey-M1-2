import { describe, expect, it } from 'vitest';
import { SEED_GAMES } from '../src/lib/games.js';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';

const input = { title: '카탄', category: 'strategy', playerCount: '3~4명', playMinutes: 90, status: 'owned', rating: 0, memo: '' };
const fixedNow = () => new Date('2026-10-21T00:00:00.000Z');

describe('memoryRepository', () => {
  it('목록을 최신 생성 순으로 돌려주고 id 조회를 지원한다', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES });
    expect((await repo.list()).map((game) => game.title)).toEqual(['코드네임', '더 크루', '아줄', '스플렌더']);
    expect((await repo.get('2')).title).toBe('아줄');
    expect(await repo.get(2)).toMatchObject({ id: 2 });
  });
  it('없는 id 는 null', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES });
    expect(await repo.get(999)).toBeNull();
    expect(await repo.get('abc')).toBeNull();
  });
  it('등록·수정·삭제를 처리한다', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES, now: fixedNow });
    const created = await repo.create(input);
    expect(created).toMatchObject({ id: 5, title: '카탄', createdAt: '2026-10-21T00:00:00.000Z' });
    const updated = await repo.update(5, { ...input, status: 'played', rating: 5 });
    expect(updated).toMatchObject({ id: 5, status: 'played', rating: 5 });
    await repo.remove(5);
    expect(await repo.get(5)).toBeNull();
    expect(await repo.list()).toHaveLength(4);
  });
  it('잘못된 값은 저장하지 않는다', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES });
    await expect(repo.create({ ...input, title: '' })).rejects.toMatchObject({ kind: 'validation', message: '게임 이름을 입력하세요.' });
    expect(await repo.list()).toHaveLength(4);
  });
  it('없는 기록 수정·삭제는 not_found', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES });
    await expect(repo.update(99, input)).rejects.toMatchObject({ kind: 'not_found' });
    await expect(repo.remove(99)).rejects.toMatchObject({ kind: 'not_found' });
  });
  it('localStorage 에 저장하고 깨진 값은 seed 로 복구한다', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES, storage: window.localStorage });
    await repo.create(input);
    const again = createMemoryRepository({ seed: SEED_GAMES, storage: window.localStorage });
    expect((await again.list()).map((game) => game.title)).toContain('카탄');
    window.localStorage.setItem('playlog.games', '{깨짐');
    const recovered = createMemoryRepository({ seed: SEED_GAMES, storage: window.localStorage });
    expect(await recovered.list()).toHaveLength(4);
  });
  it('서버 요청 실패를 network 오류로 돌린다', async () => {
    const repo = createMemoryRepository({ seed: SEED_GAMES, shouldFail: (op) => op === 'list' });
    await expect(repo.list()).rejects.toMatchObject({ kind: 'network' });
  });
});
