# FUCCS Photobooth Web Application

**Kasadyaan Festival 2025 Digital Photobooth System**  
Foundation University - College of Computer Studies

## Project Overview

A modern React TypeScript web application for the Kasadyaan Festival photobooth, featuring real-time camera capture, dynamic photo gallery with mosaic display, and seamless backend integration.

## Features

### Capture Station
- Live webcam preview with camera controls
- Festival-themed overlay frames (4 options)
- Instant photo capture and preview
- Download photos locally
- Upload to gallery with progress feedback

### Display Gallery  
- **Mosaic Mode**: Photos form a "K" logo shape
- **Grid Mode**: Traditional gallery layout
- Real-time updates (3-second auto-refresh)
- QR code generation for photo sharing
- Photo detail modal with metadata

### Home Dashboard
- Live statistics (photo count, recent activity)
- Quick navigation to stations
- Festival branding and animations

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **Camera**: react-webcam
- **Animations**: Framer Motion
- **QR Codes**: qrcode.react
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Styling**: CSS3 with gradients and animations

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- Backend service running at http://localhost:8080
- Modern browser with camera support

### Installation

1. **Clone the repository**
```bash
git clone https://gitlab.com/FU_Attendance_Checker/fuccs-photobooth-webapp.git
cd fuccs-photobooth-webapp
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
# .env file is already configured
REACT_APP_API_URL=http://localhost:8080
```

4. **Start development server**
```bash
npm start
# App runs at http://localhost:3000
```

### Build for Production

```bash
npm run build
# Creates optimized build in /build directory
```

## Project Structure

```
src/
├── components/
│   ├── CaptureStation.tsx    # Camera interface component
│   ├── CaptureStation.css
│   ├── DisplayGallery.tsx    # Photo gallery component
│   ├── DisplayGallery.css
│   ├── HomePage.tsx          # Landing page
│   └── HomePage.css
├── services/
│   └── photoService.ts       # Backend API integration
├── config/
│   └── api.ts               # API endpoints & config
├── App.tsx                  # Main app component
└── App.css                  # Global styles
```

## API Integration

The app connects to the backend service with these endpoints:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/upload-photo` | Upload captured photos |
| GET | `/photos` | Get all photos with pagination |
| GET | `/photos/template/:name` | Get photos by event template |
| GET | `/uploads/*` | Serve static photo files |

## Customization

### Event Configuration
Edit `src/config/api.ts`:
```typescript
export const PHOTOBOOTH_CONFIG = {
  EVENT_NAME: 'Kasadyaan2025',    // Your event name
  BOOTH_ID: 'booth1',              // Booth identifier
  REFRESH_INTERVAL: 3000,          // Gallery refresh rate
  MAX_PHOTOS_DISPLAY: 100,         // Max photos in gallery
};
```

### Add Overlay Frames
Place PNG images in `public/overlays/`:
- Dimensions: 1280x720px
- Format: PNG with transparency
- Center area transparent for photo

### Theme Colors
Modify gradient in CSS files:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

## Multi-Screen Setup

Recommended for events:

1. **Capture Station** (Participant Screen)
   - URL: http://localhost:3000/capture
   - Touch screen recommended
   - Camera-facing setup

2. **Display Gallery** (Public Display)
   - URL: http://localhost:3000/gallery
   - TV or projector display
   - Auto-refreshes every 3 seconds

## Troubleshooting

### Camera Not Working
- Ensure HTTPS or localhost access
- Check browser camera permissions
- Try Chrome/Firefox browsers

### Photos Not Uploading
- Verify backend is running at http://localhost:8080
- Check network connectivity
- Inspect browser console for errors

### Gallery Not Updating
- Check backend `/photos` endpoint
- Verify CORS is enabled on backend
- Check browser console for API errors

## Development

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm test` | Run test suite |
| `npm run eject` | Eject from CRA (one-way) |

### Code Style
- TypeScript with strict mode
- Functional components with hooks
- CSS modules for styling
- Async/await for API calls

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Merge Request

## License

Foundation University - College of Computer Studies  
Kasadyaan Festival 2025

## Development Team

**Team SHIFT**

- Earl Estandarte
- Ryle Gabotero
- Rafael Udtohan
- Tery Mannhart

**Project**: FUCCS Kasadyaan Festival Photobooth  
**Event**: Kasadyaan Festival 2025

## Support

For issues or questions, contact:
- FUCCS Department
- Create issue in GitLab repository

---
