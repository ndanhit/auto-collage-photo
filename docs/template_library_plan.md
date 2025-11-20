# Implementation Plan - Template Library

## Goal
Add pre-designed collage templates that users can select and apply to their photos with one click.

## User Review Required

> [!IMPORTANT]
> **Template Approach**: Templates will define fixed layout patterns (positions and sizes) rather than dynamic algorithms. This ensures consistent, professional-looking results.

> [!NOTE]
> **Initial Launch**: Starting with 10 templates across 4 categories. More can be added easily later.

---

## Proposed Changes

### Core Data Structure

#### [NEW] [src/types/template.ts](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/types/template.ts)

Define template structure:
```typescript
interface TemplateLayout {
  id: string;
  name: string;
  category: 'instagram' | 'facebook' | 'pinterest' | 'general';
  ratio: AspectRatio;
  minImages: number;
  maxImages: number;
  positions: TemplatePosition[];
  thumbnail: string; // Preview image
}

interface TemplatePosition {
  x: number; // percentage
  y: number; // percentage
  width: number; // percentage
  height: number; // percentage
}
```

#### [NEW] [src/data/templates.ts](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/data/templates.ts)

Pre-defined templates:
- **Instagram Story** (9:16): 3 layouts for 2-4 photos
- **Instagram Post** (1:1, 4:5): 4 layouts for 2-6 photos
- **Facebook Cover** (16:9): 2 layouts for 3-5 photos
- **Pinterest** (2:3): 1 layout for 4-6 photos

Total: 10 initial templates

---

### Store Updates

#### [MODIFY] [src/store/useCollageStore.ts](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/store/useCollageStore.ts)

Add template state:
```typescript
interface CollageState {
  // ... existing
  selectedTemplate: TemplateLayout | null;
  setTemplate: (template: TemplateLayout | null) => void;
}
```

---

### UI Components

#### [NEW] [src/components/TemplateGallery.tsx](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/components/TemplateGallery.tsx)

Gallery view with:
- Category tabs (All, Instagram, Facebook, Pinterest)
- Grid of template cards
- Preview thumbnails
- Template info (name, photo count)

#### [NEW] [src/components/TemplateCard.tsx](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/components/TemplateCard.tsx)

Individual template card:
- Thumbnail preview
- Template name
- Photo count badge
- Selected state indicator
- Click to select

#### [MODIFY] [src/components/steps/Step1Settings.tsx](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/components/steps/Step1Settings.tsx)

Add tabs:
- "Custom" tab (current ratio/color selection)
- "Templates" tab (new template gallery)
- Auto-switch to Custom when ratio is manually changed

---

### Layout Generation

#### [MODIFY] [src/lib/collageUtils.ts](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/src/lib/collageUtils.ts)

Update `generateLayout` function:
```typescript
export const generateLayout = (
  count: number,
  containerWidth: number,
  containerHeight: number,
  seed: number,
  template?: TemplateLayout | null
): Rect[] => {
  if (template) {
    return applyTemplateLayout(template, containerWidth, containerHeight, count);
  }
  // ... existing random layout logic
}
```

Add new function:
```typescript
const applyTemplateLayout = (
  template: TemplateLayout,
  width: number,
  height: number,
  imageCount: number
): Rect[] => {
  // Convert percentage positions to pixels
  // Handle cases where imageCount < template positions
  // Distribute images across available positions
}
```

---

### Template Previews

#### [NEW] [public/templates/](file:///Users/anh.nguyen/Workspace/personal/auto-collage-photo/public/templates/)

Generate preview images for each template:
- Use placeholder images
- Show layout structure
- 300x400px thumbnails
- Optimized PNGs

---

## Verification Plan

### Automated Tests
- Verify template data structure
- Test layout conversion (percentage to pixels)
- Test with different image counts

### Manual Verification
1. **Template Selection**:
   - Click each template
   - Verify preview updates
   - Check ratio auto-updates

2. **Image Application**:
   - Upload 2-6 photos
   - Apply different templates
   - Verify images fit correctly

3. **Edge Cases**:
   - More images than template positions
   - Fewer images than template positions
   - Switch between templates
   - Switch from template to custom

4. **Mobile**:
   - Template gallery scrolls smoothly
   - Cards are touch-friendly
   - Preview images load fast

---

## Implementation Notes

### Template Design Principles
1. **Professional layouts** - Inspired by popular social media posts
2. **Flexible** - Work with varying image counts
3. **Balanced** - Equal visual weight distribution
4. **Mobile-friendly** - Clear even on small screens

### Performance
- Lazy load template thumbnails
- Cache selected template in store
- Minimal re-renders on template change

### Future Enhancements
- User-submitted templates
- Seasonal templates (holidays)
- Animated template previews
- Template search/filter
