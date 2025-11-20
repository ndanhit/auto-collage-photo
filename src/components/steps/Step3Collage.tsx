'use client';

import { useCollageStore } from '@/store/useCollageStore';
import { getContainerDimensions, generateLayout } from '@/lib/collageUtils';
import { RefreshCw, Download, Loader2, X, Check, Palette } from 'lucide-react';
import { useRef, useState, useEffect, useMemo } from 'react';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const colors = [
    '#ffffff', '#f3f4f6', '#fee2e2', '#fce7f3', '#e0e7ff', '#dbeafe', '#d1fae5', '#fef3c7', '#000000'
];

export default function Step3Collage() {
    const { settings, images, layoutSeed, refreshLayout, removeImage, setBackgroundColor } = useCollageStore();
    const [showColorPicker, setShowColorPicker] = useState(false);
    const collageRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

    // Calculate container dimensions based on available width
    useEffect(() => {
        const updateSize = () => {
            // Max width for the collage container in the UI
            // Use smaller padding on mobile
            const padding = window.innerWidth < 640 ? 32 : 64;
            const maxWidth = Math.min(window.innerWidth - padding, 800);
            const dims = getContainerDimensions(settings.ratio, maxWidth);
            setContainerSize({ width: dims.width, height: dims.height });
        };

        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, [settings.ratio]);

    // Generate layout based on current images, container size, and seed
    const layout = useMemo(() => {
        if (containerSize.width === 0) return [];
        return generateLayout(images.length, containerSize.width, containerSize.height, layoutSeed);
    }, [images.length, containerSize.width, containerSize.height, layoutSeed]);

    const handleDownload = async () => {
        if (!collageRef.current) return;
        setIsDownloading(true);

        try {
            // Wait a bit for any images to fully load/render if needed
            await new Promise(resolve => setTimeout(resolve, 100));

            const canvas = await html2canvas(collageRef.current, {
                useCORS: true,
                scale: 2, // Higher quality
                backgroundColor: settings.backgroundColor
            });

            const link = document.createElement('a');
            link.download = `collage-${Date.now()}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (error) {
            console.error('Download failed:', error);
            alert('Failed to download collage. Please try again.');
        } finally {
            setIsDownloading(false);
        }
    };

    if (images.length === 0) {
        return <div className="text-center text-gray-500">No images selected. Please go back and select images.</div>;
    }

    return (
        <div className="flex flex-col items-center space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
                <button
                    onClick={refreshLayout}
                    className="flex items-center justify-center px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm text-sm sm:text-base"
                >
                    <RefreshCw size={18} className="mr-2" />
                    Shuffle Layout
                </button>
                <button
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    className={clsx(
                        "flex items-center justify-center px-4 py-2 bg-white border rounded-lg text-gray-700 hover:bg-gray-50 transition-all shadow-sm text-sm sm:text-base",
                        showColorPicker ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-200 hover:border-gray-300"
                    )}
                >
                    <Palette size={18} className="mr-2" />
                    Background
                </button>
                <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="flex items-center justify-center px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all shadow-sm disabled:opacity-70 text-sm sm:text-base"
                >
                    {isDownloading ? (
                        <Loader2 size={18} className="mr-2 animate-spin" />
                    ) : (
                        <Download size={18} className="mr-2" />
                    )}
                    Download Image
                </button>
            </div>

            {/* Color Picker Panel */}
            <AnimatePresence>
                {showColorPicker && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 flex gap-2 flex-wrap justify-center max-w-md"
                    >
                        {colors.map((color) => (
                            <button
                                key={color}
                                onClick={() => setBackgroundColor(color)}
                                className={clsx(
                                    "w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500",
                                    settings.backgroundColor === color ? "border-blue-500 scale-110 ring-2 ring-blue-200" : "border-gray-200"
                                )}
                                style={{ backgroundColor: color }}
                                aria-label={`Select color ${color}`}
                            >
                                {settings.backgroundColor === color && (
                                    <Check size={14} className={clsx("mx-auto", color === '#000000' ? 'text-white' : 'text-gray-800')} />
                                )}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Collage Container */}
            <div
                className="relative shadow-2xl transition-all duration-300"
                style={{
                    width: containerSize.width,
                    height: containerSize.height,
                    backgroundColor: settings.backgroundColor
                }}
            >
                {/* The actual collage content to capture */}
                <div
                    ref={collageRef}
                    className="w-full h-full relative overflow-hidden"
                    style={{ backgroundColor: settings.backgroundColor }}
                >
                    {layout.map((rect, i) => (
                        <motion.div
                            key={`${i}-${layoutSeed}`}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4, delay: i * 0.05 }}
                            className="absolute p-1" // Add padding for spacing/border effect if desired
                            style={{
                                left: rect.x,
                                top: rect.y,
                                width: rect.width,
                                height: rect.height,
                            }}
                        >
                            <div className="w-full h-full overflow-hidden relative group">
                                <img
                                    src={images[i]}
                                    alt={`Collage item ${i}`}
                                    className="w-full h-full object-cover"
                                />
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeImage(i);
                                    }}
                                    className="absolute top-2 right-2 bg-black/50 hover:bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 backdrop-blur-sm"
                                    title="Remove image"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-400 mt-4 text-center px-4">
                Tip: Click "Shuffle Layout" to try different arrangements.
            </p>
        </div>
    );
}
