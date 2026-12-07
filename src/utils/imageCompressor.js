/**
 * Resizes and compresses an uploaded image File into a lightweight base64 JPEG data URL
 * so it stays fast and well within browser localStorage limits.
 */
export function compressProfilePhoto(file, maxSize = 240, quality = 0.82) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('Please select a valid image file (PNG, JPG, or WebP).'));
            return;
        }

        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => reject(new Error('Could not decode the selected image.'));
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const size = Math.min(img.width, img.height);
                const sx = (img.width - size) / 2;
                const sy = (img.height - size) / 2;
                const target = Math.min(maxSize, size);

                canvas.width = target;
                canvas.height = target;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas context unavailable.'));
                    return;
                }

                // Fill white background in case of transparent PNG
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, target, target);
                ctx.drawImage(img, sx, sy, size, size, 0, 0, target, target);

                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}
