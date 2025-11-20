'use client';

import { TemplateLayout } from '@/types/template';
import { Check } from 'lucide-react';
import clsx from 'clsx';

interface TemplateCardProps {
    template: TemplateLayout;
    isSelected: boolean;
    onClick: () => void;
}

export default function TemplateCard({ template, isSelected, onClick }: TemplateCardProps) {
    return (
        <button
            onClick={onClick}
            className={clsx(
                "relative w-full p-4 rounded-xl border-2 transition-all text-left",
                isSelected
                    ? "border-blue-500 bg-blue-50 shadow-md"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
            )}
        >
            {/* Template Info */}
            <div className="flex items-start justify-between mb-3">
                <div>
                    <h4 className="font-semibold text-gray-900 text-sm">{template.name}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {template.ratio} • {template.minImages === template.maxImages
                            ? `${template.minImages} photos`
                            : `${template.minImages}-${template.maxImages} photos`}
                    </p>
                </div>
                {isSelected && (
                    <div className="bg-blue-500 text-white rounded-full p-1 flex-shrink-0">
                        <Check size={14} />
                    </div>
                )}
            </div>

            {/* Simple Layout Preview */}
            <div className="w-full aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden relative">
                {template.positions.map((pos, i) => (
                    <div
                        key={i}
                        className={clsx(
                            "absolute border",
                            isSelected ? "bg-blue-200/40 border-blue-400/60" : "bg-gray-300/40 border-gray-400/60"
                        )}
                        style={{
                            left: `${pos.x}%`,
                            top: `${pos.y}%`,
                            width: `${pos.width}%`,
                            height: `${pos.height}%`,
                        }}
                    />
                ))}
            </div>
        </button>
    );
}
