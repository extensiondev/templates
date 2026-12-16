export const SELECTORS = {
  video: 'video.html5-main-video, #movie_player video',
  title: 'ytd-watch-metadata h1, h1.ytd-watch-metadata, h1.title',
  transcriptButton:
    'ytd-video-description-transcript-section-renderer button, button[aria-label="Show transcript"]',
  segment: 'ytd-transcript-segment-renderer, transcript-segment-view-model',
  segmentTime: '.segment-timestamp, .ytwTranscriptSegmentViewModelTimestamp',
  segmentText: '.segment-text, span[role="text"]'
}
