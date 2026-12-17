import { statusLabel } from '../lib/games.js';

// 읽기 상태 꼬리표. status 에 따라 글자와 색이 바뀐다.
export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{statusLabel(status)}</span>;
}
