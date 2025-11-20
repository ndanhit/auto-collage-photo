'use client';

import { useCollageStore } from '@/store/useCollageStore';
import { Upload, X, Plus, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GooglePhotosButton from '../GooglePhotosButton';

export default function Step2Upload() {
    const { images, addImage, removeImage, clearImages, selectedTemplate } = useCollageStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            Array.from(e.target.files).forEach((file) => {
                if (file.type.startsWith('image/')) {
                    const url = URL.createObjectURL(file);
                    addImage(url);
                }
            });
        }
        // Reset input so same files can be selected again if needed
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Select Photos</h3>
                <p className="text-gray-500 text-sm">Choose photos from your device to create your collage.</p>

                {/* Template Tip */}
                {selectedTemplate && (
                    <div className="mt-3 inline-block px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-700">
                            <span className="font-medium">{selectedTemplate.name}</span> works best with{' '}
                            {selectedTemplate.minImages === selectedTemplate.maxImages
                                ? `${selectedTemplate.minImages} photos`
                                : `${selectedTemplate.minImages}-${selectedTemplate.maxImages} photos`}
                        </p>
                    </div>
                )}

                {images.length > 0 && (
                    <button
                        onClick={clearImages}
                        className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                        title="Clear all photos"
                    >
                        <Trash2 size={16} />
                        Clear All
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <AnimatePresence>
                    {images.map((img, index) => (
                        <motion.div
                            key={img + index}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            layout
                            className="relative aspect-square rounded-xl overflow-hidden group shadow-sm border border-gray-100"
                        >
                            <img src={img} alt={`Upload ${index}`} className="w-full h-full object-cover" />
                            <button
                                onClick={() => removeImage(index)}
                                className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white shadow-sm"
                            >
                                <X size={16} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>

                <motion.button
                    layout
                    onClick={triggerFileInput}
                    className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                >
                    <Plus size={32} className="mb-2" />
                    <span className="text-sm font-medium">Add Photos</span>
                </motion.button>

                <GooglePhotosButton />
            </div>

            {images.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50/50">
                    <Upload size={48} className="mb-4 opacity-50" />
                    <p>No photos selected yet</p>
                    <button
                        onClick={triggerFileInput}
                        className="mt-4 text-blue-600 font-medium hover:underline"
                    >
                        Click to upload
                    </button>
                    {(process.env.NEXT_PUBLIC_GOOGLE_API_KEY && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && process.env.NEXT_PUBLIC_GOOGLE_APP_ID) && (
                        <>
                            <div className="mt-4 flex items-center gap-2">
                                <span className="text-xs text-gray-400">OR</span>
                            </div>
                            <div className="mt-2 scale-90">
                                <GooglePhotosButton />
                            </div>
                        </>
                    )}
                </div>
            )}

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                multiple
                className="hidden"
            />
        </div>
    );
}
