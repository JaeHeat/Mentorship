import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Circle } from "lucide-react";
import { SiDiscord } from "react-icons/si";

export function DiscordWidget() {
  return (
    <Card className="p-6" data-testid="discord-widget">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-lg bg-[#5865F2]/10 flex items-center justify-center flex-shrink-0">
          <SiDiscord className="h-6 w-6 text-[#5865F2]" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg mb-1">Trading Community</h3>
          <p className="text-sm text-muted-foreground">
            Join our active Discord server
          </p>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>Members</span>
          </div>
          <span className="font-semibold">2,547</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Circle className="h-3 w-3 fill-green-500 text-green-500" />
            <span>Online</span>
          </div>
          <span className="font-semibold">342</span>
        </div>
      </div>

      <Button
        className="w-full bg-[#5865F2] hover:bg-[#4752C4] text-white border-0"
        onClick={() => console.log('Join Discord clicked')}
        data-testid="button-join-discord"
      >
        <SiDiscord className="mr-2 h-4 w-4" />
        Join Server
      </Button>
    </Card>
  );
}
