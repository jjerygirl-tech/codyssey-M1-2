import { LIMITS, MECHANISM_OPTIONS, localDateString } from './sessions.js';

const mechanismIds = new Set(MECHANISM_OPTIONS.map(({ value }) => value));

export function validateSession(input = {}, today = localDateString()) {
  const value = {
    playedOn: String(input.playedOn ?? ''),
    title: String(input.title ?? '').trim(),
    mechanisms: Array.isArray(input.mechanisms) ? [...new Set(input.mechanisms)] : [],
    durationMinutes: Number(input.durationMinutes),
    participants: Array.isArray(input.participants) ? input.participants : [],
    rounds: Array.isArray(input.rounds) ? input.rounds : [],
    memo: String(input.memo ?? '').trim(),
    playPhotos: Array.isArray(input.playPhotos) ? input.playPhotos : [],
    rulebookImages: Array.isArray(input.rulebookImages) ? input.rulebookImages : [],
  };
  const errors = {};

  const dateParts = value.playedOn.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const parsedDate = dateParts ? new Date(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3])) : null;
  const validCalendarDate = Boolean(dateParts && parsedDate.getFullYear() === Number(dateParts[1]) && parsedDate.getMonth() === Number(dateParts[2]) - 1 && parsedDate.getDate() === Number(dateParts[3]));
  if (!validCalendarDate) {
    errors.playedOn = '모임 날짜를 선택하세요.';
  } else if (value.playedOn > today) {
    errors.playedOn = '미래 날짜는 기록할 수 없습니다.';
  }
  if (!value.title) errors.title = '게임 이름을 입력하세요.';
  else if (value.title.length > LIMITS.title) errors.title = `게임 이름은 ${LIMITS.title}자 이하로 입력하세요.`;
  if (!value.mechanisms.length || value.mechanisms.some((entry) => !mechanismIds.has(entry))) {
    errors.mechanisms = '분류를 하나 이상 선택하세요.';
  }
  if (!Number.isInteger(value.durationMinutes) || value.durationMinutes < 1 || value.durationMinutes > 999) {
    errors.durationMinutes = '진행시간은 1~999분 사이로 입력하세요.';
  }
  if (!value.participants.length) errors.participants = '참여자를 한 명 이상 선택하세요.';
  else if (value.participants.length > LIMITS.participants) errors.participants = `참여자는 ${LIMITS.participants}명 이하로 선택하세요.`;
  if (value.participants.some((member) => !member?.id || !String(member.name ?? '').trim())) {
    errors.participants = '참여자 정보를 확인하세요.';
  }
  if (!value.rounds.length) errors.rounds = '한 판 이상 기록하세요.';
  else if (value.rounds.length > LIMITS.rounds) errors.rounds = `판 수는 ${LIMITS.rounds}회 이하로 기록하세요.`;
  const participantIds = new Set(value.participants.map(({ id }) => id));
  if (value.rounds.some((round) => (round.winnerIds ?? []).some((id) => !participantIds.has(id)))) {
    errors.rounds = '승자는 현재 참여자 중에서 선택하세요.';
  }
  if (value.memo.length > LIMITS.memo) errors.memo = `메모는 ${LIMITS.memo}자 이하로 입력하세요.`;
  if (value.playPhotos.length > LIMITS.imageFiles || value.rulebookImages.length > LIMITS.imageFiles) {
    errors.images = `사진과 룰북은 각각 ${LIMITS.imageFiles}장까지 올릴 수 있습니다.`;
  }

  return { valid: Object.keys(errors).length === 0, errors, value };
}
