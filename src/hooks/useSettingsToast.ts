'use client';

import { useEffect, useState, useRef } from 'react';
import { useCollageStore } from '@/store/useCollageStore';

export function useSettingsToast() {
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const settings = useCollageStore(state => state.settings);
    const selectedTemplate = useCollageStore(state => state.selectedTemplate);
    const isInitialMount = useRef(true);
    const prevSettings = useRef(settings);

    const showSettingsToast = (message: string) => {
        setToastMessage(message);
        setShowToast(true);
    };

    // Settings change tracking disabled - no auto toast
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            prevSettings.current = settings;
            return;
        }
        prevSettings.current = settings;
    }, [settings]);

    return {
        showToast,
        toastMessage,
        hideToast: () => setShowToast(false),
        showSettingsToast
    };
}