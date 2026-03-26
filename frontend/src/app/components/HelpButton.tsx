import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface HelpButtonProps {
  content: React.ReactNode;
}

export const HelpButton: React.FC<HelpButtonProps> = ({ content }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Help Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-20 right-6 z-40 p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg transition-colors md:top-6"
        aria-label="Помощь"
      >
        <HelpCircle className="w-6 h-6" />
      </button>

      {/* Help Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="fixed top-20 right-6 w-96 max-w-[calc(100vw-3rem)] bg-white dark:bg-gray-800 rounded-lg shadow-2xl z-50 md:top-24">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-white">Помощь</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-3">
                {content}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};
