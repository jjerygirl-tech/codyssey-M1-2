import { DEFAULT_MEMBERS } from '../sessions.js';
import { fileAsDataUrl } from '../images.js';
import { validateSession } from '../validateSession.js';
import { RepositoryError } from './errors.js';

const SESSION_KEY = 'boardlog.sessions.v1';
const MEMBER_KEY = 'boardlog.members.v1';
const copy = (value) => structuredClone(value);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createMemoryRepository({ storage = null, latencyMs = 0, shouldFail = () => false, now = () => new Date() } = {}) {
  let sessions = read(SESSION_KEY, []);
  let members = read(MEMBER_KEY, DEFAULT_MEMBERS);

  function read(key, fallback) {
    try {
      const saved = storage?.getItem(key);
      const parsed = saved ? JSON.parse(saved) : fallback;
      return Array.isArray(parsed) ? copy(parsed) : copy(fallback);
    } catch {
      return copy(fallback);
    }
  }

  function save(key, value) {
    try {
      storage?.setItem(key, JSON.stringify(value));
    } catch (cause) {
      throw new RepositoryError('unknown', '브라우저 저장 공간이 부족합니다. 이미지 수를 줄여 주세요.', { cause });
    }
  }

  async function step(operation) {
    if (latencyMs) await pause(latencyMs);
    if (shouldFail(operation)) throw new RepositoryError('network', '요청에 실패했습니다. 네트워크 상태를 확인해 주세요.');
    if (storage) {
      sessions = read(SESSION_KEY, []);
      members = read(MEMBER_KEY, DEFAULT_MEMBERS);
    }
  }

  async function normalize(input) {
    const result = validateSession(input);
    if (!result.valid) throw new RepositoryError('validation', Object.values(result.errors)[0], { details: result.errors });
    const data = copy(result.value);
    for (const key of ['playPhotos', 'rulebookImages']) {
      data[key] = await Promise.all(data[key].map(async (image) => image.file
        ? { id: image.id, url: await fileAsDataUrl(image.file), name: image.name ?? image.file.name }
        : { id: image.id, url: image.url, name: image.name }));
    }
    return data;
  }

  function persist(next) {
    save(SESSION_KEY, next);
    sessions = next;
  }

  return {
    backend: 'memory',
    async list() {
      await step('list');
      return copy([...sessions].sort((a, b) => b.playedOn.localeCompare(a.playedOn) || b.createdAt.localeCompare(a.createdAt)));
    },
    async get(id) {
      await step('get');
      const session = sessions.find((entry) => String(entry.id) === String(id));
      return session ? copy(session) : null;
    },
    async listMembers() {
      await step('listMembers');
      return copy([...members].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)));
    },
    async addMember(name) {
      await step('addMember');
      const trimmed = String(name ?? '').trim();
      if (!trimmed || trimmed.length > 40) throw new RepositoryError('validation', '참여자 이름은 1~40자로 입력하세요.');
      const member = { id: `member-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: trimmed, createdAt: now().toISOString() };
      const next = [...members, member];
      save(MEMBER_KEY, next);
      members = next;
      return copy(member);
    },
    async create(input) {
      await step('create');
      const value = await normalize(input);
      const stamp = now().toISOString();
      const id = `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const created = { id, ...value, createdAt: stamp, updatedAt: stamp };
      persist([...sessions, created]);
      return copy(created);
    },
    async update(id, input) {
      await step('update');
      const index = sessions.findIndex((entry) => String(entry.id) === String(id));
      if (index < 0) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      const value = await normalize(input);
      const updated = { ...sessions[index], ...value, updatedAt: now().toISOString() };
      persist(sessions.map((entry, position) => position === index ? updated : entry));
      return copy(updated);
    },
    async remove(id) {
      await step('remove');
      if (!sessions.some((entry) => String(entry.id) === String(id))) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      persist(sessions.filter((entry) => String(entry.id) !== String(id)));
    },
  };
}
