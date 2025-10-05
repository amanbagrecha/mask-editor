export function validateBinaryImage(imageData: ImageData): boolean {
	const { data } = imageData;

	for (let i = 0; i < data.length; i += 4) {
		const r = data[i];
		const g = data[i + 1];
		const b = data[i + 2];

		// Check if pixel is either pure black (0,0,0) or pure white (255,255,255)
		const isBlack = r === 0 && g === 0 && b === 0;
		const isWhite = r === 255 && g === 255 && b === 255;

		if (!isBlack && !isWhite) {
			return false;
		}
	}

	return true;
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = (e) => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = () => reject(new Error('Failed to load image'));
			img.src = e.target?.result as string;
		};
		reader.onerror = () => reject(new Error('Failed to read file'));
		reader.readAsDataURL(file);
	});
}

export function isValidImageFile(file: File): boolean {
	return file.type === 'image/png' || file.type === 'image/jpeg';
}