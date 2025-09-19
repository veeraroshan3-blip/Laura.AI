import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function TypingIndicator() {
  return (
    <div className="flex items-start gap-3">
      <Avatar className="w-8 h-8 border">
        <AvatarImage src="/placeholder.svg" alt="L" />
        <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">L</AvatarFallback>
      </Avatar>
      <div className="rounded-xl p-3 bg-card text-card-foreground flex items-center space-x-1">
        <p className="text-sm text-muted-foreground italic mr-1">
          LAURA is thinking
        </p>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
        <span className="typing-dot"></span>
      </div>
    </div>
  );
}
