'use client';

import { useCollageStore, AspectRatio } from '@/store/useCollageStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import clsx from 'clsx';
import { useState, useEffect } from 'react';
import TemplateGallery from '../TemplateGallery';

const ratios: { value: AspectRatio; label: string; width: number; height: number }[] = [
    { value: '1:1', label: '1:1 (Square)', width: 40, height: 40 },
    { value: '4:5', label: '4:5 (Portrait)', width: 32, height: 40 },
    { value: '9:16', label: '9:16 (Story)', width: 22.5, height: 40 },
    { value: '16:9', label: '16:9 (Landscape)', width: 40, height: 22.5 },
    { value: '3:4', label: '3:4 (Portrait)', width: 30, height: 40 },
    { value: '4:3', label: '4:3 (Landscape)', width: 40, height: 30 },
    { value: '2:3', label: '2:3 (Classic)', width: 26.6, height: 40 },
    { value: '3:2', label: '3:2 (Classic)', width: 40, height: 26.6 },
];

const colors = [
    '#ffffff', '#f3f4f6', '#fee2e2', '#fce7f3', '#e0e7ff', '#dbeafe', '#d1fae5', '#fef3c7', '#000000'
];

export default function Step1Settings() {
    const { settings, setAspectRatio, setBackgroundColor, selectedTemplate, setTemplate } = useCollageStore();
    const [customMode, setCustomMode] = useState(false);
    const [customW, setCustomW] = useState('4');
    const [customH, setCustomH] = useState('5');
    const [activeTab, setActiveTab] = useState<'custom' | 'templates'>('custom');
    const [isHydrated, setIsHydrated] = useState(false);

    // Wait for hydration to avoid SSR mismatch
    useEffect(() => {
        setIsHydrated(true);
    }, []);

    // Check if current ratio is custom
    useEffect(() => {
        const isPredefined = ratios.some(r => r.value === settings.ratio);
        if (!isPredefined) {
            setCustomMode(true);
            const [w, h] = settings.ratio.split(':');
            if (w && h) {
                setCustomW(w);
                setCustomH(h);
            }
        }
    }, []);

    // Auto-switch to template tab if there's a selected template on load
    useEffect(() => {
        if (selectedTemplate && isHydrated) {
            setActiveTab('templates');
        }
    }, [selectedTemplate, isHydrated]);

    // Switch to custom tab when ratio is manually changed (and no template)
    useEffect(() => {
        if (!selectedTemplate) {
            setActiveTab('custom');
        }
    }, [selectedTemplate]);

    const handleCustomChange = (w: string, h: string) => {
        setCustomW(w);
        setCustomH(h);
        if (w && h) {
            setAspectRatio(`${w}:${h}`);
        }
    };

    return (
        <div className="space-y-6">
            {!isHydrated && (
                <div className="flex items-center justify-center py-4">
                    <div className="w-6 h-6 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <span className="ml-2 text-sm text-gray-500">Loading preferences...</span>
                </div>
            )}
            
            {isHydrated && (
                <>
                    {/* Tab Navigation */}
                    <div className="flex gap-2 border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('custom')}
                    className={clsx(
                        "px-4 py-2 font-medium text-sm transition-colors border-b-2",
                        activeTab === 'custom'
                            ? "border-blue-600 text-blue-600"
                            : "border-transparent text-gray-600 hover:text-gray-900"
                    )}
                >
                    Custom
                </button>
                <button
                    onClick={() => setActiveTab('templates')}
                    className={clsx(
                        "px-4 py-2 font-medium text-sm transition-colors border-b-2",
                        activeTab === 'templates'
                            ? "border-blue-600 text-blue-600"
                            : "border-transparent text-gray-600 hover:text-gray-900"
                    )}
                >
                    Templates
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'custom' ? (
                <div className="space-y-8">
                    <section>
                        <h3 className="text-lg font-semibold mb-4 text-gray-800">1. Select Aspect Ratio</h3>
                        <div className="grid grid-cols-3 gap-4">
                            {ratios.map((ratio) => (
                                <button
                                    key={ratio.value}
                                    onClick={() => {
                                        setCustomMode(false);
                                        setAspectRatio(ratio.value);
                                    }}
                                    className={clsx(
                                        "relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 hover:bg-gray-50",
                                        !customMode && settings.ratio === ratio.value
                                            ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-200"
                                            : "border-gray-200"
                                    )}
                                >
                                    <div
                                        className="border-2 border-gray-800 bg-gray-200 mb-3 transition-all"
                                        style={{ width: ratio.width, height: ratio.height }}
                                    />
                                    <span className="text-sm font-medium text-gray-700">{ratio.label}</span>

                                    {!customMode && settings.ratio === ratio.value && (
                                        <div className="absolute top-2 right-2 text-blue-500">
                                            <Check size={16} />
                                        </div>
                                    )}
                                </button>
                            ))}

                            {/* Custom Ratio Button */}
                            <button
                                onClick={() => setCustomMode(true)}
                                className={clsx(
                                    "relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 hover:bg-gray-50",
                                    customMode
                                        ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-200"
                                        : "border-gray-200"
                                )}
                            >
                                <div className="w-10 h-10 border-2 border-dashed border-gray-400 mb-3 flex items-center justify-center text-gray-400">
                                    <span className="text-xs">?</span>
                                </div>
                                <span className="text-sm font-medium text-gray-700">Custom</span>

                                {customMode && (
                                    <div className="absolute top-2 right-2 text-blue-500">
                                        <Check size={16} />
                                    </div>
                                )}
                            </button>
                        </div>

                        {/* Custom Ratio Inputs */}
                        <AnimatePresence>
                            {customMode && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden"
                                >
                                    <div className="flex items-center gap-4 justify-center">
                                        <div className="flex flex-col">
                                            <label className="text-xs text-gray-500 mb-1">Width</label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={customW}
                                                onChange={(e) => handleCustomChange(e.target.value, customH)}
                                                className="w-20 p-2 border rounded-lg text-center focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                        <span className="text-gray-400 mt-4">:</span>
                                        <div className="flex flex-col">
                                            <label className="text-xs text-gray-500 mb-1">Height</label>
                                            <input
                                                type="number"
                                                min="1"
                                                value={customH}
                                                onChange={(e) => handleCustomChange(customW, e.target.value)}
                                                className="w-20 p-2 border rounded-lg text-center focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold mb-4 text-gray-800">2. Select Background Color</h3>
                        <div className="flex flex-wrap gap-3">
                            {colors.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => setBackgroundColor(color)}
                                    className={clsx(
                                        "w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500",
                                        settings.backgroundColor === color ? "border-blue-500 scale-110 ring-2 ring-blue-200" : "border-gray-200"
                                    )}
                                    style={{ backgroundColor: color }}
                                    aria-label={`Select color ${color}`}
                                >
                                    {settings.backgroundColor === color && (
                                        <Check size={16} className={clsx("mx-auto", color === '#000000' ? 'text-white' : 'text-gray-800')} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Settings Info */}
                    <section>
                        <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm text-blue-700 flex items-center justify-center gap-2">
                                <Check size={16} className="text-blue-600" />
                                Your preferences are automatically saved
                            </p>
                            <p className="text-xs text-blue-600 mt-1">
                                No need to worry about losing your settings!
                            </p>
                        </div>
                    </section>
                </div>
                ) : (
                    <div>
                        <TemplateGallery
                            selectedTemplate={selectedTemplate}
                            onSelectTemplate={(template) => setTemplate(template)}
                        />
                    </div>
                )}
                </>
            )}
        </div>
    );
}
