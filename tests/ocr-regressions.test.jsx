// OCR 코드 리뷰 지적을 재현한 테스트 — 고치기 전에는 실패했고, 고친 뒤 통과한다.
import { act, render, renderHook, screen } from '@testing-library/react';
import { RepositoryProvider } from '../src/context/RepositoryContext.jsx';
import { describe, expect, it } from 'vitest';
import RatingStars from '../src/components/RatingStars.jsx';
import SelectField from '../src/components/SelectField.jsx';
import { useItemDetail } from '../src/hooks/useItemDetail.js';
import { SEED_GAMES } from '../src/lib/games.js';
import { readConfig } from '../src/lib/config.js';
import { createRepository } from '../src/lib/repository/index.js';
import { createMemoryRepository } from '../src/lib/repository/memoryRepository.js';
import { deferredRepository, wrapperWith } from './helpers.jsx';

const game = { title: '카탄', category: 'strategy', playerCount: '3~4명', playMinutes: 90, status: 'owned', rating: 0, memo: '' };

describe('OCR #4 — getItem 이 예외를 던지는 storage', () => {
  it('실패 시뮬레이션 스위치를 읽다 터져도 memory 저장소는 동작한다', async () => {
    const throwing = {
      getItem() {
        throw new Error('SecurityError');
      },
      setItem() {
        throw new Error('SecurityError');
      },
    };
    const repo = await createRepository({ backend: 'memory' }, { storage: throwing });
    await expect(repo.list()).resolves.toHaveLength(4);
  });
});

describe('OCR #8 — 포트가 숫자가 아닌 URL', () => {
  it('https://x.supabase.co:abc 는 설정 오류', () => {
    const { problems } = readConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co:abc', VITE_SUPABASE_ANON_KEY: 'k' });
    expect(problems).toEqual(['VITE_SUPABASE_URL 이 https://xxxx.supabase.co 형태의 주소가 아닙니다.']);
  });

  it('경로·쿼리가 붙은 주소도 거부, 끝의 / 하나는 허용', () => {
    expect(readConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co/rest/v1', VITE_SUPABASE_ANON_KEY: 'k' }).problems).toHaveLength(1);
    expect(readConfig({ VITE_SUPABASE_URL: 'https://x.supabase.co/', VITE_SUPABASE_ANON_KEY: 'k' }).problems).toEqual([]);
    expect(readConfig({ VITE_SUPABASE_URL: 'http://localhost:54321', VITE_SUPABASE_ANON_KEY: 'k' }).problems).toEqual([]);
  });
});

describe('OCR #9 — localStorage 쓰기 실패(용량 초과 등)', () => {
  it('성공한 척하지 않고 실패를 알리며, 메모리 상태도 바꾸지 않는다', async () => {
    const data = new Map();
    const quotaFull = {
      getItem: (key) => (data.has(key) ? data.get(key) : null),
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    const repo = createMemoryRepository({ seed: SEED_GAMES, storage: quotaFull });
    await expect(repo.create(game)).rejects.toMatchObject({ kind: 'unknown', message: /저장 공간/ });
    expect(await repo.list()).toHaveLength(4);
  });
});

describe('OCR #10 — id 가 바뀐 직후 옛 기록이 「성공」으로 보이는 렌더', () => {
  it('어떤 렌더에서도 지금 id 와 다른 기록을 success 로 내보내지 않는다', async () => {
    const repo = deferredRepository();
    const seen = [];
    const { rerender } = renderHook(
      ({ id }) => {
        const state = useItemDetail(id);
        seen.push({ id, status: state.status, itemId: state.item?.id });
        return state;
      },
      { wrapper: wrapperWith(repo), initialProps: { id: '1' } },
    );
    await act(async () => repo.pending[0].resolve({ ...SEED_GAMES[0] }));
    expect(seen.at(-1)).toEqual({ id: '1', status: 'success', itemId: 1 });

    rerender({ id: '2' });
    const stale = seen.filter((s) => s.id === '2' && s.status === 'success' && s.itemId !== 2);
    expect(stale).toEqual([]);
    expect(seen.at(-1)).toMatchObject({ id: '2', status: 'loading' });
  });
});

describe('OCR #6·#11 — 보조기술용 이름·오류 연결', () => {
  it('SelectField 오류가 select 에 aria-invalid·aria-describedby 로 연결된다', () => {
    render(<SelectField label="기록 상태" name="status" value="x" onChange={() => {}} options={[{ value: 'x', label: 'X' }]} error="기록 상태를 선택하세요." />);
    const select = screen.getByLabelText('기록 상태');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('기록 상태를 선택하세요.');
  });

  it('읽기 전용 별점은 img 역할 + 이름(「별점 4점」)을 가진다', () => {
    render(<RatingStars value={4} />);
    expect(screen.getByRole('img', { name: '별점 4점' })).toBeInTheDocument();
  });
});

// ── 2차 리뷰 ──────────────────────────────────────────────────────────
describe('OCR 2차 — 끝에 ? · # 만 붙은 URL', () => {
  it('https://x.supabase.co? 와 https://x.supabase.co# 는 설정 오류', () => {
    for (const url of ['https://x.supabase.co?', 'https://x.supabase.co#', 'https://x.supabase.co/?']) {
      expect(readConfig({ VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: 'k' }).problems).toHaveLength(1);
    }
  });
});

describe('OCR 2차 — 저장소가 바뀐 직후 옛 저장소의 기록', () => {
  it('repository 가 바뀐 첫 렌더부터 loading(옛 저장소 기록을 success 로 내보내지 않음)', async () => {
    const first = deferredRepository();
    const second = deferredRepository();
    const seen = [];
    function Probe() {
      const state = useItemDetail('1');
      seen.push({ status: state.status, title: state.item?.title });
      return null;
    }
    const { rerender } = render(
      <RepositoryProvider repository={first}>
        <Probe />
      </RepositoryProvider>,
    );
    await act(async () => first.pending[0].resolve({ ...SEED_GAMES[0] }));
    expect(seen.at(-1)).toEqual({ status: 'success', title: '스플렌더' });

    const before = seen.length;
    rerender(
      <RepositoryProvider repository={second}>
        <Probe />
      </RepositoryProvider>,
    );
    expect(seen.slice(before).every((s) => s.status === 'loading')).toBe(true);
    await act(async () => second.pending[0].resolve({ ...SEED_GAMES[0], title: '다른 게임' }));
    expect(seen.at(-1)).toEqual({ status: 'success', title: '다른 게임' });
  });
});
