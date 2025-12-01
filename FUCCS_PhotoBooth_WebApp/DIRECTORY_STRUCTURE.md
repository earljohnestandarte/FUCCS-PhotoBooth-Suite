# Directory Structure - FUCCS Photobooth Web App

## Overview
Complete directory structure for images, frames, and assets organization.

```
photobooth-frontend/
├── public/
│   ├── images/                    # Image assets
│   │   ├── captured/              # Captured photos (gitignored)
│   │   │   └── .gitkeep
│   │   ├── samples/               # Sample photos for testing
│   │   │   └── .gitkeep
│   │   └── README.md
│   │
│   └── overlays/                  # Overlay frames for photobooth
│       ├── default.svg            # Default frame (maroon/gold)
│       ├── simple.svg             # Simple elegant frame
│       ├── README.md              # Frame specifications
│       └── [user frames]          # PNG/SVG frames (gitignored)
│
├── src/
│   ├── assets/                   # Application assets
│   │   ├── frames/               # Frame components and templates
│   │   │   └── README.md
│   │   └── images/               # UI images and logos
│   │       ├── logos/            # School and event logos
│   │       ├── backgrounds/      # Background images
│   │       ├── icons/            # Custom UI icons
│   │       ├── sponsors/         # Sponsor/partner logos
│   │       ├── ui/              # UI design elements
│   │       └── README.md
│   │
│   ├── components/               # React components
│   │   ├── CaptureStation.tsx    # Camera capture with overlays
│   │   ├── DisplayGallery.tsx    # Photo gallery display
│   │   └── HomePage.tsx          # Landing page
│   │
│   ├── services/                 # API services
│   │   └── photoService.ts       # Backend integration
│   │
│   └── config/                   # Configuration
│       └── api.ts                # API endpoints
│
└── .gitignore                    # Excludes captured photos & user frames
```

## Directory Purposes

### `/public/images/captured/`
- **Purpose**: Temporary storage for captured photos during development
- **Access**: Direct URL access via `/images/captured/filename.jpg`
- **Git Status**: Ignored (photos not committed)

### `/public/images/samples/`
- **Purpose**: Sample photos for testing
- **Access**: Direct URL access via `/images/samples/filename.jpg`
- **Git Status**: Tracked (can commit test images)

### `/public/overlays/`
- **Purpose**: Festival frame overlays for photos
- **Access**: Direct URL access via `/overlays/filename.png`
- **Git Status**: Only SVG samples tracked, PNG/JPG ignored
- **Files**:
  - `default.svg` - Maroon/gold festival frame
  - `simple.svg` - Minimal elegant frame
  - User-uploaded PNG frames (not committed)

### `/src/assets/frames/`
- **Purpose**: Frame-related React components and utilities
- **Access**: ES6 imports in components
- **Git Status**: Fully tracked
- **Usage**: Programmatic frame generation

### `/src/assets/images/`
- **Purpose**: Static images for UI components
- **Access**: ES6 imports in components
- **Git Status**: Fully tracked
- **Usage**: Logos, icons, backgrounds, UI elements
- **Subdirectories**:
  - `logos/` - FU logo, event logos
  - `backgrounds/` - Background images
  - `icons/` - Custom SVG/PNG icons
  - `sponsors/` - Partner logos
  - `ui/` - UI design elements

## Adding New Frames

### Static Overlay Frames (Recommended)
1. Create PNG/SVG frame (1280x720px)
2. Place in `/public/overlays/`
3. Frame appears automatically in capture station

### Dynamic Frame Components
1. Create React component in `/src/assets/frames/`
2. Import and use in CaptureStation component
3. Allows programmatic manipulation

## File Formats

### Overlay Frames
- **PNG**: Best for complex designs with transparency
- **SVG**: Best for simple shapes and text (scalable)
- **Size**: 1280x720px (16:9 aspect ratio)
- **Transparency**: Required in center area

### Sample Photos
- **JPG/PNG**: For testing gallery display
- **Size**: Any (will be resized by app)
- **Purpose**: Development and testing only

## Git Configuration

### Ignored Patterns
```gitignore
# Captured photos
/public/images/captured/*
!/public/images/captured/.gitkeep

# User overlay frames
/public/overlays/*.png
/public/overlays/*.jpg
```

### Tracked Files
- SVG frame samples
- README files
- .gitkeep files
- Component files

## Best Practices

1. **Never commit** actual user photos
2. **Keep frames** under 500KB for performance
3. **Use SVG** for simple geometric frames
4. **Use PNG** for photographic/complex frames
5. **Test frames** with different photo types
6. **Document** new frame additions

## Frame Naming Convention

```
[event]_[style]_[version].[ext]

Examples:
- kasadyaan_formal_v1.png
- kasadyaan_fun_v2.svg
- foundation_minimal_v1.png
```

---

Last Updated: October 29, 2025
Team SHIFT - FUCCS Photobooth Project
