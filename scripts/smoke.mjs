// headless 브라우저 스모크 — memory 모드 앱에서 CRUD 한 바퀴 + 로딩/빈/에러/404 화면을 확인한다.
// 실행 전 서버가 떠 있어야 한다(npm run dev:memory 또는 build:memory → preview).
//   CHROME_PATH=<크롬 실행 파일> npm run smoke
//   환경변수: BASE_URL(기본 http://localhost:5175/) · SHOTS_DIR(기본 docs/screenshots, 빈 값이면 저장 안 함)
// playwright-core 는 브라우저를 내려받지 않는다 → 이미 설치된 Chrome/Chromium 을 쓴다.
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const BASE = (process.env.BASE_URL ?? 'http://localhost:5175/').replace(/\/?$/, '/');
const SHOTS_DIR = process.env.SHOTS_DIR ?? 'docs/screenshots';
const CANDIDATES = [
  process.env.CHROME_PATH,
  '/usr/lib/chromium/chromium',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const executablePath = CANDIDATES.find((path) => existsSync(path));
if (!executablePath) {
  console.error('Chrome/Chromium 을 찾지 못했습니다. CHROME_PATH=<실행 파일 경로> 로 알려 주세요.');
  process.exit(2);
}

let passed = 0;
function ok(message) {
  passed += 1;
  console.log(`✓ ${message}`);
}
async function shot(page, name) {
  if (!SHOTS_DIR) return;
  mkdirSync(SHOTS_DIR, { recursive: true });
  await page.screenshot({ path: join(SHOTS_DIR, `${name}.png`) });
}
const cards = (page) => page.locator('.book-list .book-card');

const browser = await chromium.launch({ executablePath, headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 820 }, locale: 'ko-KR' });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

try {
  // 0) 깨끗한 상태에서 시작(이전 실행이 남긴 localStorage 지우기)
  await page.goto(`${BASE}#/`);
  await page.evaluate(() => localStorage.clear());

  // 1) 목록: 로딩 스피너 → 카드 4장
  await page.goto(`${BASE}#/items`);
  await page.reload();
  await page.getByText('목록을 불러오는 중…').waitFor();
  ok('/items 로딩 중 스피너 표시');
  await shot(page, '01-loading');
  await cards(page).first().waitFor();
  if ((await cards(page).count()) !== 4) throw new Error('예시 데이터 4권이 보여야 한다');
  ok('/items 카드 4장 렌더링');
  await shot(page, '02-list');

  // 2) 이벤트 → 상태 → 렌더링: 필터·검색
  await page.getByRole('button', { name: /^다 읽음/ }).click();
  if ((await cards(page).count()) !== 2) throw new Error('「다 읽음」 필터 → 2장');
  await page.getByLabel('제목·지은이 검색').fill('어린');
  if ((await cards(page).count()) !== 1) throw new Error('검색 「어린」 → 1장');
  ok('필터 「다 읽음」 → 2장, 검색 「어린」 → 1장');
  await shot(page, '03-filter');
  await page.getByLabel('제목·지은이 검색').fill('');
  await page.getByRole('button', { name: /^전체/ }).click();

  // 3) 상세: 카드 클릭 → /items/2
  await page.getByRole('link', { name: /데미안/ }).click();
  await page.waitForURL(/#\/items\/2$/);
  await page.locator('h2.card-title', { hasText: '데미안' }).waitFor();
  ok('카드 클릭 → #/items/2 상세');
  await shot(page, '04-detail');

  // 4) 등록: 빈 값 제출 → 검증 오류, 입력 → 미리보기, 저장 → 상세 + 알림
  await page.getByRole('navigation').getByRole('link', { name: '새 기록' }).click();
  await page.getByRole('button', { name: '저장' }).click();
  await page.getByText('제목을 입력하세요.').waitFor();
  await page.getByText('지은이를 입력하세요.').waitFor();
  if (!page.url().endsWith('#/items/new')) throw new Error('검증 실패면 이동하지 않아야 한다');
  ok('빈 폼 제출 → 필수값 오류, 이동 없음');
  await shot(page, '05-validation');

  await page.getByLabel('제목').fill('파친코');
  await page.getByLabel('지은이').fill('이민진');
  await page.getByLabel('읽기 상태').selectOption('done');
  await page.getByText('다 읽은 책은 별점(1~5)을 골라 주세요.').waitFor();
  await page.getByRole('button', { name: '4점' }).click();
  await page.getByLabel('메모').fill('역사는 우리를 저버렸지만, 그래도 상관없다.');
  await page.locator('.preview').getByRole('heading', { name: '파친코' }).waitFor();
  ok('입력 → 미리보기 카드 즉시 갱신, 상태 「다 읽음」이면 별점 필수');
  await shot(page, '06-form-preview');

  await page.getByRole('button', { name: '저장' }).click();
  await page.getByRole('button', { name: '저장 중…' }).waitFor();
  if (!(await page.getByRole('button', { name: '저장 중…' }).isDisabled())) throw new Error('제출 중 버튼은 비활성');
  ok('제출 중 「저장 중…」 + 버튼 비활성');
  await page.waitForURL(/#\/items\/5$/);
  await page.getByText('「파친코」 기록을 저장했습니다.').waitFor();
  await page.locator('h2.card-title', { hasText: '파친코' }).waitFor();
  ok('저장 성공 → #/items/5 이동 + 알림');
  await shot(page, '07-created');

  // 5) 수정
  await page.getByRole('link', { name: '수정' }).click();
  await page.waitForURL(/#\/items\/5\/edit$/);
  await page.getByLabel('제목').waitFor();
  if ((await page.getByLabel('제목').inputValue()) !== '파친코') throw new Error('수정 폼에 기존 값이 채워져야 한다');
  await page.getByRole('button', { name: '5점' }).click();
  await page.getByRole('button', { name: '수정 저장' }).click();
  await page.waitForURL(/#\/items\/5$/);
  await page.getByText('「파친코」 기록을 수정했습니다.').waitFor();
  await page.getByLabel('별점 5점').waitFor();
  ok('수정 → 별점 5점으로 갱신 후 상세로 이동');

  // 6) 삭제: 확인 단계 → 목록으로 이동, 카드 4장
  await page.getByRole('button', { name: '삭제' }).click();
  await page.getByText('이 기록을 삭제할까요? 되돌릴 수 없습니다.').waitFor();
  await shot(page, '08-delete-confirm');
  await page.getByRole('group', { name: /삭제할까요/ }).getByRole('button', { name: '삭제' }).click();
  await page.waitForURL(/#\/items$/);
  await page.getByText('「파친코」 기록을 삭제했습니다.').waitFor();
  await cards(page).first().waitFor();
  const left = await cards(page).count();
  if (left !== 4 || (await cards(page).filter({ hasText: '파친코' }).count()) !== 0) throw new Error(`삭제 후 4장이어야 하는데 ${left}장`);
  ok('삭제 확인 → #/items 이동, 목록 4장으로 갱신');

  // 7) 404 · 없는 id
  await page.goto(`${BASE}#/nope`);
  await page.getByRole('heading', { name: /404/ }).waitFor();
  await shot(page, '09-notfound');
  await page.goto(`${BASE}#/items/999`);
  await page.getByText('999번 기록을 찾을 수 없습니다.').waitFor();
  ok('#/nope → 404, #/items/999 → 「찾을 수 없습니다」');

  // 8) 빈 상태
  await page.evaluate(() => localStorage.setItem('booklog.books', '[]'));
  await page.goto(`${BASE}#/items`);
  await page.getByText('표시할 데이터가 없습니다.').waitFor();
  ok('데이터 0건 → 「표시할 데이터가 없습니다.」');
  await shot(page, '10-empty');

  // 9) 에러 상태 → 다시 시도로 회복
  await page.evaluate(() => localStorage.setItem('booklog.simulate', 'error'));
  await page.reload();
  await page.getByText('요청에 실패했습니다. 다시 시도하세요.').waitFor();
  ok('요청 실패 → 「요청에 실패했습니다. 다시 시도하세요.」');
  await shot(page, '11-error');
  await page.evaluate(() => localStorage.removeItem('booklog.simulate'));
  await page.getByRole('button', { name: '다시 시도' }).click();
  await page.getByText('표시할 데이터가 없습니다.').waitFor();
  ok('「다시 시도」 → 재요청 성공');

  // 10) 저장 실패 → 폼 위에 실패 표시, 버튼 다시 활성
  await page.goto(`${BASE}#/items/new`);
  await page.evaluate(() => localStorage.setItem('booklog.simulate', 'error'));
  await page.getByLabel('제목').fill('실패할 기록');
  await page.getByLabel('지은이').fill('테스트');
  await page.getByRole('button', { name: '저장' }).click();
  await page.getByText(/저장에 실패했습니다/).waitFor();
  if (!(await page.getByRole('button', { name: '저장' }).isEnabled())) throw new Error('실패 뒤 버튼은 다시 활성');
  ok('저장 실패 → 「저장에 실패했습니다」 표시, 버튼 다시 활성');
  await shot(page, '12-submit-error');
  await page.evaluate(() => localStorage.clear());

  // 11) 새로고침·딥링크: 주소창에 #/items/1 을 바로 넣어도 열린다(HashRouter)
  const fresh = await browser.newPage();
  fresh.on('pageerror', (error) => pageErrors.push(`[deep-link] ${error.message}`));
  await fresh.goto(`${BASE}#/items/1`);
  await fresh.locator('h2.card-title', { hasText: '어린 왕자' }).waitFor();
  await fresh.close();
  ok('딥링크 #/items/1 직접 열기');

  if (pageErrors.length) throw new Error(`페이지 오류: ${pageErrors.join(' | ')}`);
  ok('페이지 JS 오류 0건');
  console.log(`\n스모크 ${passed}개 확인 통과 (${BASE})`);
} catch (error) {
  await shot(page, 'smoke-failure').catch(() => {});
  console.error(`✗ ${error.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
