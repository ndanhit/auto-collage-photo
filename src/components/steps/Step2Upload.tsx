'use client';

import { useCollageStore } from '@/store/useCollageStore';
import { Upload, X, Plus, Trash2, Image as ImageIcon, AlertCircle, Camera, FolderOpen, Check } from 'lucide-react';
import { useRef, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GooglePhotosButton from '../GooglePhotosButton';

export default function Step2Upload() {
    const { images, addImage, removeImage, clearImages, selectedTemplate } = useCollageStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [uploadErrors, setUploadErrors] = useState<string[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [selectedImages, setSelectedImages] = useState<Set<number>>(new Set());
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [originalFiles, setOriginalFiles] = useState<File[]>([]);

    // Check if mobile device
    useMemo(() => {
        setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
    }, []);

    // File validation constants
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

    // Optimize image for better performance and memory usage
    const optimizeImage = useCallback((file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            // For small files or already reasonable size, use original
            if (file.size < 5 * 1024 * 1024) { // Less than 5MB
                resolve(URL.createObjectURL(file));
                return;
            }

            // For very large files, create optimized preview but preserve original quality
            const img = new Image();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            if (!ctx) {
                reject(new Error('Cannot create canvas context'));
                return;
            }

            img.onload = () => {
                try {
                    // Only compress if image is very large (>4K resolution)
                    const maxSize = 2048; // Increased from 800px to preserve more detail
                    let { width, height } = img;
                    
                    // Only resize if really necessary for very large images
                    if (width > maxSize && height > maxSize) {
                        if (width > height) {
                            height = (height * maxSize) / width;
                            width = maxSize;
                        } else {
                            width = (width * maxSize) / height;
                            height = maxSize;
                        }

                        canvas.width = width;
                        canvas.height = height;

                        // Enable highest quality rendering
                        ctx.imageSmoothingEnabled = true;
                        ctx.imageSmoothingQuality = 'high';
                        ctx.globalCompositeOperation = 'source-over';

                        // Draw with high quality
                        ctx.drawImage(img, 0, 0, width, height);
                        
                        // Use high quality JPEG for large images, or preserve original format
                        const useOriginalFormat = file.type === 'image/png' || file.type === 'image/webp';
                        canvas.toBlob(
                            (blob) => {
                                if (blob) {
                                    resolve(URL.createObjectURL(blob));
                                } else {
                                    // Fallback to original if compression fails
                                    resolve(URL.createObjectURL(file));
                                }
                            },
                            useOriginalFormat ? file.type : 'image/jpeg',
                            0.95 // Higher quality - near lossless
                        );
                    } else {
                        // Image size is reasonable, use original
                        resolve(URL.createObjectURL(file));
                    }
                } catch (error) {
                    // Fallback to original file if any error occurs
                    resolve(URL.createObjectURL(file));
                }
            };

            img.onerror = () => {
                // Fallback to original file if image fails to load
                resolve(URL.createObjectURL(file));
            };
            img.src = URL.createObjectURL(file);
        });
    }, []);

    const validateFile = useCallback((file: File): string | null => {
        if (!ALLOWED_TYPES.includes(file.type)) {
            return `${file.name}: Unsupported file type. Please use JPEG, PNG, or WebP.`;
        }
        
        if (file.size > MAX_FILE_SIZE) {
            return `${file.name}: File too large. Maximum size is 10MB.`;
        }

        return null;
    }, []);

    const handleFiles = useCallback(async (fileList: FileList) => {
        if (fileList.length === 0) return;

        setIsProcessing(true);
        setUploadErrors([]);

        // Small delay to show loading state
        await new Promise(resolve => setTimeout(resolve, 100));

        const errors: string[] = [];
        const validFiles: File[] = [];

        // Validate all files first
        Array.from(fileList).forEach(file => {
            const error = validateFile(file);
            if (error) {
                errors.push(error);
            } else {
                validFiles.push(file);
            }
        });

        // Process valid files
        try {
            const processedResults = await Promise.all(
                validFiles.map(async (file) => {
                    try {
                        const previewUrl = await optimizeImage(file);
                        return { previewUrl, originalFile: file };
                    } catch (error) {
                        errors.push(`${file.name}: Failed to process image`);
                        return null;
                    }
                })
            );

            // Add successfully processed images
            processedResults.forEach(result => {
                if (result) {
                    addImage(result.previewUrl, result.originalFile);
                }
            });

        } catch (error) {
            errors.push('Failed to process some images');
        }

        setUploadErrors(errors);

        // Keep loader for better UX
        setTimeout(() => {
            setIsProcessing(false);
        }, 300);

        // Clear file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [validateFile, optimizeImage, addImage]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            await handleFiles(e.target.files);
        }
    };

    // Drag and drop handlers
    const handleDragEnter = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        // Only set to false if leaving the main container
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsDragOver(false);
        }
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            await handleFiles(files);
        }
    }, [handleFiles]);

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const triggerCameraInput = () => {
        cameraInputRef.current?.click();
    };

    const toggleImageSelection = (index: number) => {
        if (!isSelectionMode) {
            setIsSelectionMode(true);
            setSelectedImages(new Set([index]));
        } else {
            const newSelected = new Set(selectedImages);
            if (newSelected.has(index)) {
                newSelected.delete(index);
            } else {
                newSelected.add(index);
            }
            setSelectedImages(newSelected);
            
            if (newSelected.size === 0) {
                setIsSelectionMode(false);
            }
        }
    };

    const deleteSelectedImages = () => {
        // Sort indexes in descending order to avoid index shifting issues
        const sortedIndexes = Array.from(selectedImages).sort((a, b) => b - a);
        sortedIndexes.forEach(index => removeImage(index));
        setSelectedImages(new Set());
        setIsSelectionMode(false);
    };

    const selectAllImages = () => {
        setSelectedImages(new Set(images.map((_, index) => index)));
    };

    const clearSelection = () => {
        setSelectedImages(new Set());
        setIsSelectionMode(false);
    };

    // Clear errors after some time
    useMemo(() => {
        if (uploadErrors.length > 0) {
            const timer = setTimeout(() => setUploadErrors([]), 8000);
            return () => clearTimeout(timer);
        }
    }, [uploadErrors]);

    return (
        <div 
            className={`space-y-6 relative ${isDragOver ? 'bg-blue-50' : ''}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            {/* Drag Overlay */}
            <AnimatePresence>
                {isDragOver && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-40 bg-blue-500/20 backdrop-blur-sm border-2 border-dashed border-blue-500 rounded-xl flex flex-col items-center justify-center"
                    >
                        <Upload size={48} className="text-blue-600 mb-2" />
                        <p className="text-lg font-semibold text-blue-700">Drop images here</p>
                        <p className="text-sm text-blue-600">JPEG, PNG, WebP up to 10MB</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Loading Overlay */}
            <AnimatePresence>
                {isProcessing && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl"
                    >
                        <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3"></div>
                        <p className="text-sm font-medium text-gray-600">Processing photos...</p>
                        <p className="text-xs text-gray-500 mt-1">Optimizing for best quality</p>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error Messages */}
            <AnimatePresence>
                {uploadErrors.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-red-50 border border-red-200 rounded-lg p-4"
                    >
                        <div className="flex items-start">
                            <AlertCircle size={20} className="text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                            <div className="flex-1">
                                <h4 className="text-sm font-semibold text-red-800 mb-1">Upload Issues:</h4>
                                <ul className="text-sm text-red-700 space-y-1">
                                    {uploadErrors.map((error, index) => (
                                        <li key={index} className="list-disc list-inside">{error}</li>
                                    ))}
                                </ul>
                            </div>
                            <button
                                onClick={() => setUploadErrors([])}
                                className="text-red-500 hover:text-red-700 ml-2"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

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
                    <div className="flex gap-2 mt-3">
                        {!isSelectionMode ? (
                            <>
                                <button
                                    onClick={clearImages}
                                    disabled={isProcessing}
                                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                                    title="Clear all photos"
                                >
                                    <Trash2 size={16} />
                                    Clear All
                                </button>
                                <button
                                    onClick={() => setIsSelectionMode(true)}
                                    disabled={isProcessing}
                                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                                    title="Select multiple photos"
                                >
                                    <Check size={16} />
                                    Select
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={deleteSelectedImages}
                                    disabled={selectedImages.size === 0}
                                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    <Trash2 size={16} />
                                    Delete ({selectedImages.size})
                                </button>
                                <button
                                    onClick={selectAllImages}
                                    className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                >
                                    Select All
                                </button>
                                <button
                                    onClick={clearSelection}
                                    className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                            </>
                        )}
                    </div>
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
                            className={`relative aspect-square rounded-xl overflow-hidden group shadow-sm border transition-all ${
                                isSelectionMode
                                    ? selectedImages.has(index)
                                        ? 'border-blue-500 ring-2 ring-blue-200'
                                        : 'border-gray-200'
                                    : 'border-gray-100'
                            }`}
                        >
                            {/* Selection checkbox */}
                            {isSelectionMode && (
                                <div className="absolute top-2 left-2 z-10">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleImageSelection(index);
                                        }}
                                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                            selectedImages.has(index)
                                                ? 'bg-blue-500 border-blue-500 text-white'
                                                : 'bg-white/90 border-gray-300 text-gray-600'
                                        }`}
                                    >
                                        {selectedImages.has(index) && <Check size={14} />}
                                    </button>
                                </div>
                            )}
                            
                            <img 
                                src={img} 
                                alt={`Upload ${index}`} 
                                className={`w-full h-full object-cover transition-transform duration-200 ${
                                    isSelectionMode ? 'cursor-pointer' : 'group-hover:scale-105'
                                }`}
                                loading="lazy"
                                onClick={isSelectionMode ? () => toggleImageSelection(index) : undefined}
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y5ZmFmYiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM2Yjc2ODQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIwLjNlbSI+SW1hZ2UgRXJyb3I8L3RleHQ+PC9zdmc+";
                                }}
                            />
                            <div className={`absolute inset-0 transition-colors duration-200 ${
                                isSelectionMode 
                                    ? selectedImages.has(index) 
                                        ? 'bg-blue-500/20' 
                                        : 'bg-black/0 hover:bg-blue-500/10'
                                    : 'bg-black/0 group-hover:bg-black/10'
                            }`} />
                            
                            {!isSelectionMode && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeImage(index);
                                    }}
                                    disabled={isProcessing}
                                    className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white shadow-sm disabled:opacity-0"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                <motion.button
                    layout
                    onClick={triggerFileInput}
                    disabled={isProcessing}
                    className={`aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        isDragOver 
                            ? 'border-blue-500 text-blue-500 bg-blue-50' 
                            : 'border-gray-300 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50'
                    }`}
                >
                    <Plus size={32} className="mb-2" />
                    <span className="text-sm font-medium">Add Photos</span>
                    <span className="text-xs text-gray-400 mt-1 text-center px-2">
                        or drag & drop
                    </span>
                </motion.button>

                <GooglePhotosButton />
            </div>

            {/* Mobile Quick Actions */}
            {isMobile && images.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-2 justify-center"
                >
                    <button
                        onClick={triggerCameraInput}
                        disabled={isProcessing}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
                    >
                        <Camera size={16} />
                        Take Photo
                    </button>
                    <button
                        onClick={triggerFileInput}
                        disabled={isProcessing}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 text-sm"
                    >
                        <FolderOpen size={16} />
                        Choose from Gallery
                    </button>
                </motion.div>
            )}

            {images.length === 0 && (
                <div 
                    className={`flex flex-col items-center justify-center py-12 text-gray-400 border-2 border-dashed rounded-xl transition-all ${
                        isDragOver 
                            ? 'border-blue-500 bg-blue-50 text-blue-600' 
                            : 'border-gray-200 bg-gray-50/50'
                    }`}
                    onClick={triggerFileInput}
                >
                    {isDragOver ? (
                        <>
                            <Upload size={48} className="mb-4 text-blue-500" />
                            <p className="text-blue-600 font-medium">Drop your images here</p>
                            <p className="text-sm text-blue-500 mt-1">JPEG, PNG, WebP • Max 10MB each</p>
                        </>
                    ) : (
                        <>
                            <ImageIcon size={48} className="mb-4 opacity-50" />
                            <p>No photos selected yet</p>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    triggerFileInput();
                                }}
                                disabled={isProcessing}
                                className="mt-4 text-blue-600 font-medium hover:underline disabled:opacity-50 disabled:no-underline"
                            >
                                {isMobile ? 'Tap to choose photos' : 'Click to upload or drag images here'}
                            </button>

                            {isMobile && (
                                <div className="mt-3 flex gap-2 justify-center">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            triggerCameraInput();
                                        }}
                                        disabled={isProcessing}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    >
                                        <Camera size={14} />
                                        Camera
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            triggerFileInput();
                                        }}
                                        disabled={isProcessing}
                                        className="flex items-center gap-2 px-3 py-1.5 bg-gray-600 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                                    >
                                        <FolderOpen size={14} />
                                        Gallery
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                    
                    {(process.env.NEXT_PUBLIC_GOOGLE_API_KEY && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && process.env.NEXT_PUBLIC_GOOGLE_APP_ID) && !isDragOver && (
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
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                multiple
                className="hidden"
            />
            
            {/* Camera input for mobile */}
            <input
                type="file"
                ref={cameraInputRef}
                onChange={handleFileChange}
                accept="image/*"
                capture="environment"
                className="hidden"
            />
        </div>
    );
}
