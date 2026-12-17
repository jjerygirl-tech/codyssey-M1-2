// 화면과 저장소가 공유하는 보드게임 기록 모양.
// { id, title, category, playerCount, playMinutes, status, rating, memo, createdAt, updatedAt }

export const CATEGORY_OPTIONS = [
  { value: 'strategy', label: '전략' },
  { value: 'party', label: '파티' },
  { value: 'cooperative', label: '협력' },
  { value: 'deduction', label: '추리' },
  { value: 'abstract', label: '추상' },
  { value: 'card', label: '카드' },
  { value: 'other', label: '기타' },
];

export const CATEGORY_VALUES = CATEGORY_OPTIONS.map((option) => option.value);
export const STATUS_OPTIONS = [
  { value: 'owned', label: '소장 중' },
  { value: 'wishlist', label: '위시리스트' },
  { value: 'played', label: '플레이 완료' },
];
export const STATUS_VALUES = STATUS_OPTIONS.map((option) => option.value);

export function categoryLabel(category) {
  return CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? '기타';
}

export function statusLabel(status) {
  return STATUS_OPTIONS.find((option) => option.value === status)?.label ?? '알 수 없음';
}

export const LIMITS = { title: 80, playerCount: 30, memo: 1000 };
export const EMPTY_GAME = { title: '', category: 'strategy', playerCount: '2–4명', playMinutes: '60', status: 'owned', rating: 0, memo: '' };

export const SEED_GAMES = [
  { id: 1, title: '스플렌더', category: 'strategy', playerCount: '2–4명', playMinutes: 30, status: 'owned', rating: 5, memo: '보석 토큰을 모아 개발 카드를 사는 전략 게임.', createdAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-01T09:00:00.000Z' },
  { id: 2, title: '아줄', category: 'abstract', playerCount: '2–4명', playMinutes: 45, status: 'played', rating: 4, memo: '타일을 고르고 패턴을 완성하는 재미가 좋아요.', createdAt: '2026-12-03T09:00:00.000Z', updatedAt: '2026-12-03T09:00:00.000Z' },
  { id: 3, title: '더 크루', category: 'cooperative', playerCount: '2–5명', playMinutes: 20, status: 'wishlist', rating: 0, memo: '친구들과 함께 해보고 싶은 협력 카드 게임.', createdAt: '2026-12-05T09:00:00.000Z', updatedAt: '2026-12-05T09:00:00.000Z' },
  { id: 4, title: '코드네임', category: 'party', playerCount: '4–8명', playMinutes: 15, status: 'owned', rating: 4, memo: '모임에서 가볍게 즐기기 좋은 단어 추리 게임.', createdAt: '2026-12-08T09:00:00.000Z', updatedAt: '2026-12-08T09:00:00.000Z' },
];
