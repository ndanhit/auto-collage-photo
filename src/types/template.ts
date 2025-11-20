import { AspectRatio } from '@/store/useCollageStore';

export interface TemplatePosition {
    x: number; // percentage (0-100)
    y: number; // percentage (0-100)
    width: number; // percentage (0-100)
    height: number; // percentage (0-100)
}

export type TemplateCategory = 'instagram' | 'facebook' | 'pinterest' | 'general';

export interface TemplateLayout {
    id: string;
    name: string;
    category: TemplateCategory;
    ratio: AspectRatio;
    minImages: number;
    maxImages: number;
    positions: TemplatePosition[];
    thumbnail: string; // Path to preview image
    description?: string;
}
