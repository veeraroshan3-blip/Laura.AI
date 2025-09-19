'use client';

import { useChat } from '@/hooks/use-chat';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';

export default function EditImageDialog() {
  const { editModalState, setEditModalState, handleImageEdit, isTyping } = useChat();
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    if (editModalState.isOpen) {
      setPrompt('');
    }
  }, [editModalState.isOpen]);

  const handleSubmit = () => {
    if (prompt) {
      handleImageEdit(prompt);
    }
  };

  return (
    <Dialog
      open={editModalState.isOpen}
      onOpenChange={(isOpen) =>
        setEditModalState({ isOpen, imageDataUrl: isOpen ? editModalState.imageDataUrl : null })
      }
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Image</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
            {editModalState.imageDataUrl && (
                <div className="relative w-full aspect-square max-h-64 mx-auto">
                    <Image
                        src={editModalState.imageDataUrl}
                        alt="Image to edit"
                        fill
                        className="rounded-lg object-contain"
                    />
                </div>
            )}
            <Input
                id="edit-prompt"
                placeholder="e.g., make it a watercolor painting..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setEditModalState({ isOpen: false, imageDataUrl: null })}
          >
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit} disabled={!prompt || isTyping}>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
