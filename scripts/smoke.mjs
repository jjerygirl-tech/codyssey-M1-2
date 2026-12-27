import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

// 기본은 로컬 메모리 모드. 배포 검증은 BASE_URL을 명시한다.
// 공유 DB에는 고유한 테스트 기록 1건만 만들고 반드시 삭제한다.
const base = (process.env.BASE_URL || 'http://localhost:5175/').replace(/\/?$/, '/');
const shots = process.env.SHOTS_DIR ?? '';
const chrome = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find((p) => p && existsSync(p));
if (!chrome) throw new Error('CHROME_PATH에 Chrome 실행 파일을 지정하세요.');
const title = `CRUD 검증 ${Date.now()}`;
const edited = `${title} 수정`;
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR' });
let detailUrl = '';
let deleted = false;
async function shot(name) { if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, `${name}.png`), fullPage: true }); } }
async function cleanup() {
  if (!detailUrl || deleted) return;
  await page.goto(detailUrl);
  await page.getByRole('heading', { name: /CRUD 검증/ }).waitFor();
  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await page.getByRole('button', { name: '기록 삭제', exact: true }).click();
  await page.waitForURL(/#\/records$/);
  deleted = true;
}
try {
  await page.goto(`${base}#/records/new`);
  await page.locator('#game-title').fill(title);
  await page.locator('#duration-minutes').fill('30');
  await page.getByLabel('협력', { exact: true }).check();
  await shot('01-create');
  await page.getByRole('button', { name: '기록 저장', exact: true }).click();
  await page.waitForURL(/#\/records\/(?!new$)[^/]+$/);
  detailUrl = page.url();
  await page.getByRole('heading', { name: title, exact: true }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: title, exact: true }).waitFor();
  await shot('02-read');
  console.log('PASS 생성 후 상세 조회 및 새로고침');
  await page.getByRole('link', { name: '수정', exact: true }).click();
  await page.locator('#game-title').fill(edited);
  await page.getByRole('button', { name: '수정 내용 저장' }).click();
  await page.waitForURL(/#\/records\/(?!new$)[^/]+$/);
  await page.getByRole('heading', { name: edited, exact: true }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: edited, exact: true }).waitFor();
  await shot('03-update');
  console.log('PASS 수정 후 새로고침');
  await cleanup();
  await page.locator('input[type="search"]').fill(edited);
  await page.getByText('해당 게임 이름의 기록을 찾지 못했어요.').waitFor();
  await shot('04-delete');
  await page.goto(detailUrl);
  await page.getByText('기록을 찾을 수 없습니다.').waitFor();
  console.log('PASS 삭제 후 목록과 상세 조회에서 부재 확인');
  console.log(`확인 주소: ${base} · 테스트 기록: ${title} · 삭제 완료`);
} finally {
  if (detailUrl && !deleted) {
    try { await cleanup(); console.log('테스트 기록 정리 완료'); }
    catch (error) { console.error(`테스트 기록 정리 실패: ${detailUrl} — ${error.message}`); process.exitCode = 1; }
  }
  await browser.close();
}
