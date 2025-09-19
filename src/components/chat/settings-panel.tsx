'use client';

import { useChat } from '@/hooks/use-chat';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface SettingsPanelProps {
  isSheet?: boolean;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
}

function SettingsContent() {
  const { clearAllHistory } = useChat();
  
  const handleClearHistory = () => {
    clearAllHistory();
    // Assuming onOpenChange is passed for sheet to close it
    const props = (SettingsPanel as any).props as SettingsPanelProps;
    if (props.isSheet && props.onOpenChange) {
      props.onOpenChange(false);
    }
  };

  return (
    <div className="p-4 flex flex-col h-full bg-transparent">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Settings</h2>
      </div>
      
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive">
            <Trash2 className="mr-2 h-5 w-5" />
            Clear All Chats
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete all your chat history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleClearHistory}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function SettingsPanel({
  isSheet = false,
  isOpen,
  onOpenChange,
}: SettingsPanelProps) {
  if (isSheet) {
    (SettingsPanel as any).props = { isSheet, onOpenChange };
    return (
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="p-0 w-72 sm:w-80 bg-black/40 backdrop-blur-lg border-l-white/20">
          <SheetHeader>
              <SheetTitle>
                <VisuallyHidden>Settings</VisuallyHidden>
              </SheetTitle>
          </SheetHeader>
          <SettingsContent />
        </SheetContent>
      </Sheet>
    );
  }

  return <SettingsContent />;
}

(SettingsPanel as any).props = {} as SettingsPanelProps;
