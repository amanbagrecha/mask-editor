<script lang="ts">
	import { brushSettings } from '$lib/stores/editor';

	export let disabled = false;

	function toggleMode() {
		brushSettings.update(settings => ({
			...settings,
			mode: settings.mode === 'paint' ? 'erase' : 'paint'
		}));
	}
</script>

<div class="brush-controls" class:disabled>
	<div class="control-group">
		<label for="brush-size">Brush Size: {$brushSettings.size}px</label>
		<input
			id="brush-size"
			type="range"
			min="5"
			max="100"
			step="5"
			bind:value={$brushSettings.size}
			{disabled}
		/>
	</div>

	<div class="control-group">
		<div class="mode-label">Brush Mode</div>
		<div class="mode-buttons">
			<button
				class="mode-btn"
				class:active={$brushSettings.mode === 'paint'}
				on:click={() => brushSettings.update(s => ({ ...s, mode: 'paint' }))}
				{disabled}
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
					<path d="M4 20c0-1.5.5-2.5 2-3l14-14 3 3-14 14c-.5 1.5-1.5 2-3 2z" fill="currentColor"/>
					<path d="M18 2l4 4-2 2-4-4 2-2z" fill="currentColor"/>
				</svg>
				Paint
			</button>
			<button
				class="mode-btn"
				class:active={$brushSettings.mode === 'erase'}
				on:click={() => brushSettings.update(s => ({ ...s, mode: 'erase' }))}
				{disabled}
			>
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
					<path d="M16.24 3.56l4.95 4.94c.78.79.78 2.05 0 2.84L12 20.53a4.008 4.008 0 0 1-5.66 0L2.81 17c-.78-.79-.78-2.05 0-2.84l10.6-10.6c.79-.78 2.05-.78 2.83 0M4.22 15.58l3.54 3.53c.78.79 2.04.79 2.83 0l3.53-3.53-6.36-6.36-3.54 3.36z" fill="currentColor"/>
				</svg>
				Erase
			</button>
		</div>
	</div>

	<div class="brush-preview">
		<div class="preview-label">Preview:</div>
		<div
			class="brush-circle"
			style="width: {Math.min($brushSettings.size, 50)}px; height: {Math.min($brushSettings.size, 50)}px; background-color: {$brushSettings.mode === 'paint' ? 'white' : 'black'}; border: 2px solid {$brushSettings.mode === 'paint' ? 'black' : 'white'};"
		></div>
	</div>
</div>

<style>
	.brush-controls {
		padding: 1rem;
		background: #f8f9fa;
		border-radius: 8px;
		border: 1px solid #e9ecef;
	}

	.brush-controls.disabled {
		opacity: 0.5;
		pointer-events: none;
	}

	.control-group {
		margin-bottom: 1rem;
	}

	.control-group:last-child {
		margin-bottom: 0;
	}

	label,
	.mode-label {
		display: block;
		margin-bottom: 0.5rem;
		font-weight: 500;
		color: #333;
	}

	input[type="range"] {
		width: 100%;
		height: 6px;
		border-radius: 3px;
		background: #ddd;
		outline: none;
		-webkit-appearance: none;
		appearance: none;
	}

	input[type="range"]::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #007acc;
		cursor: pointer;
	}

	input[type="range"]::-moz-range-thumb {
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: #007acc;
		cursor: pointer;
		border: none;
	}

	.mode-buttons {
		display: flex;
		gap: 0.5rem;
	}

	.mode-btn {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border: 2px solid #ddd;
		border-radius: 6px;
		background: white;
		cursor: pointer;
		transition: all 0.2s ease;
		flex: 1;
		justify-content: center;
		font-size: 0.875rem;
	}

	.mode-btn:hover {
		border-color: #007acc;
	}

	.mode-btn.active {
		border-color: #007acc;
		background: #007acc;
		color: white;
	}

	.brush-preview {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.preview-label {
		font-weight: 500;
		color: #333;
	}

	.brush-circle {
		border-radius: 50%;
		min-width: 10px;
		min-height: 10px;
	}
</style>