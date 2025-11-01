import React from 'react';
import { sdgData } from './sdgData';

function SdgKeywordList() {
  return (
    <div className="bg-white p-4 md:p-6 rounded-lg shadow-md">
      <header className="mb-6 pb-4 border-b border-gray-200">
        <h1 className="text-3xl font-bold text-orange-700">
          Full SDG Keyword List
        </h1>
        <p className="text-gray-600">
          A complete reference of all keywords used for the search.
        </p>
      </header>

      <div className="space-y-6">
        {Object.entries(sdgData).map(([sdgKey, sdg]) => (
          <div
            key={sdgKey}
            className="border border-gray-200 rounded-lg shadow-lg overflow-hidden flex flex-col md:flex-row"
          >
            <div className="md:w-1/3">
              <img
                src={'/' + sdg.imageName}
                alt={sdg.title}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="md:w-2/3 p-4 bg-white">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                {sdg.title}
              </h2>
              
              <div className="flex flex-wrap gap-2">
                {sdg.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold text-black border border-${sdg.colorClass}-500`}
                  >
                    {keyword}
                  </span>
                ))}
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SdgKeywordList;