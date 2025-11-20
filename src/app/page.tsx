'use client';

import StepWizard from '@/components/steps/StepWizard';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Auto Collage Photo</h1>
          <p className="text-gray-600">Create beautiful photo collages in seconds.</p>
        </header>

        <StepWizard />
        <Footer />
      </div>
    </main>
  );
}
