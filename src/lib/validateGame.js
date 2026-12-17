import { CATEGORY_VALUES, LIMITS, STATUS_VALUES } from './games.js';

export function validateGame(input = {}) {
  const value = {
    title: String(input.title ?? '').trim(),
    category: String(input.category ?? ''),
    playerCount: String(input.playerCount ?? '').trim(),
    playMinutes: Number(input.playMinutes ?? 0),
    status: String(input.status ?? ''),
    rating: Number(input.rating ?? 0),
    memo: String(input.memo ?? '').trim(),
  };
  const errors = {};
  if (!value.title) errors.title = '게임 이름을 입력하세요.';
  else if (value.title.length > LIMITS.title) errors.title = `게임 이름은 ${LIMITS.title}자 이하로 입력하세요.`;
  if (!CATEGORY_VALUES.includes(value.category)) errors.category = '게임 장르를 선택하세요.';
  if (!value.playerCount) errors.playerCount = '플레이 인원 범위를 입력하세요.';
  else if (value.playerCount.length > LIMITS.playerCount) errors.playerCount = `플레이 인원은 ${LIMITS.playerCount}자 이하로 입력하세요.`;
  if (!Number.isInteger(value.playMinutes) || value.playMinutes < 1 || value.playMinutes > 999) errors.playMinutes = '플레이 시간은 1~999분 사이로 입력하세요.';
  if (!STATUS_VALUES.includes(value.status)) errors.status = '보유 상태를 선택하세요.';
  if (!Number.isInteger(value.rating) || value.rating < 0 || value.rating > 5) errors.rating = '평점은 0~5 사이 정수여야 합니다.';
  if (value.memo.length > LIMITS.memo) errors.memo = `메모는 ${LIMITS.memo}자 이하로 입력하세요.`;
  return { valid: Object.keys(errors).length === 0, errors, value };
}
