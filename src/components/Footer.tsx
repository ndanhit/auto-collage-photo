import versionData from '../../version.json';

export default function Footer() {
    return (
        <footer className="w-full py-6 text-center text-gray-400 text-sm mt-8">
            <p>© 2025 RotRiDaddyMommy. All rights reserved.</p>
            <p className="text-xs mt-1 opacity-70">
                v{versionData.version} (Build {versionData.build})
            </p>
        </footer>
    );
}
