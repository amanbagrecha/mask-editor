<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { isValidImageFile, loadImageFromFile, validateBinaryImage } from '$lib/utils/imageValidation';
	import { handleFileSelect, handleFileDrop, preventDefaults } from '$lib/utils/fileHelpers';

	const dispatch = createEventDispatcher<{
		imageLoaded: { image: HTMLImageElement; file: File };
		error: { message: string };
	}>();

	let dragOver = false;
	let fileInput: HTMLInputElement;

	async function processFile(file: File) {
		if (!isValidImageFile(file)) {
			dispatch('error', { message: 'Please select a PNG or JPG image file.' });
			return;
		}

		try {
			const image = await loadImageFromFile(file);

			// Create a temporary canvas to check if image is binary
			const tempCanvas = document.createElement('canvas');
			const tempCtx = tempCanvas.getContext('2d')!;
			tempCanvas.width = image.width;
			tempCanvas.height = image.height;
			tempCtx.drawImage(image, 0, 0);

			const imageData = tempCtx.getImageData(0, 0, image.width, image.height);

			if (!validateBinaryImage(imageData)) {
				dispatch('error', { message: 'Image must be binary (only black and white pixels).' });
				return;
			}

			dispatch('imageLoaded', { image, file });
		} catch (error) {
			dispatch('error', { message: 'Failed to load image file.' });
		}
	}

	function onFileSelect(e: Event) {
		handleFileSelect(e, processFile);
	}

	function onFileDrop(e: DragEvent) {
		dragOver = false;
		handleFileDrop(e, processFile);
	}

	function onDragOver(e: DragEvent) {
		preventDefaults(e);
		dragOver = true;
	}

	function onDragLeave(e: DragEvent) {
		preventDefaults(e);
		dragOver = false;
	}
</script>

<div class="upload-container">
	<div
		class="drop-zone"
		class:drag-over={dragOver}
		on:drop={onFileDrop}
		on:dragover={onDragOver}
		on:dragleave={onDragLeave}
		on:dragenter={preventDefaults}
		role="button"
		tabindex="0"
		on:click={() => fileInput.click()}
		on:keydown={(e) => e.key === 'Enter' && fileInput.click()}
	>
		<div class="upload-content">
			<svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M14 2H6C4.9 2 4 2.9 4 4v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6z" stroke="currentColor" stroke-width="2" fill="none"/>
				<polyline points="14,2 14,8 20,8" stroke="currentColor" stroke-width="2" fill="none"/>
				<line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" stroke-width="2"/>
				<line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" stroke-width="2"/>
				<polyline points="10,9 9,9 8,9" stroke="currentColor" stroke-width="2"/>
			</svg>
			<h3>Upload Mask Image</h3>
			<p>Drag & drop a binary mask image here, or click to select</p>
			<p class="file-info">Supports PNG and JPG files</p>
		</div>
	</div>

	<input
		bind:this={fileInput}
		type="file"
		accept="image/png,image/jpeg"
		on:change={onFileSelect}
		style="display: none;"
	/>
</div>

<style>
	.upload-container {
		width: 100%;
	}

	.drop-zone {
		border: 2px dashed #ccc;
		border-radius: 8px;
		padding: 2rem;
		text-align: center;
		cursor: pointer;
		transition: all 0.3s ease;
		background: #fafafa;
	}

	.drop-zone:hover,
	.drop-zone.drag-over {
		border-color: #007acc;
		background: #f0f8ff;
	}

	.upload-content svg {
		margin-bottom: 1rem;
		color: #666;
	}

	.upload-content h3 {
		margin: 0 0 0.5rem 0;
		color: #333;
		font-size: 1.25rem;
	}

	.upload-content p {
		margin: 0.25rem 0;
		color: #666;
	}

	.file-info {
		font-size: 0.875rem;
		color: #888;
	}
</style>