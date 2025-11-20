import { AspectRatio } from '../store/useCollageStore';
import { TemplateLayout, TemplatePosition } from '@/types/template';

interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export const getContainerDimensions = (ratio: AspectRatio, maxWidth: number = 800) => {
    const [w, h] = ratio.split(':').map(Number);
    const aspect = w / h;

    // Calculate height based on maxWidth to fit within screen
    // If height is too large, scale down
    let width = maxWidth;
    let height = width / aspect;

    return { width, height, aspect };
};

// Convert template positions (percentages) to pixel coordinates
const applyTemplateLayout = (
    template: TemplateLayout,
    containerWidth: number,
    containerHeight: number,
    imageCount: number
): Rect[] => {
    const positions = template.positions.slice(0, imageCount);

    return positions.map((pos: TemplatePosition) => ({
        x: (pos.x / 100) * containerWidth,
        y: (pos.y / 100) * containerHeight,
        width: (pos.width / 100) * containerWidth,
        height: (pos.height / 100) * containerHeight,
    }));
};

// Simple recursive split algorithm
export const generateLayout = (
    count: number,
    containerWidth: number,
    containerHeight: number,
    seed: number,
    template?: TemplateLayout | null
): Rect[] => {
    // Use template layout if provided
    if (template) {
        return applyTemplateLayout(template, containerWidth, containerHeight, count);
    }

    // Otherwise use random layout
    if (count === 0) return [];
    if (count === 1) return [{ x: 0, y: 0, width: containerWidth, height: containerHeight }];

    const rects: Rect[] = [];

    // Helper to split a rect
    const split = (x: number, y: number, w: number, h: number, num: number, depth: number) => {
        if (num === 1) {
            rects.push({ x, y, width: w, height: h });
            return;
        }

        // Determine split direction based on aspect ratio of current rect
        // and some randomness from seed
        const isHorizontal = w > h;
        // const isHorizontal = (depth + seed) % 2 === 0; // Simple alternating split

        const splitCount1 = Math.ceil(num / 2);
        const splitCount2 = num - splitCount1;

        if (isHorizontal) {
            const w1 = w / 2; // Equal split for now
            split(x, y, w1, h, splitCount1, depth + 1);
            split(x + w1, y, w - w1, h, splitCount2, depth + 1);
        } else {
            const h1 = h / 2;
            split(x, y, w, h1, splitCount1, depth + 1);
            split(x, y + h1, w, h - h1, splitCount2, depth + 1);
        }
    };

    split(0, 0, containerWidth, containerHeight, count, 0);

    // Shuffle rects based on seed to give "refresh" effect
    // A simple pseudo-random shuffle
    const shuffled = [...rects];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = (Math.floor((seed * 13 + i * 7) % shuffled.length) + shuffled.length) % shuffled.length;
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
};
