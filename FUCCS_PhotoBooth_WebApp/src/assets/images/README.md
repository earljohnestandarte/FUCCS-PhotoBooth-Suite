# UI Images and Logo Assets

This directory contains static images and logos used throughout the application UI.

## Directory Purpose

Store all UI-related images that are imported directly into React components:
- School/University logos
- Event logos and branding
- UI icons (if not using icon libraries)
- Background images
- Decorative elements
- Partner/Sponsor logos

## File Organization

```
images/
├── logos/
│   ├── fu-logo.png           # Foundation University main logo
│   ├── fu-logo-white.png     # White version for dark backgrounds
│   ├── fu-logo-small.png     # Small version for headers
│   └── kasadyaan-logo.png    # Event logo
├── backgrounds/
│   └── [background images]
├── icons/
│   └── [custom icons]
├── sponsors/
│   └── [sponsor logos]
└── ui/
    └── [UI elements]
```

## Recommended File Formats

- **Logos**: PNG with transparency or SVG for scalability
- **Icons**: SVG preferred (scalable and small file size)
- **Backgrounds**: JPG for photos, PNG for graphics
- **UI Elements**: PNG with transparency or SVG

## Image Specifications

### Logos
- **Main Logo**: 500x500px minimum (PNG/SVG)
- **Header Logo**: 200x60px (PNG/SVG)
- **Favicon**: 32x32px and 192x192px (PNG)

### UI Images
- **Optimize**: Keep file sizes under 200KB
- **Format**: Use WebP for better compression (with PNG/JPG fallback)
- **Dimensions**: Size appropriately for usage

## Usage in Components

### Import and Use
```typescript
// Import image
import fuLogo from '@/assets/images/logos/fu-logo.png';
import { ReactComponent as KasadyaanLogo } from '@/assets/images/logos/kasadyaan-logo.svg';

// Use in component
const Header = () => (
  <header>
    <img src={fuLogo} alt="Foundation University" />
    <KasadyaanLogo className="event-logo" />
  </header>
);
```

### TypeScript Types
For TypeScript projects, you may need to declare module types for images:

```typescript
// src/types/images.d.ts
declare module '*.png' {
  const value: string;
  export default value;
}

declare module '*.svg' {
  import React from 'react';
  export const ReactComponent: React.FC<React.SVGProps<SVGSVGElement>>;
  const src: string;
  export default src;
}
```

## Naming Convention

```
[name]-[variant]-[size].[ext]

Examples:
- fu-logo-white.png
- fu-logo-small.svg
- kasadyaan-banner-2025.jpg
- sponsor-logo-gold.png
```

## Image Optimization

Before adding images:
1. **Compress**: Use tools like TinyPNG or ImageOptim
2. **Resize**: Don't use images larger than needed
3. **Format**: Choose appropriate format for content type
4. **Lazy Load**: Consider lazy loading for large images

## Color Guidelines

Foundation University Brand Colors:
- **Maroon**: #800000
- **Gold**: #FFD700
- **White**: #FFFFFF
- **Black**: #000000

## File Size Guidelines

- Logos: < 100KB
- Icons: < 20KB
- Backgrounds: < 500KB
- UI Elements: < 50KB

## Best Practices

1. **Always** provide alt text for accessibility
2. **Use SVG** for logos and icons when possible
3. **Optimize** all images before committing
4. **Version** logos with descriptive names
5. **Document** any special image requirements

---

Last Updated: October 29, 2025
Team SHIFT - FUCCS Photobooth Project
