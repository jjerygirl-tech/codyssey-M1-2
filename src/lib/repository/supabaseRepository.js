import { createClient } from '@supabase/supabase-js';
import { validateGame } from '../validateGame.js';
import { RepositoryError, fromSupabaseError } from './errors.js';

export const TABLE = 'games';
export const COLUMNS = 'id,title,category,player_count,play_minutes,status,rating,memo,created_at,updated_at';

export function toGame(row) {
  return { id: Number(row.id), title: row.title, category: row.category, playerCount: row.player_count, playMinutes: Number(row.play_minutes), status: row.status, rating: Number(row.rating ?? 0), memo: row.memo ?? '', createdAt: row.created_at, updatedAt: row.updated_at };
}

function toRow(input) {
  const result = validateGame(input);
  if (!result.valid) throw new RepositoryError('validation', Object.values(result.errors)[0], { details: result.errors });
  const { title, category, playerCount, playMinutes, status, rating, memo } = result.value;
  return { title, category, player_count: playerCount, play_minutes: playMinutes, status, rating, memo };
}

const isId = (id) => /^\d+$/.test(String(id));

export function createSupabaseRepository({ url, anonKey, client, fetch } = {}) {
  const supabase = client ?? createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false }, ...(fetch ? { global: { fetch } } : {}) });
  async function run(query) {
    let result;
    try { result = await query; } catch (cause) { throw fromSupabaseError(cause, 0); }
    if (result.error) throw fromSupabaseError(result.error, result.status);
    return result.data;
  }
  return {
    backend: 'supabase',
    async list() { const rows = await run(supabase.from(TABLE).select(COLUMNS).order('created_at', { ascending: false }).order('id', { ascending: false })); return rows.map(toGame); },
    async get(id) { if (!isId(id)) return null; const row = await run(supabase.from(TABLE).select(COLUMNS).eq('id', id).maybeSingle()); return row ? toGame(row) : null; },
    async create(input) { return toGame(await run(supabase.from(TABLE).insert(toRow(input)).select(COLUMNS).single())); },
    async update(id, input) {
      if (!isId(id)) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      const rows = await run(supabase.from(TABLE).update(toRow(input)).eq('id', id).select(COLUMNS));
      if (!rows.length) throw new RepositoryError('not_found', '기록이 없거나 수정 권한이 없습니다.');
      return toGame(rows[0]);
    },
    async remove(id) {
      if (!isId(id)) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      const rows = await run(supabase.from(TABLE).delete().eq('id', id).select('id'));
      if (!rows.length) throw new RepositoryError('not_found', '기록이 없거나 삭제 권한이 없습니다.');
    },
  };
}
