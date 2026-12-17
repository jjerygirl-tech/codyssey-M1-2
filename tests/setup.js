// 모든 테스트 파일보다 먼저 실행된다: toBeInTheDocument() 같은 DOM 단언을 켜고, 테스트마다 화면을 비운다.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});
