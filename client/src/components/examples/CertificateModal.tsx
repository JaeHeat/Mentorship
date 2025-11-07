import { CertificateModal } from '../CertificateModal';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

export default function CertificateModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-8">
      <Button onClick={() => setOpen(true)} data-testid="button-open-certificate">
        View Certificate
      </Button>
      <CertificateModal
        open={open}
        onOpenChange={setOpen}
        studentName="John Doe"
        completionDate="December 15, 2024"
      />
    </div>
  );
}
