// 테두리·그림자가 있는 상자. title 이 있으면 머리말, footer 가 있으면 꼬리말 칸이 생긴다.
export default function Card({ title, footer, children, className = '' }) {
  return (
    <section className={`card ${className}`.trim()}>
      {title && <h2 className="card-title">{title}</h2>}
      <div className="card-body">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </section>
  );
}
