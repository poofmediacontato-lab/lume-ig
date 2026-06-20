// Compresses an image File into a small base64 JPEG suitable for localStorage.
// Default: max 800px on the longest side, JPEG quality 0.75.

export interface CompressOptions {
  maxSize?: number;
  quality?: number;
  mimeType?: 'image/jpeg' | 'image/webp';
}

export async function compressImageFile(
  file: File,
  options: CompressOptions = {}
): Promise<string> {
  const { maxSize = 800, quality = 0.75, mimeType = 'image/jpeg' } = options;

  if (!file.type.startsWith('image/')) {
    throw new Error('O ficheiro selecionado não é uma imagem.');
  }

  // Read file to dataURL first (works for HEIC fallback via <img> when supported)
  const dataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.readAsDataURL(file);
  });

  const img: HTMLImageElement = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Formato de imagem não suportado pelo navegador.'));
    el.src = dataUrl;
  });

  let { width, height } = img;
  if (width > maxSize || height > maxSize) {
    if (width >= height) {
      height = Math.round((height * maxSize) / width);
      width = maxSize;
    } else {
      width = Math.round((width * maxSize) / height);
      height = maxSize;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não disponível neste dispositivo.');
  // White background for JPEG (no alpha)
  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);

  const out = canvas.toDataURL(mimeType, quality);
  if (!out || out === 'data:,') {
    throw new Error('Falha ao processar a imagem.');
  }
  return out;
}
