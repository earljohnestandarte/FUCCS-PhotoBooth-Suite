# Frame Assets

This directory contains frame-related assets that are imported directly into the application components.

## Directory Purpose

While public overlay frames (in `/public/overlays/`) are loaded dynamically, this directory is for:
- Frame components used in the UI
- Frame templates for programmatic generation
- Frame-related icons and graphics
- Base frame designs that need processing

## File Types

- **SVG Components**: React components that render frames
- **Base Templates**: Template files for generating frames
- **Icons**: Frame-related icons for UI elements
- **Utilities**: Helper files for frame manipulation

## Usage

Import frames directly in your components:

```typescript
import FrameComponent from '@/assets/frames/FrameComponent';
import { frameTemplate } from '@/assets/frames/templates';
```

## Frame Component Example

```typescript
// FrameComponent.tsx
export const FrameComponent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="frame-wrapper">
      {children}
      <div className="frame-overlay" />
    </div>
  );
};
```

## Note

For user-selectable overlay frames, use `/public/overlays/` directory instead.
