import { useState } from 'react';
import { SHAPE_CONFIGS, CATEGORIES } from '../utils/shapes';
import { getShapePath } from '../utils/geometry';

export default function Toolbar({ onAddShape, dark }) {
  const [openCategory, setOpenCategory] = useState(null);

  return (
    <div className={`w-64 border-r h-full flex flex-col shadow-sm ${dark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className={`p-4 border-b ${dark ? 'border-gray-700' : 'border-gray-200'}`}>
        <h2 className={`font-semibold text-lg ${dark ? 'text-gray-100' : 'text-gray-800'}`}>Figuras</h2>
        <p className={`text-xs mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Haz clic para agregar</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {Object.entries(CATEGORIES).map(([key, label]) => {
          const shapes = Object.entries(SHAPE_CONFIGS).filter(
            ([, config]) => config.category === key
          );
          const isOpen = openCategory === key;

          return (
            <div key={key} className={`rounded-lg border overflow-hidden ${dark ? 'border-gray-700' : 'border-gray-200'}`}>
              <button
                onClick={() => setOpenCategory(isOpen ? null : key)}
                className={`w-full px-3 py-2 text-left text-sm font-medium flex items-center justify-between ${
                  dark
                    ? 'text-gray-300 bg-gray-800 hover:bg-gray-700'
                    : 'text-gray-700 bg-gray-50 hover:bg-gray-100'
                }`}
              >
                {label}
                <svg
                  className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isOpen && (
                <div className="p-2 space-y-1">
                  {shapes.map(([type, config]) => (
                    <button
                      key={type}
                      onClick={() => onAddShape(type)}
                      className={`w-full flex items-center gap-2 px-2 py-2 text-sm rounded transition-colors ${
                        dark
                          ? 'text-gray-300 hover:bg-gray-700 hover:text-blue-400'
                          : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                      }`}
                    >
                      <svg width="32" height="22" viewBox="0 0 32 22">
                        <path
                          d={getShapePath(type, 28, 18)}
                          transform="translate(2, 2)"
                          fill={config.color}
                          opacity="0.3"
                          stroke={config.color}
                          strokeWidth="1.5"
                        />
                      </svg>
                      {config.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
