// Genera una imagen PNG o un GIF en bucle a partir de una escena. `frame(p)` pinta el instante p (0 a 1).
import { GIFEncoder, quantize, applyPalette } from 'gifenc';

export async function capture({ renderer, camera, frame, gif, progress }) {
  const [W, H] = gif ? [640, 360] : [1920, 1080];
  renderer.setPixelRatio(1);
  renderer.setSize(W * 2, H * 2, false); // se pinta al doble y se reduce para suavizar bordes
  camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.imageSmoothingQuality = 'high';
  const grab = p => { frame(p); context.drawImage(renderer.domElement, 0, 0, W, H); };

  if (!gif) {
    grab(0);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }
  const encoder = GIFEncoder(), frames = 48;
  for (let f = 0; f < frames; f++) {
    grab(f / frames);
    const pixels = context.getImageData(0, 0, W, H).data, palette = quantize(pixels, 256);
    encoder.writeFrame(applyPalette(pixels, palette), W, H, { palette, delay: 80 });
    progress?.(Math.round((f + 1) / frames * 100));
    await new Promise(resolve => setTimeout(resolve));
  }
  encoder.finish();
  return new Blob([encoder.bytes()], { type: 'image/gif' });
}
