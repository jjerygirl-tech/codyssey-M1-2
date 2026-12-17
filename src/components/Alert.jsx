// 폼 위에 띄우는 한 줄 알림. tone 에 따라 색과 낭독 방식(error 는 즉시 읽음)이 바뀐다.
export default function Alert({ tone = 'info', children }) {
  return (
    <div className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
