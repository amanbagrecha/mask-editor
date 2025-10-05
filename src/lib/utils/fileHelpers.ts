export function handleFileSelect(e: Event, callback: (file: File) => void) {
	const input = e.target as HTMLInputElement;
	if (input.files && input.files[0]) {
		callback(input.files[0]);
	}
}

export function handleFileDrop(e: DragEvent, callback: (file: File) => void) {
	e.preventDefault();
	if (e.dataTransfer?.files && e.dataTransfer.files[0]) {
		callback(e.dataTransfer.files[0]);
	}
}

export function preventDefaults(e: DragEvent) {
	e.preventDefault();
	e.stopPropagation();
}