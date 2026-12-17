import { validateGame } from '../validateGame.js';
import { RepositoryError } from './errors.js';

const copy = (game) => ({ ...game });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createMemoryRepository({ seed = [], storage = null, storageKey = 'playlog.games', latencyMs = 0, shouldFail = () => false, now = () => new Date() } = {}) {
  let games = load();

  function load() {
    try {
      const saved = storage?.getItem(storageKey);
      if (saved !== null && saved !== undefined) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map(copy);
      }
    } catch { /* 잘못된 로컬 기록은 예시 데이터로 시작 */ }
    return seed.map(copy);
  }

  function commit(next) {
    try { storage?.setItem(storageKey, JSON.stringify(next)); }
    catch (cause) { throw new RepositoryError('unknown', '브라우저 저장 공간을 사용할 수 없습니다.', { cause }); }
    games = next;
  }

  async function step(operation) {
    if (latencyMs > 0) await sleep(latencyMs);
    if (shouldFail(operation)) throw new RepositoryError('network', '요청에 실패했습니다. 네트워크 상태를 확인해 주세요.');
    if (storage) games = load();
  }

  function parseId(id) { return /^\d+$/.test(String(id)) ? Number(id) : null; }
  function checked(input) {
    const result = validateGame(input);
    if (!result.valid) throw new RepositoryError('validation', Object.values(result.errors)[0], { details: result.errors });
    return result.value;
  }

  return {
    backend: 'memory',
    async list() { await step('list'); return [...games].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id).map(copy); },
    async get(id) { await step('get'); const key = parseId(id); const game = games.find((entry) => entry.id === key); return game ? copy(game) : null; },
    async create(input) {
      await step('create'); const value = checked(input); const stamp = now().toISOString();
      const game = { id: games.reduce((max, entry) => Math.max(max, entry.id), 0) + 1, ...value, createdAt: stamp, updatedAt: stamp };
      commit([...games, game]); return copy(game);
    },
    async update(id, input) {
      await step('update'); const value = checked(input); const key = parseId(id); const index = games.findIndex((entry) => entry.id === key);
      if (index === -1) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      const game = { ...games[index], ...value, updatedAt: now().toISOString() };
      commit(games.map((entry, i) => i === index ? game : entry)); return copy(game);
    },
    async remove(id) {
      await step('remove'); const key = parseId(id);
      if (!games.some((entry) => entry.id === key)) throw new RepositoryError('not_found', '기록을 찾을 수 없습니다.');
      commit(games.filter((entry) => entry.id !== key));
    },
  };
}
