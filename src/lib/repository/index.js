import { createMemoryRepository } from './memoryRepository.js';

export const SIMULATE_KEY = 'boardlog.simulate';

export async function createRepository(config, { storage = null } = {}) {
  if (config.backend === 'memory') {
    return createMemoryRepository({
      storage,
      latencyMs: 350,
      shouldFail: () => {
        try { return storage?.getItem(SIMULATE_KEY) === 'error'; }
        catch { return false; }
      },
    });
  }
  const { createSupabaseRepository } = await import('./supabaseRepository.js');
  return createSupabaseRepository({ url: config.supabaseUrl, anonKey: config.supabaseAnonKey });
}
