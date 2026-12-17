import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { readConfig } from './lib/config.js';
import { createRepository } from './lib/repository/index.js';
import ConfigErrorPage from './pages/ConfigErrorPage.jsx';
import './styles.css';

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null; // 저장소 접근이 막힌 브라우저 — memory 모드는 이번 탭 안에서만 동작
  }
}

const config = readConfig(import.meta.env);
const root = createRoot(document.getElementById('root'));

if (config.problems.length > 0) {
  root.render(<ConfigErrorPage problems={config.problems} />);
} else {
  createRepository(config, { storage: browserStorage() })
    .then((repository) => {
      root.render(
        <StrictMode>
          <App repository={repository} backend={config.backend} />
        </StrictMode>,
      );
    })
    .catch((error) => {
      // supabase 모듈 파일을 못 받은 경우(네트워크 끊김 등) — 빈 화면 대신 이유를 보여 준다
      root.render(<ConfigErrorPage problems={[`저장소를 준비하지 못했습니다: ${error.message}`]} />);
    });
}
