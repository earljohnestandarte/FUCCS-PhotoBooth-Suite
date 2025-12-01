# Image Assets Usage Guide

## Quick Start

### 1. Add Your Images

Place your image files in the appropriate subdirectory:
- **School logos** → `logos/`
- **Event backgrounds** → `backgrounds/`
- **Custom icons** → `icons/`
- **Sponsor logos** → `sponsors/`
- **UI elements** → `ui/`

### 2. Import in Components

```typescript
// Import regular images
import fuLogo from '@/assets/images/logos/fu-logo.png';

// Import SVG as React Component
import { ReactComponent as FULogoSVG } from '@/assets/images/logos/fu-logo.svg';

// Import multiple images
import kasadyaanLogo from '@/assets/images/logos/kasadyaan-logo.png';
import backgroundPattern from '@/assets/images/backgrounds/festival-bg.jpg';
```

### 3. Use in JSX

```tsx
// Regular image
<img src={fuLogo} alt="Foundation University" className="school-logo" />

// SVG component (can style with CSS)
<FULogoSVG className="logo-svg" style={{ fill: '#800000' }} />

// Background image
<div style={{ backgroundImage: `url(${backgroundPattern})` }}>
  {/* Content */}
</div>
```

## Example Component

```tsx
import React from 'react';
import { ReactComponent as FULogo } from '@/assets/images/logos/fu-logo.svg';
import kasadyaanBanner from '@/assets/images/ui/kasadyaan-banner.png';
import './Header.css';

const Header: React.FC = () => {
  return (
    <header className="app-header">
      <div className="logo-section">
        <FULogo className="fu-logo" />
        <img src={kasadyaanBanner} alt="Kasadyaan 2025" className="event-banner" />
      </div>
      <nav>
        {/* Navigation items */}
      </nav>
    </header>
  );
};

export default Header;
```

## CSS Styling

```css
/* Style imported images */
.fu-logo {
  width: 80px;
  height: 80px;
  /* SVG specific - can change colors */
  fill: #800000;
}

.event-banner {
  max-width: 200px;
  height: auto;
}

/* Background image usage */
.hero-section {
  background-image: url('/src/assets/images/backgrounds/hero-bg.jpg');
  background-size: cover;
  background-position: center;
}
```

## File Naming Examples

```
logos/
├── fu-logo.svg              # Main logo
├── fu-logo-white.svg        # White variant
├── fu-logo-small.png        # Small size
├── kasadyaan-logo.svg       # Event logo
└── kasadyaan-logo-2025.png  # Year-specific

backgrounds/
├── hero-bg.jpg             # Hero section background
├── gallery-pattern.png     # Repeating pattern
└── festival-bg.webp        # Optimized background

icons/
├── camera-custom.svg       # Custom camera icon
├── gallery-icon.png        # Gallery icon
└── share-icon.svg          # Share button icon
```

## Best Practices

### 1. Optimize Before Import
```bash
# Use image optimization tools
- TinyPNG for PNG files
- SVGO for SVG files
- Sharp/ImageMagick for batch processing
```

### 2. Use Appropriate Formats
- **SVG**: Logos, icons, simple graphics
- **PNG**: Images with transparency
- **JPG**: Photos, complex images
- **WebP**: Modern format (with fallback)

### 3. Responsive Images
```tsx
// Provide multiple sizes
<picture>
  <source media="(max-width: 768px)" srcSet={logoSmall} />
  <source media="(min-width: 769px)" srcSet={logoLarge} />
  <img src={logoDefault} alt="Logo" />
</picture>
```

### 4. Lazy Loading
```tsx
// For non-critical images
<img 
  src={sponsorLogo} 
  alt="Sponsor" 
  loading="lazy"
/>
```

## TypeScript Support

The project includes type declarations in `src/types/images.d.ts` for all common image formats. This enables TypeScript to understand image imports.

## Common Issues & Solutions

### Issue: Image not displaying
**Solution**: Check the import path is correct and file exists

### Issue: SVG component not working
**Solution**: Ensure you're using `ReactComponent` named export

### Issue: TypeScript error on import
**Solution**: Check `images.d.ts` includes your file extension

### Issue: Large file size
**Solution**: Optimize images before importing (keep under 200KB)

---

For more information, see the main README in this directory.
