'use client';

import { useState } from 'react';
import ChatPanel from './chat-panel';
import HistorySidebar from './history-sidebar';
import SettingsPanel from './settings-panel';
import EditImageDialog from './edit-image-dialog';

export default function ChatLayout() {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="relative flex w-full h-full bg-transparent">
      <div className="hidden lg:flex lg:w-64 xl:w-72 border-r border-white/10 bg-black/30 backdrop-blur-sm">
        <HistorySidebar />
      </div>

      <div className="flex-1 flex flex-col items-center p-2 sm:p-4 md:p-6 lg:p-8 bg-transparent">
        <ChatPanel
          onHistoryToggle={() => setIsHistoryOpen(true)}
          onSettingsToggle={() => setIsSettingsOpen(true)}
        />
      </div>
      
      <div className="hidden lg:flex lg:w-64 xl:w-72 border-l border-white/10 bg-black/30 backdrop-blur-sm">
         <SettingsPanel />
      </div>

      <HistorySidebar
        isSheet={true}
        isOpen={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
      />
      <SettingsPanel
        isSheet={true}
        isOpen={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
      />
      <EditImageDialog />
    </div>
  );
}
