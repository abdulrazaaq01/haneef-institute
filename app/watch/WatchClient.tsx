'use client';

import { useState } from 'react';

export interface Video {
  id: string;
  youtube_id: string;
  title: string;
  category: string;
  duration: string;
  description: string;
}

interface WatchClientProps {
  initialVideos: Video[];
}

export default function WatchClient({ initialVideos }: WatchClientProps) {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(
    initialVideos.length > 0 ? initialVideos[0] : null
  );

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Page Banner */}
        <div className="bg-[#661275] text-white p-8 sm:p-10 rounded-3xl shadow-xl space-y-2">
          <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Video Hub
          </span>
          <h1 className="text-3xl font-bold">Watch & Learn</h1>
          <p className="text-purple-200 text-sm">
            Stream official lectures, tutorials, and recorded sessions directly on our portal.
          </p>
        </div>

        {initialVideos.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl text-center border border-gray-100 shadow-sm text-gray-500">
            No video lectures available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Embedded Player */}
            <div className="lg:col-span-2 space-y-4">
              {selectedVideo && (
                <>
                  <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-lg border border-gray-200">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtube_id}?rel=0`}
                      title={selectedVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="font-bold text-[#d4aa04] uppercase">
                        {selectedVideo.category}
                      </span>
                      <span>Duration: {selectedVideo.duration}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-[#661275]">
                      {selectedVideo.title}
                    </h2>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {selectedVideo.description}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Video Catalog Sidebar */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#661275]">Video Catalog</h3>
              <div className="space-y-3">
                {initialVideos.map((video) => (
                  <button
                    key={video.id}
                    onClick={() => setSelectedVideo(video)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col space-y-1 ${
                      selectedVideo?.id === video.id
                        ? 'bg-[#661275] text-white border-[#661275] shadow-md'
                        : 'bg-white text-gray-800 border-gray-100 hover:border-purple-200 shadow-sm'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        selectedVideo?.id === video.id
                          ? 'text-[#d4aa04]'
                          : 'text-purple-600'
                      }`}
                    >
                      {video.category}
                    </span>
                    <span className="font-bold text-sm leading-snug">
                      {video.title}
                    </span>
                    <span
                      className={`text-xs ${
                        selectedVideo?.id === video.id
                          ? 'text-purple-200'
                          : 'text-gray-400'
                      }`}
                    >
                      ⏱️ {video.duration}
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}