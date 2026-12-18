import { describe, expect, it } from 'vitest';
import { createSupabaseRepository } from '../src/lib/repository/supabaseRepository.js';

const URL_BASE = 'https://demo.supabase.co';
const input = { title: '아줄', category: 'abstract', playerCount: '2~4명', playMinutes: 45, status: 'owned', rating: 0, memo: '' };
const row = { id: 7, title: '아줄', category: 'abstract', player_count: '2~4명', play_minutes: 45, status: 'owned', rating: 0, memo: '', created_at: '2026-10-21T00:00:00+00:00', updated_at: '2026-10-21T00:00:00+00:00' };

function fakeServer(reply) {
  const calls = [];
  const fetch = async (input, init = {}) => {
    const request = new Request(input, init);
    const call = { method: request.method, url: new URL(request.url), headers: request.headers, body: init.body ? JSON.parse(init.body) : undefined };
    calls.push(call);
    const { status = 200, json = null, throws } = reply(call) ?? {};
    if (throws) throw throws;
    return new Response(json === null ? null : JSON.stringify(json), { status, headers: { 'content-type': 'application/json' } });
  };
  return { repo: createSupabaseRepository({ url: URL_BASE, anonKey: 'publishable-test-key', fetch }), calls };
}

describe('supabaseRepository', () => {
  it('목록 응답을 camelCase 로 변환하고 최신순을 요청한다', async () => {
    const { repo, calls } = fakeServer(() => ({ json: [row] }));
    expect(await repo.list()).toEqual([{ id: 7, title: '아줄', category: 'abstract', playerCount: '2~4명', playMinutes: 45, status: 'owned', rating: 0, memo: '', createdAt: row.created_at, updatedAt: row.updated_at }]);
    expect(calls[0].url.pathname).toBe('/rest/v1/games');
    expect(calls[0].url.searchParams.get('order')).toBe('created_at.desc,id.desc');
  });
  it('id 조회는 단건을 찾고 잘못된 id 는 요청하지 않는다', async () => {
    const { repo, calls } = fakeServer((call) => ({ json: call.url.searchParams.get('id') === 'eq.7' ? row : null }));
    expect((await repo.get('7')).title).toBe('아줄');
    expect(await repo.get('abc')).toBeNull();
    expect(calls).toHaveLength(1);
  });
  it('생성은 검증된 snake_case 데이터를 보내고 게임을 돌려준다', async () => {
    const { repo, calls } = fakeServer(() => ({ status: 201, json: row }));
    expect((await repo.create({ ...input, title: ' 아줄 ' })).id).toBe(7);
    expect(calls[0].method).toBe('POST');
    expect(calls[0].body).toEqual({ title: '아줄', category: 'abstract', player_count: '2~4명', play_minutes: 45, status: 'owned', rating: 0, memo: '' });
  });
  it('잘못된 값은 요청 전에 거부한다', async () => {
    const { repo, calls } = fakeServer(() => ({ json: row }));
    await expect(repo.create({ ...input, title: '' })).rejects.toMatchObject({ kind: 'validation' });
    expect(calls).toHaveLength(0);
  });
  it('수정·삭제에서 0행은 not_found 로 처리한다', async () => {
    const { repo } = fakeServer((call) => ({ json: call.method === 'PATCH' && call.url.searchParams.get('id') === 'eq.7' ? [{ ...row, status: 'played', rating: 4 }] : [] }));
    expect(await repo.update(7, { ...input, status: 'played', rating: 4 })).toMatchObject({ status: 'played', rating: 4 });
    await expect(repo.update(8, input)).rejects.toMatchObject({ kind: 'not_found' });
    await expect(repo.remove(8)).rejects.toMatchObject({ kind: 'not_found' });
  });
  it('권한·테이블·네트워크 오류를 구분한다', async () => {
    const denied = fakeServer(() => ({ status: 403, json: { code: '42501', message: 'row-level security policy for table "games"' } }));
    await expect(denied.repo.create(input)).rejects.toMatchObject({ kind: 'permission' });
    const missing = fakeServer(() => ({ status: 404, json: { code: 'PGRST205', message: "Could not find the table 'public.games'" } }));
    await expect(missing.repo.list()).rejects.toMatchObject({ message: /schema\.sql/ });
    const network = fakeServer(() => ({ throws: new TypeError('Failed to fetch') }));
    await expect(network.repo.create(input)).rejects.toMatchObject({ kind: 'network' });
  });
});
