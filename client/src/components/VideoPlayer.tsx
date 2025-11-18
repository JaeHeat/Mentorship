import { Card } from "@/components/ui/card";
import { Play } from "lucide-react";

interface VideoPlayerProps {
  title: string;
  videoUrl?: string | null;
}

function getEmbedUrl(url: string): string | null {
  if (!url) return null;

  // YouTube URLs - handle various formats
  // Match youtube.com/watch?v=VIDEO_ID
  let match = url.match(/(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/);
  if (match) {
    return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }

  // Match youtu.be/VIDEO_ID (with or without query parameters)
  match = url.match(/(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (match) {
    return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }

  // Match youtube.com/embed/VIDEO_ID
  match = url.match(/(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
  if (match) {
    return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }

  // Vimeo URLs
  const vimeoMatch = url.match(/(?:vimeo\.com\/)(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  // If it's already an embed URL, return as-is
  if (url.includes('youtube.com/embed/') || url.includes('player.vimeo.com')) {
    return url;
  }

  return null;
}

export function VideoPlayer({ title, videoUrl }: VideoPlayerProps) {
  const embedUrl = videoUrl ? getEmbedUrl(videoUrl) : null;

  console.log('VideoPlayer - videoUrl:', videoUrl);
  console.log('VideoPlayer - embedUrl:', embedUrl);

  return (
    <Card className="overflow-hidden" data-testid="video-player">
      <div className="relative aspect-video bg-black">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            data-testid="video-iframe"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <div className="text-white/50 text-center">
              <Play className="h-20 w-20 mx-auto mb-4 opacity-30" />
              <p className="text-sm">
                {videoUrl ? `Invalid video URL: ${videoUrl}` : 'No video available'}
              </p>
              {videoUrl && !embedUrl && (
                <p className="text-xs mt-2 text-white/30">
                  Please check the URL format
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t">
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>
    </Card>
  );
}
