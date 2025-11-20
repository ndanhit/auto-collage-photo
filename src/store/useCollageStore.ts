import { create } from 'zustand';

export type AspectRatio = '4:5' | '9:16' | '1:1';

interface CollageState {
    step: number;
    settings: {
        ratio: AspectRatio;
        backgroundColor: string;
    };
    images: string[]; // URLs for preview
    layoutSeed: number;

    setStep: (step: number) => void;
    setAspectRatio: (ratio: AspectRatio) => void;
    setBackgroundColor: (color: string) => void;
    setImages: (images: string[]) => void;
    addImage: (image: string) => void;
    removeImage: (index: number) => void;
    refreshLayout: () => void;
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

    setStep: (step) => set({ step }),
    setAspectRatio: (ratio) => set((state) => ({ settings: { ...state.settings, ratio } })),
    setBackgroundColor: (backgroundColor) => set((state) => ({ settings: { ...state.settings, backgroundColor } })),
    setImages: (images) => set({ images }),
    addImage: (image) => set((state) => ({ images: [...state.images, image] })),
    removeImage: (index) => set((state) => ({ images: state.images.filter((_, i) => i !== index) })),
    refreshLayout: () => set((state) => ({ layoutSeed: state.layoutSeed + 1 })),
    reset: () => set({
        step: 1,
        settings: { ratio: '4:5', backgroundColor: '#ffffff' },
        images: [],
        layoutSeed: 0
    }),
}));
