import { useEffect, useRef, useState } from 'react';
import { compressImage, createImageId } from '../lib/images.js';
import { LIMITS } from '../lib/sessions.js';
import Button from './Button.jsx';

export default function ImageUploadField({ label, name, images, onChange, reorder = false, disabled = false, error }) {
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const objectUrls = useRef(new Set());
  const inputId = `upload-${name}`;
  useEffect(() => () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  async function handleFiles(event) {
    const source = [...event.target.files];
    event.target.value = '';
    if (!source.length) return;
    if (images.length + source.length > LIMITS.imageFiles) {
      setLocalError(`한 기록에 ${LIMITS.imageFiles}장까지 올릴 수 있어요.`);
      return;
    }
    setBusy(true);
    setLocalError('');
    try {
      const added = await Promise.all(source.map(async (file) => {
        const compressed = await compressImage(file);
        const url = URL.createObjectURL(compressed);
        objectUrls.current.add(url);
        return { id: createImageId(), file: compressed, name: file.name, url };
      }));
      onChange([...images, ...added]);
    } catch (cause) {
      setLocalError(cause.message);
    } finally {
      setBusy(false);
    }
  }

  function removeImage(id) {
    const removed = images.find((image) => image.id === id);
    if (removed?.file && objectUrls.current.has(removed.url)) {
      URL.revokeObjectURL(removed.url);
      objectUrls.current.delete(removed.url);
    }
    onChange(images.filter((image) => image.id !== id));
  }

  function moveImage(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <section className="image-field">
      <div className="image-field-heading"><div><h3>{label}</h3><p>선택 업로드 · 이미지 최대 {LIMITS.imageFiles}장 · 자동 압축</p></div><label className="btn btn-secondary btn-sm file-picker" htmlFor={inputId}>{busy ? '준비 중…' : '파일 선택'}<input id={inputId} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={disabled || busy} onChange={handleFiles} /></label></div>
      {images.length > 0 ? (
        <ol className={`image-preview-list${reorder ? ' can-reorder' : ''}`}>
          {images.map((image, index) => (
            <li className="image-preview-item" key={image.id}>
              <img src={image.url} alt={`${label} ${index + 1}`} />
              <div className="image-preview-controls">
                <span>{index + 1}</span>
                {reorder && <>
                  <button type="button" className="icon-button" aria-label={`룰북 이미지 ${index + 1} 위로`} disabled={disabled || index === 0} onClick={() => moveImage(index, -1)}>↑</button>
                  <button type="button" className="icon-button" aria-label={`룰북 이미지 ${index + 1} 아래로`} disabled={disabled || index === images.length - 1} onClick={() => moveImage(index, 1)}>↓</button>
                </>}
                <button type="button" className="icon-button remove-image" aria-label={`${label} ${index + 1} 삭제`} disabled={disabled} onClick={() => removeImage(image.id)}>×</button>
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="image-empty">아직 추가한 이미지가 없어요.</p>}
      {(localError || error) && <p className="field-error" role="alert">{localError || error}</p>}
    </section>
  );
}
