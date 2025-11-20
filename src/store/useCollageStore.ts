import { create } from 'zustand';
import { TemplateLayout } from '@/types/template';

export type AspectRatio = string;

interface CollageState {
    step: number;
    settings: {
        ratio: AspectRatio;
        backgroundColor: string;
    };
    images: string[]; // URLs for preview
    layoutSeed: number;
    selectedTemplate: TemplateLayout | null;

    setStep: (step: number) => void;
    setAspectRatio: (ratio: AspectRatio) => void;
    setBackgroundColor: (color: string) => void;
    setImages: (images: string[]) => void;
    addImage: (image: string) => void;
    removeImage: (index: number) => void;
    clearImages: () => void;
    refreshLayout: () => void;
    setTemplate: (template: TemplateLayout | null) => void;
    reset: () => void;
}

export const useCollageStore = create<CollageState>((set) => ({
    step: 1,
    settings: {
        ratio: '4:5',
        backgroundColor: '#ffffff',
    },
    images: [],
    layoutSeed: 0,
    selectedTemplate: null,

    setStep: (step) => set({ step }),
    setAspectRatio: (ratio) => set((state) => ({
        settings: { ...state.settings, ratio },
        selectedTemplate: null // Clear template when manually changing ratio
    })),
    setBackgroundColor: (backgroundColor) => set((state) => ({ settings: { ...state.settings, backgroundColor } })),
    setImages: (images) => set({ images }),
    addImage: (image) => set((state) => ({ images: [...state.images, image] })),
    removeImage: (index) => set((state) => ({ images: state.images.filter((_, i) => i !== index) })),
    clearImages: () => set({ images: [] }),
    refreshLayout: () => set((state) => ({ layoutSeed: state.layoutSeed + 1 })),
    setTemplate: (template) => set((state) => ({
        selectedTemplate: template,
        settings: template ? { ...state.settings, ratio: template.ratio } : state.settings
    })),
    reset: () => set({
        step: 1,
        settings: { ratio: '4:5', backgroundColor: '#ffffff' },
        images: [],
        layoutSeed: 0,
        selectedTemplate: null
    }),
}));
