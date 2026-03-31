import React from 'react';

const VideoCard = ({ video, onPlay }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onPlay(video)}>
      <div className="relative">
        <img 
          src={video.thumbnail} 
          alt={video.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
          ▶️ Play
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{video.title}</h3>
        <p className="text-sm text-gray-600 mb-2">{video.channelTitle}</p>
        <p className="text-xs text-gray-500 line-clamp-3">{video.description}</p>
      </div>
    </div>
  );
};

export default VideoCard;
