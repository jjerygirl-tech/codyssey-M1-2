import { createClient } from '@supabase/supabase-js';
import { validateSession } from '../validateSession.js';
import { RepositoryError, fromSupabaseError } from './errors.js';

export const SESSION_TABLE = 'boardlog_sessions';
export const MEMBER_TABLE = 'boardlog_members';
export const IMAGE_BUCKET = 'boardlog-images';
const COLUMNS = 'id,played_on,title,mechanisms,duration_minutes,participants,rounds,memo,play_photo_paths,rulebook_paths,created_at,updated_at';

function cleanInput(input) {
  const result = validateSession(input);
  if (!result.valid) throw new RepositoryError('validation', Object.values(result.errors)[0], { details: result.errors });
  return result.value;
}

function toRow(value, playPhotoPaths, rulebookPaths) {
  return {
    played_on: value.playedOn,
    title: value.title,
    mechanisms: value.mechanisms,
    duration_minutes: value.durationMinutes,
    participants: value.participants,
    rounds: value.rounds,
    memo: value.memo,
    play_photo_paths: playPhotoPaths,
    rulebook_paths: rulebookPaths,
  };
}

function toSession(row, storage) {
  const publicUrl = (path) => storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
  return {
    id: row.id,
    playedOn: row.played_on,
    title: row.title,
    mechanisms: row.mechanisms ?? [],
    durationMinutes: Number(row.duration_minutes),
    participants: row.participants ?? [],
    rounds: row.rounds ?? [],
    memo: row.memo ?? '',
    playPhotos: (row.play_photo_paths ?? []).map((path) => ({ id: path, path, url: publicUrl(path) })),
    rulebookImages: (row.rulebook_paths ?? []).map((path) => ({ id: path, path, url: publicUrl(path) })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function pathsOf(images = []) {
  return images.filter((image) => image.path).map((image) => image.path);
}

export function createSupabaseRepository({ url, anonKey, client, fetch, now = () => Date.now() } = {}) {
  const supabase = client ?? createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false }, ...(fetch ? { global: { fetch } } : {}) });

  async function run(query) {
    let result;
    try { result = await query; } catch (cause) { throw fromSupabaseError(cause, 0); }
    if (result.error) throw fromSupabaseError(result.error, result.status);
    return result.data;
  }

  async function uploadImages(sessionId, kind, images = []) {
    const completed = [];
    const paths = [];
    try {
      for (const image of images) {
        if (image.path) {
          paths.push(image.path);
          continue;
        }
        if (!image.file) continue;
        const extension = image.file.type === 'image/webp' ? 'webp' : 'img';
        const path = `${kind}/${sessionId}/${crypto.randomUUID()}.${extension}`;
        await run(supabase.storage.from(IMAGE_BUCKET).upload(path, image.file, { contentType: image.file.type, upsert: false }));
        completed.push(path);
        paths.push(path);
      }
      return { paths, completed };
    } catch (error) {
      if (completed.length) await supabase.storage.from(IMAGE_BUCKET).remove(completed).catch(() => {});
      throw error;
    }
  }

  async function cleanup(paths) {
    if (!paths?.length) return;
    const { error } = await supabase.storage.from(IMAGE_BUCKET).remove(paths);
    if (error) console.warn('보드로그 이미지 정리 실패', error.message);
  }

  return {
    backend: 'supabase',
    async list() {
      const rows = await run(supabase.from(SESSION_TABLE).select(COLUMNS).order('played_on', { ascending: false }).order('created_at', { ascending: false }));
      return rows.map((row) => toSession(row, supabase.storage));
    },
    async get(id) {
      const row = await run(supabase.from(SESSION_TABLE).select(COLUMNS).eq('id', id).maybeSingle());
      return row ? toSession(row, supabase.storage) : null;
    },
    async listMembers() {
      return run(supabase.from(MEMBER_TABLE).select('id,name,created_at').order('created_at').order('id')).then((rows) => rows.map((row) => ({ id: row.id, name: row.name, createdAt: row.created_at })));
    },
    async addMember(name) {
      const trimmed = String(name ?? '').trim();
      if (!trimmed || trimmed.length > 40) throw new RepositoryError('validation', '참여자 이름은 1~40자로 입력하세요.');
      const row = await run(supabase.from(MEMBER_TABLE).insert({ name: trimmed }).select('id,name,created_at').single());
      return { id: row.id, name: row.name, createdAt: row.created_at };
    },
    async create(input) {
      const value = cleanInput(input);
      const id = crypto.randomUUID();
      let play;
      let rules;
      try {
        play = await uploadImages(id, 'play', value.playPhotos);
        rules = await uploadImages(id, 'rulebook', value.rulebookImages);
        const row = await run(supabase.from(SESSION_TABLE).insert({ id, ...toRow(value, play.paths, rules.paths) }).select(COLUMNS).single());
        return toSession(row, supabase.storage);
      } catch (error) {
        await cleanup([...play.completed, ...(rules?.completed ?? [])]);
        throw error;
      }
    },
    async update(id, input) {
      const value = cleanInput(input);
      const existing = await run(supabase.from(SESSION_TABLE).select('play_photo_paths,rulebook_paths').eq('id', id).maybeSingle());
      if (!existing) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      let play;
      let rules;
      try {
        play = await uploadImages(id, 'play', value.playPhotos);
        rules = await uploadImages(id, 'rulebook', value.rulebookImages);
        const row = await run(supabase.from(SESSION_TABLE).update(toRow(value, play.paths, rules.paths)).eq('id', id).select(COLUMNS).maybeSingle());
        if (!row) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
        await cleanup([
          ...(existing.play_photo_paths ?? []).filter((path) => !play.paths.includes(path)),
          ...(existing.rulebook_paths ?? []).filter((path) => !rules.paths.includes(path)),
        ]);
        return toSession(row, supabase.storage);
      } catch (error) {
        await cleanup([...play.completed, ...(rules?.completed ?? [])]);
        throw error;
      }
    },
    async remove(id) {
      const existing = await run(supabase.from(SESSION_TABLE).select('play_photo_paths,rulebook_paths').eq('id', id).maybeSingle());
      if (!existing) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      const rows = await run(supabase.from(SESSION_TABLE).delete().eq('id', id).select('id'));
      if (!rows?.length) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      await cleanup([...(existing.play_photo_paths ?? []), ...(existing.rulebook_paths ?? [])]);
    },
  };
}
