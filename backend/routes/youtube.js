const express = require('express');
const router = express.Router();
const axios = require('axios');

const EDUCATIONAL_KEYWORDS = [
  'tutorial', 'lecture', 'course', 'interview', 'placement', 'dsa',
  'dbms', 'operating system', 'computer networks', 'os', 'cn',
  'system design', 'coding', 'algorithms', 'data structures',
  'problem solving', 'preparation'
];

const BLOCKLIST_KEYWORDS = [
  'song', 'music video', 'trailer', 'prank', 'meme', 'reaction',
  '#shorts', 'shorts', 'vlog', 'comedy'
];

const isEducationalVideo = (item) => {
  const text = `${item.snippet?.title || ''} ${item.snippet?.description || ''} ${item.snippet?.channelTitle || ''}`.toLowerCase();
  if (BLOCKLIST_KEYWORDS.some((keyword) => text.includes(keyword))) return false;
  return EDUCATIONAL_KEYWORDS.some((keyword) => text.includes(keyword));
};

// Search YouTube videos for a topic
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { maxResults = 10 } = req.query;

    if (!process.env.YOUTUBE_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'YouTube API key not configured'
      });
    }

    // Shape query towards educational content and away from entertainment.
    const educationTerms = ' tutorial lecture course interview prep';
    const excludeTerms = ' -song -music -movie -trailer -prank -meme -shorts';
    const finalQuery = `${query}${educationTerms}${excludeTerms}`;

    const response = await axios.get('https://www.googleapis.com/youtube/v3/search', {
      params: {
        part: 'snippet',
        q: finalQuery,
        type: 'video',
        maxResults: Math.min(parseInt(maxResults, 10) * 3, 50), // fetch extra, then filter down
        key: process.env.YOUTUBE_API_KEY,
        videoEmbeddable: true,
        videoSyndicated: true,
        order: 'relevance',
        videoDuration: 'medium', // Filter for medium duration videos (4-20 minutes)
        safeSearch: 'strict',
        videoCategoryId: '27' // Education category
      }
    });

    const filteredItems = (response.data.items || []).filter(isEducationalVideo);
    const selectedItems = filteredItems.slice(0, parseInt(maxResults, 10));

    const videos = selectedItems.map(item => ({
      videoId: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails.medium.url,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`
    }));

    res.json({
      success: true,
      videos,
      totalResults: videos.length,
      educationalFilterApplied: true
    });

  } catch (error) {
    console.error('YouTube API error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch videos from YouTube',
      error: error.response?.data?.error?.message || error.message
    });
  }
});

// Get video details by ID
router.get('/video/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;

    if (!process.env.YOUTUBE_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'YouTube API key not configured'
      });
    }

    const response = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: {
        part: 'snippet,contentDetails,statistics',
        id: videoId,
        key: process.env.YOUTUBE_API_KEY
      }
    });

    if (response.data.items.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Video not found'
      });
    }

    const video = response.data.items[0];
    const videoDetails = {
      videoId: video.id,
      title: video.snippet.title,
      description: video.snippet.description,
      thumbnail: video.snippet.thumbnails.high.url,
      channelTitle: video.snippet.channelTitle,
      publishedAt: video.snippet.publishedAt,
      duration: video.contentDetails.duration,
      viewCount: video.statistics.viewCount,
      likeCount: video.statistics.likeCount,
      embedUrl: `https://www.youtube.com/embed/${video.id}`
    };

    res.json({
      success: true,
      video: videoDetails
    });

  } catch (error) {
    console.error('YouTube video details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch video details',
      error: error.response?.data?.error?.message || error.message
    });
  }
});

module.exports = router;
