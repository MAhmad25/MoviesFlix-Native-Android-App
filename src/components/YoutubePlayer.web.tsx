export default function YoutubePlayer({ videoId, width, height }: { videoId: string; width: number; height: number }) {
  return (
    <iframe
      title="Trailer"
      width={width}
      height={height}
      style={{ border: 0 }}
      src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`}
      allow="autoplay; fullscreen"
    />
  );
}
