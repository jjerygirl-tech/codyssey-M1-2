import { SEED_GAMES } from '../games.js';
import { createMemoryRepository } from './memoryRepository.js';


// memory 모드에서 「요청 실패」 화면을 일부러 보려면 개발자 도구 콘솔에서:
//   localStorage.setItem('playlog.simulate', 'error')   → 모든 요청 실패
//   localStorage.removeItem('playlog.simulate')         → 원래대로
export const SIMULATE_KEY = 'playlog.simulate';

// supabase-js(약 200kB)는 supabase 모드일 때만 따로 내려받는다(dynamic import → 별도 파일로 쪼개짐).
export async function createRepository(config, { storage = null } = {}) {
  if (config.backend === 'memory') {
    return createMemoryRepository({
      seed: SEED_GAMES,
      storage,
      latencyMs: 400, // 로딩 스피너가 눈에 보이도록 원격 요청처럼 조금 늦게 답한다
      shouldFail: () => {
        try {
          return storage?.getItem(SIMULATE_KEY) === 'error';
        } catch {
          return false; // 저장소 읽기가 막힌 브라우저 — 시뮬레이션 스위치는 꺼진 것으로 본다
        }
      },
    });
  }
  const { createSupabaseRepository } = await import('./supabaseRepository.js');
  return createSupabaseRepository({ url: config.supabaseUrl, anonKey: config.supabaseAnonKey });
}
