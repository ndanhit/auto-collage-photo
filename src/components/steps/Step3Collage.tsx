'use client';

import { useCollageStore } from '@/store/useCollageStore';
import { getContainerDimensions, generateLayout } from '@/lib/collageUtils';
import { RefreshCw, Download, Loader2, X, Check, Palette } from 'lucide-react';
import { useRef, useState, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const colors = [
    '#ffffff', '#f3f4f6', '#fee2e2', '#fce7f3', '#e0e7ff', '#dbeafe', '#d1fae5', '#fef3c7', '#000000'
];

const shareMessages = [
    'Check out my beautiful collage! 📸',
    'Just created this amazing photo collage! ✨',
    'My memories in one perfect frame! 💫',
    'Love how this turned out! 🎨',
    'Captured some special moments! 📷',
    'Made this collage with my favorite photos! 💕',
    'Bringing my photos together! 🌟',
    'My latest photo creation! 🖼️',
    'Collage magic in action! ✨',
    'These moments deserve to be shared! 💝'
];

const getRandomShareMessage = () => {
    return shareMessages[Math.floor(Math.random() * shareMessages.length)];
};

export interface Step3CollageRef {
    download: () => void;
}

const Step3Collage = forwardRef<Step3CollageRef>((props, ref) => {
    const { settings, images, layoutSeed, refreshLayout, removeImage, setBackgroundColor, selectedTemplate, originalFiles, setEnablePadding } = useCollageStore();
    const [showColorPicker, setShowColorPicker] = useState(false);
    const collageRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
    const [imagesLoadedCount, setImagesLoadedCount] = useState(0);
    const [isLayoutReady, setIsLayoutReady] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);

    // Detect mobile device
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
        };
        checkMobile();
    }, []);

    // Reset loaded count when layout changes
    useEffect(() => {
        setImagesLoadedCount(0);
        setIsLayoutReady(false);
    }, [layoutSeed, images.length, selectedTemplate, settings.ratio]);

    // Check if all images are loaded with timeout fallback
    useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        
        if (images.length > 0 && imagesLoadedCount === images.length) {
            // All images loaded successfully
            const timer = setTimeout(() => setIsLayoutReady(true), 300);
            return () => clearTimeout(timer);
        } else if (images.length === 0) {
            // No images to load
            setIsLayoutReady(true);
        } else if (images.length > 0) {
            // Set timeout fallback to prevent infinite loading
            timeoutId = setTimeout(() => {
                console.warn('Image loading timeout - forcing layout ready', {
                    totalImages: images.length,
                    loadedCount: imagesLoadedCount,
                    missingImages: images.length - imagesLoadedCount
                });
                setIsLayoutReady(true);
            }, 10000); // 10 second timeout
        }

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, [imagesLoadedCount, images.length]);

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

    // Generate layout based on current images, container size, seed, and template
    const layout = useMemo(() => {
        if (containerSize.width === 0) return [];
        return generateLayout(images.length, containerSize.width, containerSize.height, layoutSeed, selectedTemplate);
    }, [images.length, containerSize.width, containerSize.height, layoutSeed, selectedTemplate]);

    // Expose download function to parent
    useImperativeHandle(ref, () => ({
        download: handleDownload
    }));

    const saveToDevice = async (blob: Blob) => {
        try {
            // First try Web Share API for better mobile experience
            if (navigator.share && navigator.canShare) {
                const extension = blob.type === 'image/jpeg' ? 'jpg' : 'png';
                const file = new File([blob], `collage-${Date.now()}.${extension}`, { type: blob.type });
                
                if (navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        files: [file],
                        title: 'Auto Collage Photo',
                        text: getRandomShareMessage()
                    });
                    setShowSuccessMessage(true);
                    setTimeout(() => setShowSuccessMessage(false), 3000);
                    return;
                }
            }
            
            // For iOS devices, try to open image in new tab which allows saving to Photos
            if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
                const url = URL.createObjectURL(blob);
                const newWindow = window.open(url, '_blank');
                if (newWindow) {
                    setTimeout(() => {
                        URL.revokeObjectURL(url);
                        newWindow.close();
                    }, 3000);
                    return;
                }
            }
            
            // Fallback for other devices
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const extension = blob.type === 'image/jpeg' ? 'jpg' : 'png';
            link.download = `collage-${Date.now()}.${extension}`;
            link.href = url;
            link.style.display = 'none';
            document.body.appendChild(link);
            
            setTimeout(() => {
                link.click();
                document.body.removeChild(link);
                setTimeout(() => URL.revokeObjectURL(url), 100);
            }, 10);
            
        } catch (error) {
            if (error instanceof Error && error.name !== 'AbortError') {
                console.error('Save to device failed:', error);
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                const extension = blob.type === 'image/jpeg' ? 'jpg' : 'png';
                link.download = `collage-${Date.now()}.${extension}`;
                link.href = url;
                link.style.display = 'none';
                document.body.appendChild(link);
                setTimeout(() => {
                    link.click();
                    document.body.removeChild(link);
                    setTimeout(() => URL.revokeObjectURL(url), 100);
                }, 10);
            }
        }
    };

    const handleDownload = async () => {
        if (!collageRef.current) return;
        setIsDownloading(true);

        try {
            // Create canvas manually to avoid oklab color parsing issues
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('Failed to get canvas context');

            // Use 2x resolution for good quality without huge file sizes
            const scaleFactor = 2;
            
            // Set canvas size with border padding
            canvas.width = (containerSize.width + (settings.enablePadding ? 2 : 0)) * scaleFactor;
            canvas.height = (containerSize.height + (settings.enablePadding ? 2 : 0)) * scaleFactor;

            // Enable highest quality image rendering
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            
            // Set quality rendering hints for better results
            ctx.globalCompositeOperation = 'source-over';
            ctx.filter = 'none'; // Disable any browser filters that might degrade quality

            // Fill background
            ctx.fillStyle = settings.backgroundColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw each image
            const imagePromises = layout.map(async (rect, i) => {
                return new Promise<void>((resolve, reject) => {
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    
                    // Optimize image loading for quality
                    img.decoding = 'sync'; // Ensure complete loading before processing
                    img.loading = 'eager'; // Load immediately for processing

                    img.onload = () => {
                        try {
                            // Calculate target dimensions with padding
                            const paddingOffset = settings.enablePadding ? 2 : 0;
                            const targetWidth = (rect.width - paddingOffset) * scaleFactor;
                            const targetHeight = (rect.height - paddingOffset) * scaleFactor;
                            const targetX = (rect.x + (settings.enablePadding ? 1 : 0) + (settings.enablePadding ? 1 : 0)) * scaleFactor;
                            const targetY = (rect.y + (settings.enablePadding ? 1 : 0) + (settings.enablePadding ? 1 : 0)) * scaleFactor;

                            // High-quality image scaling approach
                            const imgRatio = img.width / img.height;
                            const targetRatio = targetWidth / targetHeight;

                            let sourceX = 0, sourceY = 0, sourceWidth = img.width, sourceHeight = img.height;
                            
                            // Smart cropping - minimize crop amount for better quality
                            if (Math.abs(imgRatio - targetRatio) < 0.1) {
                                // Ratios are similar - minimal cropping needed
                                // Use full image with slight letterboxing if needed
                                if (imgRatio > targetRatio) {
                                    sourceWidth = img.height * targetRatio;
                                    sourceX = (img.width - sourceWidth) / 2;
                                } else {
                                    sourceHeight = img.width / targetRatio;
                                    sourceY = (img.height - sourceHeight) / 2;
                                }
                            } else {
                                // Significant ratio difference - use smart cropping
                                if (imgRatio > targetRatio) {
                                    // Image is wider - crop from sides, preserve center
                                    sourceWidth = img.height * targetRatio;
                                    sourceX = (img.width - sourceWidth) / 2;
                                } else {
                                    // Image is taller - crop from top/bottom, preserve center/upper portion
                                    sourceHeight = img.width / targetRatio;
                                    sourceY = (img.height - sourceHeight) * 0.3; // Crop more from bottom
                                }
                            }

                            // Apply high-quality rendering for this specific image
                            ctx.save();
                            ctx.imageSmoothingEnabled = true;
                            ctx.imageSmoothingQuality = 'high';
                            
                            // Multi-step scaling for very large scale differences
                            const scaleDiff = Math.max(targetWidth / sourceWidth, targetHeight / sourceHeight);
                            
                            if (scaleDiff > 3) {
                                // Large scaling - use intermediate canvas for better quality
                                const tempCanvas = document.createElement('canvas');
                                const tempCtx = tempCanvas.getContext('2d');
                                if (tempCtx) {
                                    // First pass: scale to 2x target size
                                    const intermediateWidth = targetWidth * 1.5;
                                    const intermediateHeight = targetHeight * 1.5;
                                    tempCanvas.width = intermediateWidth;
                                    tempCanvas.height = intermediateHeight;
                                    
                                    tempCtx.imageSmoothingEnabled = true;
                                    tempCtx.imageSmoothingQuality = 'high';
                                    
                                    // Draw to intermediate canvas
                                    tempCtx.drawImage(
                                        img,
                                        sourceX, sourceY, sourceWidth, sourceHeight,
                                        0, 0, intermediateWidth, intermediateHeight
                                    );
                                    
                                    // Second pass: scale down to final size
                                    ctx.drawImage(
                                        tempCanvas,
                                        0, 0, intermediateWidth, intermediateHeight,
                                        targetX, targetY, targetWidth, targetHeight
                                    );
                                } else {
                                    // Fallback to direct scaling
                                    ctx.drawImage(
                                        img,
                                        sourceX, sourceY, sourceWidth, sourceHeight,
                                        targetX, targetY, targetWidth, targetHeight
                                    );
                                }
                            } else {
                                // Normal scaling - direct draw with high quality
                                ctx.drawImage(
                                    img,
                                    sourceX, sourceY, sourceWidth, sourceHeight,
                                    targetX, targetY, targetWidth, targetHeight
                                );
                            }
                            
                            ctx.restore();
                            resolve();
                        } catch (err) {
                            reject(err);
                        }
                    };

                    img.onerror = () => reject(new Error(`Failed to load image ${i}`));
                    
                    if (originalFiles && originalFiles[i]) {
                        img.src = URL.createObjectURL(originalFiles[i]);
                    } else {
                        img.src = images[i];
                    }
                });
            });

            // Wait for all images to be drawn
            await Promise.all(imagePromises);

            // Convert to blob with maximum quality settings
            const useHighQualityJPEG = true;
            
            // Use optimal quality setting - 0.98 provides near-lossless quality with much smaller file size than 1.0
            const jpegQuality = 0.98;
            
            canvas.toBlob((blob) => {
                if (!blob) {
                    throw new Error('Failed to create image blob');
                }

                if (isMobile) {
                    saveToDevice(blob);
                } else {
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    const extension = useHighQualityJPEG ? 'jpg' : 'png';
                    link.download = `collage-${Date.now()}.${extension}`;
                    link.href = url;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setTimeout(() => URL.revokeObjectURL(url), 100);
                }
            }, useHighQualityJPEG ? 'image/jpeg' : 'image/png', useHighQualityJPEG ? jpegQuality : undefined);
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
            {/* Success Message for Mobile */}
            <AnimatePresence>
                {showSuccessMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed top-4 left-4 right-4 z-50 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center"
                    >
                        <Check size={20} className="mr-2" />
                        <span>Photo saved successfully!</span>
                    </motion.div>
                )}
            </AnimatePresence>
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
                    {isMobile ? 'Save Photo' : 'Download Image'}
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
                    width: containerSize.width + (settings.enablePadding ? 2 : 0),
                    height: containerSize.height + (settings.enablePadding ? 2 : 0),
                    backgroundColor: settings.backgroundColor,
                    padding: settings.enablePadding ? '1px' : '0'
                }}
            >
                {/* Loading Overlay */}
                <AnimatePresence>
                    {!isLayoutReady && (
                        <motion.div
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-20 bg-gray-100 flex flex-col items-center justify-center p-4"
                        >
                            <Loader2 size={40} className="text-blue-500 animate-spin mb-2" />
                            <p className="text-sm text-gray-500 font-medium mb-1">Rendering collage...</p>
                            {images.length > 0 && (
                                <button
                                    onClick={() => {
                                        setIsLayoutReady(true);
                                    }}
                                    className="text-xs text-blue-600 hover:text-blue-800 underline"
                                >
                                    Skip waiting
                                </button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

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
                            className="absolute"
                            style={{
                                left: rect.x,
                                top: rect.y,
                                width: rect.width,
                                height: rect.height,
                                padding: settings.enablePadding ? '1px' : '0',
                            }}
                        >
                            <div
                                className="w-full h-full overflow-hidden relative group cursor-pointer"
                                onClick={() => setSelectedImageIndex(selectedImageIndex === i ? null : i)}
                            >
                                <img
                                    src={images[i]}
                                    alt={`Collage item ${i}`}
                                    className="w-full h-full object-cover"
                                    onLoad={() => {
                                        setImagesLoadedCount(prev => prev + 1);
                                    }}
                                    onError={(e) => {
                                        console.error(`Failed to load image ${i}:`, images[i]);
                                        setImagesLoadedCount(prev => prev + 1); // Still count as "processed" even if failed
                                    }}
                                />
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeImage(i);
                                        setSelectedImageIndex(null);
                                    }}
                                    className={clsx(
                                        "absolute top-2 right-2 bg-black/50 hover:bg-red-500 text-white p-1.5 rounded-full transition-all duration-200 backdrop-blur-sm",
                                        selectedImageIndex === i ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                    )}
                                    title="Remove image"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Padding Toggle */}
            <div className="w-full flex justify-end px-1">
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">Spacing</span>
                    <button
                        onClick={() => setEnablePadding(!settings.enablePadding)}
                        className={clsx(
                            "relative w-11 h-6 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                            settings.enablePadding ? "bg-blue-600" : "bg-gray-300"
                        )}
                        aria-label="Toggle spacing"
                    >
                        <span
                            className={clsx(
                                "inline-block w-4 h-4 transform bg-white -ml-5 mt-1 rounded-full shadow transition-transform duration-200 ease-in-out",
                                settings.enablePadding ? "translate-x-5" : ""
                            )}
                        />
                    </button>
                </div>
            </div>

            <p className="text-xs sm:text-sm text-gray-400 mt-2 text-center px-4">
                Tip: Click "Shuffle Layout" to try different arrangements.
            </p>
        </div>
    );
});

Step3Collage.displayName = 'Step3Collage';

export default Step3Collage;
