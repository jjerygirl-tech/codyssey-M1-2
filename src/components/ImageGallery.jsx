export default function ImageGallery({ title, images = [] }) {
  if (!images.length) return null;
  return (
    <section className="detail-section">
      <h2>{title}<span className="section-count">{images.length}</span></h2>
      <div className="detail-gallery">
        {images.map((image, index) => <a className="gallery-image" href={image.url} target="_blank" rel="noreferrer" key={image.id ?? image.path ?? index} aria-label={`${title} ${index + 1} 크게 보기`}><img src={image.url} alt={`${title} ${index + 1}`} loading="lazy" />{title.includes('룰북') && <span className="gallery-page-number">{index + 1}</span>}</a>)}
      </div>
    </section>
  );
}
