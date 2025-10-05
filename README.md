# Mask Editor

A SvelteKit application for editing binary mask images using brush tools.

## Features

- **File Upload**: Drag & drop or click to upload PNG/JPG images
- **Binary Validation**: Ensures uploaded images contain only black and white pixels
- **Brush Tools**:
  - Adjustable circular brush size (5-100px)
  - Paint mode (adds white pixels)
  - Erase mode (adds black pixels)
- **History Management**: Undo/redo functionality with 50-state history
- **Export Options**:
  - Save edited mask as PNG
  - Replace current image with edited version
- **Responsive Design**: Works on desktop and mobile devices

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

1. Clone the repository or extract the project files
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

### Type Checking

```bash
npm run check
```

## Usage

1. **Upload an Image**:
   - Drag and drop a binary mask image onto the upload area, or
   - Click the upload area to select a file
   - Supported formats: PNG, JPG
   - Image must contain only pure black (0,0,0) and white (255,255,255) pixels

2. **Edit the Mask**:
   - Adjust brush size using the slider (5-100px)
   - Switch between Paint (white) and Erase (black) modes
   - Click and drag on the canvas to edit the mask
   - Use Undo/Redo buttons to navigate edit history

3. **Save Your Work**:
   - **Save**: Download the edited mask as a PNG file
   - **Replace**: Use the edited mask as the new base image for further editing
   - **Load New Image**: Start over with a different mask

## Technical Details

- **Framework**: SvelteKit with TypeScript
- **Canvas**: HTML5 Canvas API for high-performance editing
- **Styling**: Custom CSS with responsive design
- **File Handling**: Client-side processing using FileReader API
- **History Management**: Canvas state snapshots for undo/redo

## Browser Support

Modern browsers with Canvas API support:
- Chrome/Edge 88+
- Firefox 85+
- Safari 14+

## License

This project is provided as-is for educational and development purposes.