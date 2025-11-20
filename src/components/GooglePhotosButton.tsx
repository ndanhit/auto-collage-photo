'use client';

import useDrivePicker from 'react-google-drive-picker';
import { Image as ImageIcon, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useCollageStore } from '@/store/useCollageStore';

// These variables are now assumed to be declared at the top level or globally accessible
// For example, they might be defined in a separate config file or directly here if they are truly global constants.
// For this change, we are just removing their local declaration within the component.
const apiKey = process.env.NEXT_PUBLIC_GOOGLE_API_KEY;
const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const appId = process.env.NEXT_PUBLIC_GOOGLE_APP_ID;

export default function GooglePhotosButton() {
    const [openPicker, authResponse] = useDrivePicker();
    const [isLoading, setIsLoading] = useState(false);
    const { addImage } = useCollageStore();

    if (!apiKey || !clientId || !appId) {
        return null;
    }

    const handleOpenPicker = () => {
        setIsLoading(true);

        openPicker({
            clientId: clientId!,
            developerKey: apiKey!,
            viewId: 'PHOTOS' as any,
            token: authResponse?.access_token,
            showUploadView: true,
            showUploadFolders: true,
            supportDrives: true,
            multiselect: true,
            appId: appId!,
            callbackFunction: (data) => {
                if (data.action === 'cancel') {
                    setIsLoading(false);
                    console.log('User clicked cancel/close button');
                }
                if (data.action === 'picked') {
                    console.log('Picked files:', data.docs);
                    data.docs.map((doc: any) => {
                        // Google Picker returns a thumbnailLink or url. 
                        // For Photos, we might need to handle the URL carefully.
                        // Usually 'url' or 'thumbnailLink' (with size modification) works.
                        // Let's try to get the highest quality available.

                        // Note: Google Photos API URLs might expire or have CORS issues.
                        // For a simple client-side app, we'll try using the provided URL.
                        // Ideally, we'd download it to a server, but we are client-only here.

                        // Modifying thumbnailLink to get a larger size (e.g. w2048-h2048)
                        const highResUrl = doc.thumbnailLink ? doc.thumbnailLink.replace(/=w\d+-h\d+/, '=w2048-h2048') : doc.url;

                        // We need to check if we can fetch this image (CORS).
                        // If not, we might be limited.
                        addImage(highResUrl);
                    });
                    setIsLoading(false);
                }
            },
        });
    };

    return (
        <button
            onClick={handleOpenPicker}
            disabled={isLoading}
            className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 transition-colors bg-white"
        >
            {isLoading ? (
                <Loader2 size={32} className="mb-2 animate-spin" />
            ) : (
                <ImageIcon size={32} className="mb-2" />
            )}
            <span className="text-sm font-medium text-center px-2">
                Google Photos
            </span>
        </button>
    );
}
