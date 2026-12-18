export const MECHANISM_OPTIONS = [
  { value: 'cooperative', label: '협력' },
  { value: 'deck-building', label: '덱 빌딩' },
  { value: 'worker-placement', label: '일꾼 놓기' },
  { value: 'area-control', label: '영역 장악' },
  { value: 'auction', label: '경매 입찰' },
  { value: 'tile-placement', label: '타일 배치' },
  { value: 'set-collection', label: '세트 수집' },
  { value: 'social-deduction', label: '사회적 추리' },
  { value: 'drafting', label: '카드 드래프팅' },
  { value: 'engine-building', label: '엔진 빌딩' },
  { value: 'trick-taking', label: '트릭 테이킹' },
  { value: 'push-your-luck', label: '운 시험하기' },
  { value: 'legacy', label: '레거시 게임' },
  { value: 'dice-rolling', label: '주사위 굴리기' },
];

export const DEFAULT_MEMBERS = [
  { id: 'member-joo-yeon', name: '주연', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'member-sun-mi', name: '선미', createdAt: '2026-01-01T00:00:01.000Z' },
  { id: 'member-ji-young', name: '지영', createdAt: '2026-01-01T00:00:02.000Z' },
  { id: 'member-ji-hye', name: '지혜', createdAt: '2026-01-01T00:00:03.000Z' },
];

export const EMPTY_SESSION = {
  playedOn: '',
  title: '',
  mechanisms: [],
  durationMinutes: '',
  participants: DEFAULT_MEMBERS.map(({ id, name }) => ({ id, name })),
  rounds: [{ id: 'round-1', roundNumber: 1, winnerIds: [] }],
  memo: '',
  playPhotos: [],
  rulebookImages: [],
};

export const LIMITS = { title: 80, memo: 1000, participants: 20, rounds: 30, imageFiles: 10, imageBytes: 12 * 1024 * 1024 };

export function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function mechanismLabel(value) {
  return MECHANISM_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function participantLabel(member, members = []) {
  const duplicates = members.filter((entry) => entry.name === member.name);
  if (duplicates.length < 2) return member.name;
  const index = duplicates.findIndex((entry) => entry.id === member.id);
  return `${member.name} · ${index + 1}`;
}

export function groupSessionsByDate(sessions = []) {
  const groups = new Map();
  for (const session of sessions) {
    const group = groups.get(session.playedOn) ?? [];
    group.push(session);
    groups.set(session.playedOn, group);
  }
  return [...groups].sort(([left], [right]) => right.localeCompare(left)).map(([date, records]) => ({ date, records }));
}

export function participantWins(sessions = []) {
  const wins = new Map();
  for (const session of sessions) {
    for (const round of session.rounds ?? []) {
      for (const winnerId of round.winnerIds ?? []) wins.set(winnerId, (wins.get(winnerId) ?? 0) + 1);
    }
  }
  return wins;
}
