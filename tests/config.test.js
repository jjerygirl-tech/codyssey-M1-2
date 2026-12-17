import { describe, expect, it } from 'vitest';
import { buildEnvProblems, readConfig } from '../src/lib/config.js';

const GOOD = {
  VITE_DATA_BACKEND: 'supabase',
  VITE_SUPABASE_URL: 'https://abcd1234.supabase.co',
  VITE_SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiJ9.test.sig',
};

describe('readConfig — 환경변수 해석', () => {
  it('값이 다 있으면 문제 0건', () => {
    expect(readConfig(GOOD)).toMatchObject({ backend: 'supabase', problems: [] });
  });

  it('백엔드를 안 적으면 supabase 로 보고, URL·키 누락을 둘 다 알려 준다', () => {
    const { backend, problems } = readConfig({});
    expect(backend).toBe('supabase');
    expect(problems).toEqual(['VITE_SUPABASE_URL 이 비어 있습니다.', 'VITE_SUPABASE_ANON_KEY 가 비어 있습니다.']);
  });

  it('.env.example 의 자리표시를 그대로 두면 실패한다', () => {
    const { problems } = readConfig({
      VITE_SUPABASE_URL: 'https://<프로젝트-ref>.supabase.co',
      VITE_SUPABASE_ANON_KEY: '<anon public key>',
    });
    expect(problems).toHaveLength(2);
  });

  it('memory 모드는 Supabase 값이 없어도 된다', () => {
    expect(readConfig({ VITE_DATA_BACKEND: 'memory' }).problems).toEqual([]);
  });

  it('모르는 백엔드 이름은 거부한다', () => {
    expect(readConfig({ VITE_DATA_BACKEND: 'firebase' }).problems[0]).toMatch(/supabase 또는 memory/);
  });
});

describe('buildEnvProblems — 빌드 관문', () => {
  it('production 빌드는 supabase 설정이 완전해야 통과', () => {
    expect(buildEnvProblems(GOOD, 'production')).toEqual([]);
    expect(buildEnvProblems({}, 'production')).toHaveLength(2);
  });

  it('production 빌드에 memory 백엔드를 쓰면 막는다', () => {
    expect(buildEnvProblems({ VITE_DATA_BACKEND: 'memory' }, 'production')[0]).toMatch(/memory 백엔드를 쓸 수 없습니다/);
  });

  it('memory 모드 빌드(npm run build:memory)는 통과', () => {
    expect(buildEnvProblems({ VITE_DATA_BACKEND: 'memory' }, 'memory')).toEqual([]);
  });
});
