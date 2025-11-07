import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Volume2, VolumeX, Maximize, Settings } from "lucide-react";
import { useState } from "react";

interface VideoPlayerProps {
  title: string;
  thumbnail?: string;
}

export function VideoPlayer({ title, thumbnail }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(35);

  return (
    <Card className="overflow-hidden" data-testid="video-player">
      <div className="relative aspect-video bg-black">
        {thumbnail && !isPlaying ? (
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <Button
                size="icon"
                className="w-20 h-20 rounded-full"
                onClick={() => {
                  setIsPlaying(true);
                  console.log('Video play triggered');
                }}
                data-testid="button-play"
              >
                <Play className="h-10 w-10 ml-1" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <div className="text-white/50 text-center">
              <Play className="h-20 w-20 mx-auto mb-4 opacity-30" />
              <p className="text-sm">Video Player</p>
            </div>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
          <div className="mb-2">
            <div
              className="h-1 bg-white/30 rounded-full cursor-pointer"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const percentage = (x / rect.width) * 100;
                setProgress(percentage);
                console.log('Progress updated:', percentage);
              }}
            >
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20"
                onClick={() => {
                  setIsPlaying(!isPlaying);
                  console.log('Play/Pause toggled:', !isPlaying);
                }}
                data-testid="button-play-pause"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20"
                onClick={() => {
                  setIsMuted(!isMuted);
                  console.log('Mute toggled:', !isMuted);
                }}
                data-testid="button-mute"
              >
                {isMuted ? (
                  <VolumeX className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </Button>
              <span className="text-white text-sm">15:23 / 43:50</span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20"
                onClick={() => console.log('Settings clicked')}
                data-testid="button-settings"
              >
                <Settings className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-white hover:bg-white/20"
                onClick={() => console.log('Fullscreen clicked')}
                data-testid="button-fullscreen"
              >
                <Maximize className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t">
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>
    </Card>
  );
}
