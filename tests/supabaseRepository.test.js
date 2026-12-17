import { describe, expect, it } from 'vitest';
import { createSupabaseRepository } from '../src/lib/repository/supabaseRepository.js';

// 실제 Supabase 계정 없이 「supabase-js 가 어떤 HTTP 요청을 보내는지」를 확인한다.
// fetch 를 가짜로 바꿔 요청을 기록하고, 정해 둔 응답을 돌려준다(원격 실측은 README ⏳ 칸).
const URL_BASE = 'https://demo.supabase.co';
const row = {
  id: 7,
  title: '데미안',
  author: '헤르만 헤세',
  status: 'reading',
  rating: 0,
  memo: '',
  created_at: '2026-10-21T00:00:00+00:00',
  updated_at: '2026-10-21T00:00:00+00:00',
};

function fakeServer(reply) {
  const calls = [];
  const fetch = async (input, init = {}) => {
    const request = new Request(input, init);
    const body = init.body ? JSON.parse(init.body) : undefined;
    const call = { method: request.method, url: new URL(request.url), headers: request.headers, body };
    calls.push(call);
    const { status = 200, json = null, throws } = reply(call) ?? {};
    if (throws) throw throws;
    return new Response(json === null ? null : JSON.stringify(json), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  };
  const repo = createSupabaseRepository({ url: URL_BASE, anonKey: 'anon-test-key', fetch });
  return { repo, calls };
}

describe('supabaseRepository — 요청 모양', () => {
  it('list: books 를 created_at·id 내림차순으로 고르고 camelCase 로 바꾼다', async () => {
    const { repo, calls } = fakeServer(() => ({ json: [row] }));
    const books = await repo.list();
    expect(books).toEqual([
      { id: 7, title: '데미안', author: '헤르만 헤세', status: 'reading', rating: 0, memo: '', createdAt: row.created_at, updatedAt: row.updated_at },
    ]);
    const [call] = calls;
    expect(call.method).toBe('GET');
    expect(call.url.pathname).toBe('/rest/v1/books');
    expect(call.url.searchParams.get('order')).toBe('created_at.desc,id.desc');
    expect(call.headers.get('apikey')).toBe('anon-test-key');
  });

  it('get: id=eq.7 로 1건, 없으면 null', async () => {
    const { repo, calls } = fakeServer((call) => ({ json: call.url.searchParams.get('id') === 'eq.7' ? row : null }));
    expect((await repo.get('7')).title).toBe('데미안');
    expect(calls[0].url.searchParams.get('id')).toBe('eq.7');
  });

  it('get: 숫자가 아닌 id 는 서버에 묻지 않고 null', async () => {
    const { repo, calls } = fakeServer(() => ({ json: [] }));
    expect(await repo.get('abc')).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it('create: 다듬은 값을 POST 하고 만든 행을 돌려받는다', async () => {
    const { repo, calls } = fakeServer(() => ({ status: 201, json: row }));
    const created = await repo.create({ title: ' 데미안 ', author: '헤르만 헤세', status: 'reading', rating: 0, memo: '' });
    expect(created.id).toBe(7);
    expect(calls[0].method).toBe('POST');
    expect(calls[0].body).toEqual({ title: '데미안', author: '헤르만 헤세', status: 'reading', rating: 0, memo: '' });
    expect(calls[0].headers.get('prefer')).toMatch(/return=representation/);
  });

  it('create: 검증 실패면 요청을 보내지 않는다', async () => {
    const { repo, calls } = fakeServer(() => ({ json: row }));
    await expect(repo.create({ title: '', author: 'x', status: 'wish', rating: 0 })).rejects.toMatchObject({ kind: 'validation' });
    expect(calls).toHaveLength(0);
  });

  it('update: PATCH ?id=eq.7, 0행이면(RLS 차단 포함) not_found', async () => {
    const { repo, calls } = fakeServer((call) => ({ json: call.url.searchParams.get('id') === 'eq.7' ? [{ ...row, rating: 4, status: 'done' }] : [] }));
    const updated = await repo.update(7, { ...row, status: 'done', rating: 4 });
    expect(updated).toMatchObject({ status: 'done', rating: 4 });
    expect(calls[0].method).toBe('PATCH');
    await expect(repo.update(8, { ...row })).rejects.toMatchObject({ kind: 'not_found' });
  });

  it('remove: DELETE ?id=eq.7, 0행이면 not_found', async () => {
    const { repo, calls } = fakeServer((call) => ({ json: call.url.searchParams.get('id') === 'eq.7' ? [{ id: 7 }] : [] }));
    await expect(repo.remove(7)).resolves.toBeUndefined();
    expect(calls[0].method).toBe('DELETE');
    await expect(repo.remove(8)).rejects.toMatchObject({ kind: 'not_found', message: /권한\(RLS\)/ });
  });
});

describe('supabaseRepository — 실패를 사람이 읽을 말로', () => {
  it('401 → permission', async () => {
    const { repo } = fakeServer(() => ({ status: 401, json: { message: 'Invalid API key' } }));
    await expect(repo.list()).rejects.toMatchObject({ kind: 'permission', message: /권한이 없습니다/ });
  });

  it('RLS 위반(42501) → permission', async () => {
    const { repo } = fakeServer(() => ({
      status: 403,
      json: { code: '42501', message: 'new row violates row-level security policy for table "books"' },
    }));
    await expect(repo.create({ title: 'a', author: 'b', status: 'wish', rating: 0 })).rejects.toMatchObject({ kind: 'permission' });
  });

  it('테이블 없음(PGRST205) → schema.sql 실행 안내', async () => {
    const { repo } = fakeServer(() => ({ status: 404, json: { code: 'PGRST205', message: "Could not find the table 'public.books'" } }));
    await expect(repo.list()).rejects.toMatchObject({ message: /schema\.sql/ });
  });

  // 조회(GET)는 supabase-js 가 1·2·4초 간격으로 3번 재시도한 뒤 실패를 넘긴다 → 재시도 없는 POST 로 확인.
  it('fetch 자체 실패 → network', async () => {
    const { repo, calls } = fakeServer(() => ({ throws: new TypeError('Failed to fetch') }));
    await expect(repo.create({ title: 'a', author: 'b', status: 'wish', rating: 0 })).rejects.toMatchObject({
      kind: 'network',
      message: '네트워크 오류로 서버에 닿지 못했습니다.',
    });
    expect(calls).toHaveLength(1);
  });
});
