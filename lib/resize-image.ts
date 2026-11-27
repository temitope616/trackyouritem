const MAX_DIMENSION = 1600;
const MAX_OUTPUT_BYTES = 2.4 * 1024 * 1024;
const MAX_INPUT_BYTES = 20 * 1024 * 1024;

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("That file couldn't be read as an image. Try a JPEG or PNG.")); };
    image.src = url;
  });
}

/** Scales a photo down in the browser and returns it as a JPEG data URL small enough to upload. */
export async function resizeImageForUpload(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file (JPEG, PNG, or WebP).");
  if (file.size > MAX_INPUT_BYTES) throw new Error("That image is larger than 20 MB. Choose a smaller photo.");

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser couldn't process this image.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  for (const quality of [0.85, 0.72, 0.6, 0.45]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length * 0.75 <= MAX_OUTPUT_BYTES) return dataUrl;
  }
  throw new Error("That image is too detailed to upload. Try a smaller photo.");
}
