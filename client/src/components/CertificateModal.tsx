import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Share2 } from "lucide-react";
import certificateBorder from "@assets/generated_images/Certificate_decorative_border_2c584a8c.png";

interface CertificateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentName: string;
  completionDate: string;
}

export function CertificateModal({ 
  open, 
  onOpenChange, 
  studentName, 
  completionDate 
}: CertificateModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl" data-testid="certificate-modal">
        <DialogHeader>
          <DialogTitle>Certificate of Completion</DialogTitle>
        </DialogHeader>

        <div className="relative bg-white dark:bg-card p-12 rounded-lg">
          <div
            className="absolute inset-0 opacity-10 bg-cover bg-center rounded-lg"
            style={{ backgroundImage: `url(${certificateBorder})` }}
          />
          
          <div className="relative text-center space-y-8">
            <div>
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-4">
                Certificate of Completion
              </h2>
              <p className="text-muted-foreground text-lg">
                This certifies that
              </p>
            </div>

            <div>
              <p className="font-serif text-3xl md:text-4xl font-bold text-primary mb-2">
                {studentName}
              </p>
              <p className="text-muted-foreground text-lg">
                has successfully completed
              </p>
            </div>

            <div>
              <h3 className="font-serif text-2xl md:text-3xl font-semibold text-foreground mb-2">
                Bitcoin Daily Mentorship
              </h3>
              <p className="text-muted-foreground">
                90-Day Crypto Trading Mastery Program
              </p>
            </div>

            <div className="pt-8 border-t">
              <p className="text-sm text-muted-foreground">
                Completed on {completionDate}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => console.log('Share certificate clicked')}
            data-testid="button-share-certificate"
          >
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
          <Button
            onClick={() => console.log('Download certificate clicked')}
            data-testid="button-download-certificate"
          >
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
