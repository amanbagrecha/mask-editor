<script lang="ts">
	import { onMount, createEventDispatcher } from 'svelte';
	import { brushSettings, editorStore, addToHistory } from '$lib/stores/editor';
	import {
		drawCircle,
		getMousePos,
		saveCanvasState,
		restoreCanvasState,
		calculateOptimalDisplaySize,
		getOptimalZoomLevel
	} from '$lib/utils/canvasHelpers';

	export let image: HTMLImageElement | null = null;

	const dispatch = createEventDispatcher<{
		canvasReady: { canvas: HTMLCanvasElement };
	}>();

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D;
	let isDrawing = false;
	let lastPos: { x: number; y: number } | null = null;
	let container: HTMLDivElement;
	let zoomLevel = 1;
	let canvasDisplayWidth = 0;
	let canvasDisplayHeight = 0;
	let actualScale = 1;
	let isImageInitialized = false;
	let panX = 0;
	let panY = 0;
	let isPanning = false;
	let lastPanPos: { x: number; y: number } | null = null;

	// Reset initialization flag when image changes
	$: if (image) {
		isImageInitialized = false;
	}

	$: if (image && canvas && ctx && !isImageInitialized) {
		loadImageToCanvas();
	}

	$: if ($editorStore.historyIndex >= 0 && $editorStore.canvasHistory.length > 0) {
		const currentState = $editorStore.canvasHistory[$editorStore.historyIndex];
		if (currentState && ctx) {
			restoreCanvasState(canvas, currentState);
		}
	}

	onMount(() => {
		ctx = canvas.getContext('2d')!;
		// Disable image smoothing for crisp pixel art
		ctx.imageSmoothingEnabled = false;
		dispatch('canvasReady', { canvas });
	});

	function loadImageToCanvas() {
		if (!image || !canvas || !ctx || !container) return;

		// Set canvas to full image resolution
		canvas.width = image.width;
		canvas.height = image.height;
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.drawImage(image, 0, 0);

		// Mark as initialized to prevent reloading
		isImageInitialized = true;

		// Calculate optimal display size
		updateCanvasDisplaySize();

		// Save initial state to history
		const initialState = saveCanvasState(canvas);
		addToHistory(initialState);

		editorStore.update(state => ({
			...state,
			currentImage: image,
			isImageLoaded: true
		}));
	}

	function updateCanvasDisplaySize() {
		if (!image) return;

		// Fixed viewport dimensions
		const viewportWidth = 800;
		const viewportHeight = 500;

		const optimal = calculateOptimalDisplaySize(
			image.width,
			image.height,
			viewportWidth,
			viewportHeight,
			zoomLevel
		);

		canvasDisplayWidth = optimal.width;
		canvasDisplayHeight = optimal.height;
		actualScale = optimal.scale;

		// Apply display size and position to canvas
		if (canvas) {
			canvas.style.width = `${canvasDisplayWidth}px`;
			canvas.style.height = `${canvasDisplayHeight}px`;
			canvas.style.transform = `translate(${panX}px, ${panY}px)`;
		}
	}

	function handleZoomIn() {
		zoomLevel = Math.min(zoomLevel * 1.5, 5);
		updateCanvasDisplaySize();
	}

	function handleZoomOut() {
		zoomLevel = Math.max(zoomLevel / 1.5, 0.1);
		updateCanvasDisplaySize();
	}

	function handleFitToScreen() {
		if (!image) return;
		// Fixed viewport dimensions
		const viewportWidth = 800;
		const viewportHeight = 500;

		zoomLevel = getOptimalZoomLevel(
			image.width,
			image.height,
			viewportWidth,
			viewportHeight
		);
		updateCanvasDisplaySize();
	}

	function handleWheel(e: WheelEvent) {
		e.preventDefault();

		const zoomFactor = 0.1;
		const delta = e.deltaY > 0 ? -zoomFactor : zoomFactor;
		const newZoom = Math.max(0.1, Math.min(5, zoomLevel + delta));

		if (newZoom !== zoomLevel) {
			zoomLevel = newZoom;
			updateCanvasDisplaySize();
		}
	}

	function startDrawing(e: MouseEvent) {
		if (!ctx) return;

		// Check if this is a right-click or middle-click for panning
		if (e.button === 1 || e.button === 2 || e.ctrlKey) {
			e.preventDefault();
			isPanning = true;
			lastPanPos = { x: e.clientX, y: e.clientY };
			return;
		}

		isDrawing = true;
		const pos = getMousePos(canvas, e);
		lastPos = pos;
		draw(pos.x, pos.y);
	}

	function draw(x: number, y: number) {
		if (!ctx || !isDrawing) return;

		const color = $brushSettings.mode === 'paint' ? 'white' : 'black';
		const radius = $brushSettings.size / 2;

		// Draw line between last position and current position for smooth drawing
		if (lastPos) {
			const dx = x - lastPos.x;
			const dy = y - lastPos.y;
			const distance = Math.sqrt(dx * dx + dy * dy);
			const steps = Math.max(1, Math.floor(distance / 2));

			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const interpX = lastPos.x + dx * t;
				const interpY = lastPos.y + dy * t;
				drawCircle(ctx, interpX, interpY, radius, color);
			}
		} else {
			drawCircle(ctx, x, y, radius, color);
		}

		lastPos = { x, y };
	}

	function stopDrawing() {
		if (isPanning) {
			isPanning = false;
			lastPanPos = null;
			return;
		}

		if (!isDrawing) return;
		isDrawing = false;
		lastPos = null;

		// Save state to history after drawing
		const newState = saveCanvasState(canvas);
		addToHistory(newState);
	}

	function onMouseMove(e: MouseEvent) {
		if (isPanning && lastPanPos) {
			const deltaX = e.clientX - lastPanPos.x;
			const deltaY = e.clientY - lastPanPos.y;

			panX += deltaX;
			panY += deltaY;

			lastPanPos = { x: e.clientX, y: e.clientY };
			updateCanvasDisplaySize();
			return;
		}

		if (!isDrawing) return;
		const pos = getMousePos(canvas, e);
		draw(pos.x, pos.y);
	}

	function onMouseLeave() {
		stopDrawing();
		isPanning = false;
		lastPanPos = null;
	}

	// Touch support for mobile
	function onTouchStart(e: TouchEvent) {
		e.preventDefault();
		const touch = e.touches[0];
		const mouseEvent = new MouseEvent('mousedown', {
			clientX: touch.clientX,
			clientY: touch.clientY
		});
		startDrawing(mouseEvent);
	}

	function onTouchMove(e: TouchEvent) {
		e.preventDefault();
		const touch = e.touches[0];
		const mouseEvent = new MouseEvent('mousemove', {
			clientX: touch.clientX,
			clientY: touch.clientY
		});
		onMouseMove(mouseEvent);
	}

	function onTouchEnd(e: TouchEvent) {
		e.preventDefault();
		stopDrawing();
	}
</script>

<div class="editor-container" bind:this={container}>
	{#if image}
		<div class="editor-controls">
			<div class="zoom-controls">
				<button class="zoom-btn" on:click={handleZoomOut} title="Zoom Out">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
						<path d="M21 21l-4.35-4.35" stroke="currentColor" stroke-width="2" fill="none"/>
						<line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" stroke-width="2"/>
					</svg>
				</button>
				<span class="zoom-level">{Math.round(zoomLevel * 100)}%</span>
				<button class="zoom-btn" on:click={handleZoomIn} title="Zoom In">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" fill="none"/>
						<path d="M21 21l-4.35-4.35" stroke="currentColor" stroke-width="2" fill="none"/>
						<line x1="11" y1="8" x2="11" y2="14" stroke="currentColor" stroke-width="2"/>
						<line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" stroke-width="2"/>
					</svg>
				</button>
				<button class="zoom-btn fit-btn" on:click={handleFitToScreen} title="Fit to Screen">
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" stroke="currentColor" stroke-width="2" fill="none"/>
					</svg>
				</button>
			</div>
			<div class="image-info">
				<span>{image.width} × {image.height}px</span>
			</div>
		</div>
		<div class="canvas-wrapper" on:wheel={handleWheel}>
			<div class="canvas-container">
				<canvas
					bind:this={canvas}
					on:mousedown={startDrawing}
					on:mousemove={onMouseMove}
					on:mouseup={stopDrawing}
					on:mouseleave={onMouseLeave}
					on:touchstart={onTouchStart}
					on:touchmove={onTouchMove}
					on:touchend={onTouchEnd}
					class="editor-canvas"
				></canvas>
			</div>
		</div>
	{:else}
		<div class="no-image">
			<p>No image loaded. Please upload a mask image to start editing.</p>
		</div>
	{/if}
</div>

<style>
	.editor-container {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 400px;
		background: #f8f9fa;
		border-radius: 8px;
		border: 1px solid #e9ecef;
		padding: 1rem;
	}

	.editor-controls {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
		padding: 0.5rem 1rem;
		background: white;
		border-radius: 6px;
		border: 1px solid #e9ecef;
	}

	.zoom-controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.zoom-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border: 1px solid #ddd;
		border-radius: 4px;
		background: white;
		cursor: pointer;
		transition: all 0.2s ease;
	}

	.zoom-btn:hover {
		border-color: #007acc;
		background: #f0f8ff;
	}

	.fit-btn {
		width: auto;
		padding: 0 0.5rem;
	}

	.zoom-level {
		min-width: 50px;
		text-align: center;
		font-size: 0.875rem;
		font-weight: 500;
		color: #333;
	}

	.image-info {
		font-size: 0.875rem;
		color: #666;
		font-family: monospace;
	}

	.canvas-wrapper {
		width: 800px;
		height: 500px;
		margin: 0 auto;
		display: flex;
		justify-content: center;
		align-items: center;
		overflow: hidden; /* Hide scrollbars completely */
		border-radius: 4px;
		background: white;
		border: 2px solid #ddd;
		position: relative;
	}

	.canvas-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	.editor-canvas {
		display: block;
		cursor: crosshair;
		border: 1px solid #ccc;
		border-radius: 2px;
		image-rendering: pixelated; /* Crisp edges for pixel art */
	}

	.no-image {
		text-align: center;
		color: #666;
		padding: 2rem;
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.no-image p {
		margin: 0;
		font-size: 1.1rem;
	}

	@media (max-width: 768px) {
		.editor-controls {
			flex-direction: column;
			gap: 0.5rem;
		}

		.zoom-controls {
			order: 2;
		}

		.image-info {
			order: 1;
		}
	}
</style>