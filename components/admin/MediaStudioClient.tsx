'use client';

import { useState } from 'react';

const INITIAL_MEDIA = [
  {
    id: 'MED-001',
    title: 'Introduction to Arabic Poetry - Banner',
    type: 'Image / Thumbnail',
    uploadedAt: '2026-07-29',
    status: 'Published',
  },
  {
    id: 'MED-002',
    title: 'Next.js Full-Stack Architecture Walkthrough',
    type: 'Video Lecture',
    uploadedAt: '2026-07-27',
    status: 'Processing',
  },
  {
    id: 'MED-003',
    title: 'Institute Annual Convocation Promo',
    type: 'Promotional Reel',
    uploadedAt: '2026-07-24',
    status: 'Published',
  },
];

export default function MediaStudioClient() {
  const [mediaList, setMediaList] = useState(INITIAL_MEDIA);
  const [title, setTitle] = useState('');
  const [mediaType, setMediaType] = useState('Image / Thumbnail');

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newAsset = {
      id: `MED-00${mediaList.length + 1}`,
      title,
      type: mediaType,
      uploadedAt: new Date().toISOString().split('T')[0],
      status: 'Published',
    };

    setMediaList([newAsset, ...mediaList]);
    setTitle('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Upload Asset Form */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-[#661275]">Upload New Media Asset</h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Asset Title / Description
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Advanced Morphology Slide 1"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#661275]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
              Asset Category
            </label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#661275]"
            >
              <option value="Image / Thumbnail">Image / Thumbnail</option>
              <option value="Video Lecture">Video Lecture</option>
              <option value="Promotional Reel">Promotional Reel</option>
              <option value="Document PDF">Document PDF</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-sm py-3 rounded-xl shadow transition"
          >
            Upload &amp; Publish
          </button>
        </form>
      </div>

      {/* Asset Log Table */}
      <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-[#661275]">Studio Media Library</h2>
          <span className="text-xs text-gray-500 font-semibold">Total: {mediaList.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wider">
                <th className="pb-3">Asset ID</th>
                <th className="pb-3">Title</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Date</th>
                <th className="pb-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mediaList.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 font-mono text-xs font-bold text-[#661275]">{asset.id}</td>
                  <td className="py-3 font-semibold text-gray-800">{asset.title}</td>
                  <td className="py-3 text-gray-600 text-xs">{asset.type}</td>
                  <td className="py-3 text-gray-400 text-xs">{asset.uploadedAt}</td>
                  <td className="py-3 text-right">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        asset.status === 'Published'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {asset.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}