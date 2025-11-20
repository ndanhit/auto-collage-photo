'use client';

import { useState } from 'react';
import { templates, getTemplatesByCategory } from '@/data/templates';
import { TemplateLayout, TemplateCategory } from '@/types/template';
import TemplateCard from './TemplateCard';
import clsx from 'clsx';

interface TemplateGalleryProps {
    selectedTemplate: TemplateLayout | null;
    onSelectTemplate: (template: TemplateLayout) => void;
}

const categories: { id: string; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'pinterest', label: 'Pinterest' },
];

export default function TemplateGallery({ selectedTemplate, onSelectTemplate }: TemplateGalleryProps) {
    const [activeCategory, setActiveCategory] = useState('all');

    const filteredTemplates = getTemplatesByCategory(activeCategory);

    return (
        <div className="space-y-4">
            {/* Category Tabs - Mobile Optimized */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={clsx(
                            "px-3 py-1.5 rounded-lg font-medium text-xs whitespace-nowrap transition-colors flex-shrink-0",
                            activeCategory === cat.id
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        )}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredTemplates.map((template) => (
                    <TemplateCard
                        key={template.id}
                        template={template}
                        isSelected={selectedTemplate?.id === template.id}
                        onClick={() => onSelectTemplate(template)}
                    />
                ))}
            </div>

            {filteredTemplates.length === 0 && (
                <div className="text-center py-12 text-gray-500 text-sm">
                    No templates found in this category.
                </div>
            )}
        </div>
    );
}
