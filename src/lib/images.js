import { LIMITS } from './sessions.js';

const OUTPUT_SIZE = 1600;
const OUTPUT_QUALITY = 0.82;

export async function compressImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('이미지 파일만 올릴 수 있습니다.');
  if (file.size > LIMITS.imageBytes) throw new Error('원본 이미지 용량은 12MB 이하로 선택하세요.');

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('이미지를 읽을 수 없습니다. JPG, PNG, WebP 파일을 선택하세요.');
  }

  const scale = Math.min(1, OUTPUT_SIZE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('이미지를 압축하지 못했습니다.'))), 'image/webp', OUTPUT_QUALITY);
  });
  const safeName = file.name.replace(/\.[^.]+$/, '') || 'boardlog-image';
  return new File([blob], `${safeName}.webp`, { type: 'image/webp', lastModified: Date.now() });
}

export function fileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('이미지를 브라우저 저장소에 담지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

export function createImageId() {
  return globalThis.crypto?.randomUUID?.() ?? `img-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
