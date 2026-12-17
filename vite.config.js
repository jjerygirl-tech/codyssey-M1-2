import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { buildEnvProblems } from './src/lib/config.js';

export default defineConfig(({ command, mode }) => {
  // loadEnv 는 .env* 파일과 process.env(=GitHub Actions secrets 주입분)를 함께 읽는다.
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), MODE: mode };

  if (command === 'build') {
    const problems = buildEnvProblems(env, mode);
    if (problems.length > 0) {
      throw new Error(
        `[env 체크] 빌드를 중단합니다(mode=${mode}).\n- ${problems.join('\n- ')}\n` +
          'README 「배포」 절의 체크리스트를 확인하세요.',
      );
    }
  }

  return {
    // HashRouter 라 화면 주소가 늘 index.html 하나다 → 상대 경로 base('./')면
    // GitHub Pages 의 /<저장소이름>/ 아래 어디에 올려도 자산 경로가 맞는다.
    base: './',
    plugins: [react()],
    server: { port: 5175, strictPort: true },
    preview: { port: 5175, strictPort: true },
    test: {
      environment: 'jsdom',
      setupFiles: ['./tests/setup.js'],
      include: ['tests/**/*.test.{js,jsx}'],
    },
  };
});
