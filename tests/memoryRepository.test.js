import { describe, expect, it } from 'vitest';
import { SEED_BOOKS } from '../src/lib/books.js';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';

const input = { title: '파친코', author: '이민진', status: 'wish', rating: 0, memo: '' };
const fixedNow = () => new Date('2026-10-21T00:00:00.000Z');

describe('memoryRepository — 개발·테스트용 저장소', () => {
  it('list 는 최신 생성 순, get 은 숫자·문자 id 둘 다 받는다', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    const titles = (await repo.list()).map((b) => b.title);
    expect(titles).toEqual(['이기적 유전자', '코스모스', '데미안', '어린 왕자']);
    expect((await repo.get('2')).title).toBe('데미안');
    expect(await repo.get(2)).toMatchObject({ id: 2 });
  });

  it('없는 id·숫자가 아닌 id 는 null', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    expect(await repo.get(999)).toBeNull();
    expect(await repo.get('abc')).toBeNull();
  });

  it('create → update → remove 한 바퀴', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS, now: fixedNow });
    const created = await repo.create(input);
    expect(created).toMatchObject({ id: 5, title: '파친코', createdAt: '2026-10-21T00:00:00.000Z' });

    const updated = await repo.update(created.id, { ...input, status: 'done', rating: 5 });
    expect(updated).toMatchObject({ id: 5, status: 'done', rating: 5 });
    expect((await repo.get(5)).rating).toBe(5);

    await repo.remove(5);
    expect(await repo.get(5)).toBeNull();
    expect(await repo.list()).toHaveLength(4);
  });

  it('검증에 걸리는 값은 저장하지 않는다', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    await expect(repo.create({ ...input, title: '' })).rejects.toMatchObject({ kind: 'validation', message: '제목을 입력하세요.' });
    expect(await repo.list()).toHaveLength(4);
  });

  it('없는 기록 수정·삭제는 not_found', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    await expect(repo.update(99, input)).rejects.toMatchObject({ kind: 'not_found' });
    await expect(repo.remove(99)).rejects.toMatchObject({ kind: 'not_found' });
  });

  it('돌려준 객체를 고쳐도 저장소 안 데이터는 그대로', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS });
    const [first] = await repo.list();
    first.title = '바뀜';
    expect((await repo.get(first.id)).title).toBe('이기적 유전자');
  });

  it('storage 에 저장해 새 저장소(=새로고침)에서도 이어진다', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS, storage: window.localStorage });
    await repo.create(input);
    const again = createMemoryRepository({ seed: SEED_BOOKS, storage: window.localStorage });
    expect((await again.list()).map((b) => b.title)).toContain('파친코');
  });

  it('깨진 저장값은 seed 로 되돌린다', async () => {
    window.localStorage.setItem('booklog.books', '{깨짐');
    const repo = createMemoryRepository({ seed: SEED_BOOKS, storage: window.localStorage });
    expect(await repo.list()).toHaveLength(4);
  });

  it('shouldFail 이 참이면 network 오류(실패 화면 확인용)', async () => {
    const repo = createMemoryRepository({ seed: SEED_BOOKS, shouldFail: (op) => op === 'list' });
    await expect(repo.list()).rejects.toMatchObject({ kind: 'network' });
    expect(await repo.get(1)).not.toBeNull();
  });
});
