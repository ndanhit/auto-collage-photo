'use client';

import { useCollageStore } from '@/store/useCollageStore';
import { motion, AnimatePresence } from 'framer-motion';
import Step1Settings from './Step1Settings';
import Step2Upload from './Step2Upload';
import Step3Collage from './Step3Collage';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';

export default function StepWizard() {
    const { step, setStep, images } = useCollageStore();
    const step3Ref = useRef<{ download: () => void }>(null);
    const [isMobile, setIsMobile] = useState(false);

    // Detect mobile device
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
        };
        checkMobile();
    }, []);

    const nextStep = () => {
        if (step === 1) setStep(2);
        else if (step === 2 && images.length > 0) setStep(3);
    };

    const prevStep = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleDownload = () => {
        step3Ref.current?.download();
    };

    return (
        <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex flex-col">
            {/* Header / Progress */}
            <div className="bg-gray-50 border-b border-gray-100 p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                        {step === 1 && 'Customize Settings'}
                        {step === 2 && 'Upload Photos'}
                        {step === 3 && 'Your Collage'}
                    </h2>
                    <div className="text-xs sm:text-sm font-medium text-gray-500">Step {step} of 3</div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                        className="bg-blue-600 h-2 rounded-full"
                        initial={{ width: '33%' }}
                        animate={{ width: `${step * 33.33}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="h-full"
                    >
                        {step === 1 && <Step1Settings />}
                        {step === 2 && <Step2Upload />}
                        {step === 3 && <Step3Collage ref={step3Ref} />}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Footer / Navigation */}
            <div className="bg-gray-50 border-t border-gray-100 p-4 sm:p-6 flex justify-between items-center">
                <button
                    onClick={prevStep}
                    disabled={step === 1}
                    className="flex items-center px-3 sm:px-4 py-2 text-gray-600 font-medium hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base"
                >
                    <ChevronLeft size={20} className="mr-1" />
                    Back
                </button>

                {step < 3 ? (
                    <button
                        onClick={nextStep}
                        disabled={step === 2 && images.length === 0}
                        className="flex items-center px-4 sm:px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm hover:shadow-md text-sm sm:text-base"
                    >
                        Next
                        <ChevronRight size={20} className="ml-1" />
                    </button>
                ) : (
                    <button
                        onClick={handleDownload}
                        className="flex items-center px-4 sm:px-6 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors shadow-sm hover:shadow-md text-sm sm:text-base"
                    >
                        <Download size={18} className="mr-2" />
                        {isMobile ? 'Save Photo' : 'Download'}
                    </button>
                )}
            </div>
        </div>
    );
}
