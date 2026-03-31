import React from 'react';

const VideoPlayer = ({ video, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900 truncate">{video.title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>
        <div className="aspect-w-16 aspect-h-9">
          <iframe
            src={video.embedUrl}
            title={video.title}
            className="w-full h-[500px]"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="p-4">
          <h4 className="font-semibold text-gray-900 mb-2">{video.title}</h4>
          <p className="text-sm text-gray-600 mb-2">Channel: {video.channelTitle}</p>
          <p className="text-sm text-gray-700">{video.description}</p>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
