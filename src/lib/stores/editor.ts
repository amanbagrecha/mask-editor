import { writable } from 'svelte/store';

export interface BrushSettings {
	size: number;
	mode: 'paint' | 'erase';
}

export interface EditorState {
	brushSettings: BrushSettings;
	canvasHistory: ImageData[];
	historyIndex: number;
	currentImage: HTMLImageElement | null;
	isImageLoaded: boolean;
}

const initialState: EditorState = {
	brushSettings: {
		size: 20,
		mode: 'paint'
	},
	canvasHistory: [],
	historyIndex: -1,
	currentImage: null,
	isImageLoaded: false
};

export const editorStore = writable<EditorState>(initialState);

export const brushSettings = writable<BrushSettings>(initialState.brushSettings);

export function addToHistory(imageData: ImageData) {
	editorStore.update(state => {
		// Remove any history after current index if we're not at the end
		const newHistory = state.canvasHistory.slice(0, state.historyIndex + 1);
		newHistory.push(imageData);

		// Limit history to 50 states
		if (newHistory.length > 50) {
			newHistory.shift();
		} else {
			state.historyIndex++;
		}

		return {
			...state,
			canvasHistory: newHistory,
			historyIndex: newHistory.length - 1
		};
	});
}

export function undo() {
	editorStore.update(state => {
		if (state.historyIndex > 0) {
			return {
				...state,
				historyIndex: state.historyIndex - 1
			};
		}
		return state;
	});
}

export function redo() {
	editorStore.update(state => {
		if (state.historyIndex < state.canvasHistory.length - 1) {
			return {
				...state,
				historyIndex: state.historyIndex + 1
			};
		}
		return state;
	});
}

export function canUndo() {
	let canUndoValue = false;
	editorStore.subscribe(state => {
		canUndoValue = state.historyIndex > 0;
	})();
	return canUndoValue;
}

export function canRedo() {
	let canRedoValue = false;
	editorStore.subscribe(state => {
		canRedoValue = state.historyIndex < state.canvasHistory.length - 1;
	})();
	return canRedoValue;
}