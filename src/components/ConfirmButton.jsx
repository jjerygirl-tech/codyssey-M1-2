import { useState } from 'react';
import Button from './Button.jsx';

// 되돌릴 수 없는 일(삭제)을 위한 2단계 버튼. 첫 클릭 → 「정말?」 확인 칸, 두 번째 클릭에 실행.
// window.confirm 대신 화면 안에서 묻는다(테스트·자동화에서도 똑같이 동작한다).
export default function ConfirmButton({ label, confirmMessage, confirmLabel = '확인', onConfirm, loading = false }) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <Button variant="danger" onClick={() => setAsking(true)}>
        {label}
      </Button>
    );
  }
  return (
    <div className="confirm" role="group" aria-label={confirmMessage}>
      <span>{confirmMessage}</span>
      <Button variant="danger" loading={loading} onClick={onConfirm}>
        {loading ? '처리 중…' : confirmLabel}
      </Button>
      <Button variant="ghost" disabled={loading} onClick={() => setAsking(false)}>
        취소
      </Button>
    </div>
  );
}
