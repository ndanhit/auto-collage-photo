'use client';

import { useCollageStore, AspectRatio } from '@/store/useCollageStore';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import clsx from 'clsx';

const ratios: { value: AspectRatio; label: string; width: number; height: number }[] = [
    { value: '4:5', label: '4:5 (Portrait)', width: 40, height: 50 },
    { value: '9:16', label: '9:16 (Story)', width: 36, height: 64 },
    { value: '1:1', label: '1:1 (Square)', width: 50, height: 50 },
];

const colors = [
    '#ffffff', '#f3f4f6', '#fee2e2', '#fce7f3', '#e0e7ff', '#dbeafe', '#d1fae5', '#fef3c7', '#000000'
];

export default function Step1Settings() {
    const { settings, setAspectRatio, setBackgroundColor } = useCollageStore();

    return (
        <div className="space-y-8">
            <section>
                <h3 className="text-lg font-semibold mb-4 text-gray-800">1. Select Aspect Ratio</h3>
                <div className="grid grid-cols-3 gap-4">
                    {ratios.map((ratio) => (
                        <button
                            key={ratio.value}
                            onClick={() => setAspectRatio(ratio.value)}
                            className={clsx(
                                "relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 hover:bg-gray-50",
                                settings.ratio === ratio.value
                                    ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-200"
                                    : "border-gray-200"
                            )}
                        >
                            <div
                                className="border-2 border-gray-800 bg-gray-200 mb-3 transition-all"
                                style={{ width: ratio.width, height: ratio.height }}
                            />
                            <span className="text-sm font-medium text-gray-700">{ratio.label}</span>

                            {settings.ratio === ratio.value && (
                                <div className="absolute top-2 right-2 text-blue-500">
                                    <Check size={16} />
                                </div>
                            )}
                        </button>
                    ))}
                </div>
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
        </div>
    );
}
