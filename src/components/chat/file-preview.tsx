'use client';

import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import Image from 'next/image';
import { memo, useEffect, useState } from 'react';

interface FilePreviewProps {
  file: File;
  onRemove: () => void;
}

function FilePreview({ file, onRemove }: FilePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex items-center justify-between p-2 bg-muted/50 border rounded-lg">
      <div className="flex items-center gap-2 overflow-hidden">
        {previewUrl && (
          <Image
            src={previewUrl}
            alt="file preview"
            width={32}
            height={32}
            className="w-8 h-8 rounded object-cover flex-shrink-0"
          />
        )}
        <span className="text-sm text-foreground truncate">{file.name}</span>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-6 w-6 rounded-full"
        onClick={onRemove}
      >
        <X className="h-4 w-4 text-muted-foreground" />
        <span className="sr-only">Remove file</span>
      </Button>
    </div>
  );
}

export default memo(FilePreview);
