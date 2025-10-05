<script lang="ts">
	import FileUpload from '$lib/components/FileUpload.svelte';
	import BrushControls from '$lib/components/BrushControls.svelte';
	import MaskEditor from '$lib/components/MaskEditor.svelte';
	import ActionButtons from '$lib/components/ActionButtons.svelte';
	import { editorStore } from '$lib/stores/editor';

	let currentImage: HTMLImageElement | null = null;
	let currentCanvas: HTMLCanvasElement | null = null;
	let errorMessage = '';
	let showFileUpload = true;

	function handleImageLoaded(event: CustomEvent<{ image: HTMLImageElement; file: File }>) {
		currentImage = event.detail.image;
		errorMessage = '';
		showFileUpload = false;
	}

	function handleError(event: CustomEvent<{ message: string }>) {
		errorMessage = event.detail.message;
		setTimeout(() => {
			errorMessage = '';
		}, 5000);
	}

	function handleCanvasReady(event: CustomEvent<{ canvas: HTMLCanvasElement }>) {
		currentCanvas = event.detail.canvas;
	}

	function handleReplaceImage() {
		if (currentCanvas) {
			// Convert canvas to image and reload it
			const dataURL = currentCanvas.toDataURL('image/png');
			const img = new Image();
			img.onload = () => {
				currentImage = img;
				// Reset editor state
				editorStore.update(state => ({
					...state,
					canvasHistory: [],
					historyIndex: -1
				}));
			};
			img.src = dataURL;
		}
	}

	function handleNewImage() {
		showFileUpload = true;
		currentImage = null;
		currentCanvas = null;
		editorStore.update(state => ({
			...state,
			canvasHistory: [],
			historyIndex: -1,
			currentImage: null,
			isImageLoaded: false
		}));
	}
</script>

<svelte:head>
	<title>Mask Editor</title>
	<meta name="description" content="Binary mask image editor with brush tools" />
</svelte:head>

<div class="app">
	<header class="app-header">
		<h1>Mask Editor</h1>
		<p>Edit binary mask images with brush tools</p>
		{#if currentImage}
			<button class="new-image-btn" on:click={handleNewImage}>
				Load New Image
			</button>
		{/if}
	</header>

	<main class="app-main">
		{#if errorMessage}
			<div class="error-message">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
					<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>
					<line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" stroke-width="2"/>
					<line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" stroke-width="2"/>
				</svg>
				{errorMessage}
			</div>
		{/if}

		{#if showFileUpload}
			<div class="upload-section">
				<FileUpload
					on:imageLoaded={handleImageLoaded}
					on:error={handleError}
				/>
			</div>
		{:else}
			<div class="editor-layout">
				<div class="editor-sidebar">
					<BrushControls disabled={!currentImage} />
					<ActionButtons
						canvas={currentCanvas}
						onReplaceImage={handleReplaceImage}
					/>
				</div>

				<div class="editor-content">
					<MaskEditor
						image={currentImage}
						on:canvasReady={handleCanvasReady}
					/>
				</div>
			</div>
		{/if}
	</main>
</div>

<style>
	:global(body) {
		margin: 0;
		padding: 0;
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
		background: #ffffff;
		color: #333;
	}

	:global(*) {
		box-sizing: border-box;
	}

	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.app-header {
		padding: 1.5rem 2rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		text-align: center;
		position: relative;
	}

	.app-header h1 {
		margin: 0 0 0.5rem 0;
		font-size: 2rem;
		font-weight: 600;
	}

	.app-header p {
		margin: 0;
		opacity: 0.9;
		font-size: 1.1rem;
	}

	.new-image-btn {
		position: absolute;
		top: 1.5rem;
		right: 2rem;
		padding: 0.5rem 1rem;
		background: rgba(255, 255, 255, 0.2);
		border: 1px solid rgba(255, 255, 255, 0.3);
		border-radius: 6px;
		color: white;
		cursor: pointer;
		transition: all 0.2s ease;
		font-size: 0.875rem;
	}

	.new-image-btn:hover {
		background: rgba(255, 255, 255, 0.3);
	}

	.app-main {
		flex: 1;
		padding: 2rem;
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
	}

	.error-message {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 1rem;
		background: #fee;
		border: 1px solid #fcc;
		border-radius: 6px;
		color: #c33;
		margin-bottom: 1rem;
		animation: slideIn 0.3s ease;
	}

	@keyframes slideIn {
		from { opacity: 0; transform: translateY(-10px); }
		to { opacity: 1; transform: translateY(0); }
	}

	.upload-section {
		max-width: 600px;
		margin: 0 auto;
	}

	.editor-layout {
		display: grid;
		grid-template-columns: 300px 1fr;
		gap: 2rem;
		min-height: calc(100vh - 200px);
		max-height: calc(100vh - 100px);
	}

	.editor-sidebar {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.editor-content {
		display: flex;
		flex-direction: column;
	}

	@media (max-width: 1024px) {
		.editor-layout {
			grid-template-columns: 1fr;
			grid-template-rows: auto 1fr;
			height: auto;
		}

		.editor-sidebar {
			order: 2;
		}

		.editor-content {
			order: 1;
			min-height: 400px;
		}
	}

	@media (max-width: 768px) {
		.app-main {
			padding: 1rem;
		}

		.app-header {
			padding: 1rem;
		}

		.app-header h1 {
			font-size: 1.5rem;
		}

		.new-image-btn {
			position: static;
			margin-top: 1rem;
		}
	}
</style>