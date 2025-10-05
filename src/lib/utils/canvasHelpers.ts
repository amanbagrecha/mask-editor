export function drawCircle(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	radius: number,
	color: string
) {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.arc(x, y, radius, 0, 2 * Math.PI);
	ctx.fill();
}

export function getMousePos(canvas: HTMLCanvasElement, e: MouseEvent): { x: number; y: number } {
	const rect = canvas.getBoundingClientRect();
	const scaleX = canvas.width / rect.width;
	const scaleY = canvas.height / rect.height;

	return {
		x: (e.clientX - rect.left) * scaleX,
		y: (e.clientY - rect.top) * scaleY
	};
}

export function saveCanvasState(canvas: HTMLCanvasElement): ImageData {
	const ctx = canvas.getContext('2d')!;
	return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

export function restoreCanvasState(canvas: HTMLCanvasElement, imageData: ImageData) {
	const ctx = canvas.getContext('2d')!;
	ctx.putImageData(imageData, 0, 0);
}

export function downloadCanvasAsPNG(canvas: HTMLCanvasElement, filename: string = 'mask.png') {
	const link = document.createElement('a');
	link.download = filename;
	link.href = canvas.toDataURL('image/png');
	link.click();
}

export function calculateOptimalDisplaySize(
	imageWidth: number,
	imageHeight: number,
	maxWidth: number,
	maxHeight: number,
	zoomLevel: number = 1
): { width: number; height: number; scale: number } {
	const aspectRatio = imageWidth / imageHeight;

	let displayWidth = imageWidth * zoomLevel;
	let displayHeight = imageHeight * zoomLevel;

	// Scale down if larger than max dimensions
	if (displayWidth > maxWidth) {
		displayWidth = maxWidth;
		displayHeight = displayWidth / aspectRatio;
	}

	if (displayHeight > maxHeight) {
		displayHeight = maxHeight;
		displayWidth = displayHeight * aspectRatio;
	}

	const scale = displayWidth / imageWidth;

	return { width: displayWidth, height: displayHeight, scale };
}

export function getOptimalZoomLevel(
	imageWidth: number,
	imageHeight: number,
	containerWidth: number,
	containerHeight: number
): number {
	const scaleX = containerWidth / imageWidth;
	const scaleY = containerHeight / imageHeight;
	return Math.min(scaleX, scaleY, 1); // Don't scale up beyond 100%
}