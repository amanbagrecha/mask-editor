<script lang="ts">
	import { editorStore, undo, redo } from '$lib/stores/editor';
	import { downloadCanvasAsPNG } from '$lib/utils/canvasHelpers';

	export let canvas: HTMLCanvasElement | null = null;
	export let onReplaceImage: () => void = () => {};

	$: canUndo = $editorStore.historyIndex > 0;
	$: canRedo = $editorStore.historyIndex < $editorStore.canvasHistory.length - 1;
	$: canSave = $editorStore.isImageLoaded && canvas !== null;

	function handleUndo() {
		if (canUndo) {
			undo();
		}
	}

	function handleRedo() {
		if (canRedo) {
			redo();
		}
	}

	function handleSave() {
		if (canvas) {
			downloadCanvasAsPNG(canvas);
		}
	}

	function handleReplace() {
		onReplaceImage();
	}
</script>

<div class="action-buttons">
	<div class="button-group">
		<button
			class="action-btn"
			on:click={handleUndo}
			disabled={!canUndo}
			title="Undo (Ctrl+Z)"
		>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M3 7v6h6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
				<path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
			</svg>
			Undo
		</button>

		<button
			class="action-btn"
			on:click={handleRedo}
			disabled={!canRedo}
			title="Redo (Ctrl+Y)"
		>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M21 7v6h-6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
				<path d="M3 17a9 9 0 019-9 9 9 0 016 2.3L21 13" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
			</svg>
			Redo
		</button>
	</div>

	<div class="button-group">
		<button
			class="action-btn save-btn"
			on:click={handleSave}
			disabled={!canSave}
			title="Save as PNG"
		>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" stroke-width="2" fill="none"/>
				<polyline points="17,21 17,13 7,13 7,21" stroke="currentColor" stroke-width="2" fill="none"/>
				<polyline points="7,3 7,8 15,8" stroke="currentColor" stroke-width="2" fill="none"/>
			</svg>
			Save
		</button>

		<button
			class="action-btn replace-btn"
			on:click={handleReplace}
			disabled={!canSave}
			title="Replace with edited mask"
		>
			<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<polyline points="1 4 1 10 7 10" stroke="currentColor" stroke-width="2" fill="none"/>
				<polyline points="23 20 23 14 17 14" stroke="currentColor" stroke-width="2" fill="none"/>
				<path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" stroke-width="2" fill="none"/>
			</svg>
			Replace
		</button>
	</div>
</div>

<style>
	.action-buttons {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 1rem;
		background: #f8f9fa;
		border-radius: 8px;
		border: 1px solid #e9ecef;
		flex-wrap: wrap;
	}

	.button-group {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
		min-width: 0;
	}

	.action-btn {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border: 1px solid #ddd;
		border-radius: 6px;
		background: white;
		cursor: pointer;
		transition: all 0.2s ease;
		font-size: 0.875rem;
		color: #333;
		white-space: nowrap;
		min-width: 0;
		flex-shrink: 0;
	}

	.action-btn:hover:not(:disabled) {
		border-color: #007acc;
		background: #f0f8ff;
	}

	.action-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.save-btn:hover:not(:disabled) {
		border-color: #28a745;
		background: #f0fff4;
		color: #28a745;
	}

	.replace-btn:hover:not(:disabled) {
		border-color: #ffc107;
		background: #fffbf0;
		color: #ffc107;
	}

	@media (max-width: 768px) {
		.action-buttons {
			flex-direction: column;
			gap: 0.75rem;
		}

		.button-group {
			justify-content: center;
			width: 100%;
		}

		.action-btn {
			flex: 1;
			min-width: 80px;
			justify-content: center;
		}
	}

	@media (max-width: 480px) {
		.button-group {
			flex-direction: column;
		}

		.action-btn {
			width: 100%;
		}
	}
</style>