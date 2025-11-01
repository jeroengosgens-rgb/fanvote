import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface NeonAvatarProps {
  src?: string | null;
  fallback: string;
  alt?: string;
  className?: string;
}

export function NeonAvatar({ src, fallback, alt, className = "" }: NeonAvatarProps) {
  return (
    <div className="relative inline-block">
      <div className="absolute inset-0 rounded-full animate-neon-pulse opacity-60">
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 blur-sm animate-neon-rotate" />
      </div>
      
      <div className="absolute -inset-1 rounded-full opacity-75">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-400 animate-neon-spin-slow" 
             style={{ 
               boxShadow: '0 0 10px rgba(34, 211, 238, 0.6), 0 0 20px rgba(34, 211, 238, 0.4), inset 0 0 10px rgba(34, 211, 238, 0.2)' 
             }} 
        />
        <div className="absolute inset-0 rounded-full border-2 border-blue-500 animate-neon-spin-reverse" 
             style={{ 
               boxShadow: '0 0 10px rgba(59, 130, 246, 0.6), 0 0 20px rgba(59, 130, 246, 0.4)' 
             }} 
        />
        <div className="absolute inset-0 rounded-full border-2 border-purple-500 animate-neon-spin-slow" 
             style={{ 
               boxShadow: '0 0 10px rgba(168, 85, 247, 0.6), 0 0 20px rgba(168, 85, 247, 0.4)' 
             }} 
        />
      </div>
      
      <Avatar className={`relative ${className} ring-2 ring-background`}>
        <AvatarImage src={src || undefined} alt={alt} />
        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white font-bold">
          {fallback}
        </AvatarFallback>
      </Avatar>
      
      <div className="absolute -inset-2 rounded-full pointer-events-none">
        <div className="absolute top-0 left-1/2 w-1 h-1 bg-cyan-400 rounded-full animate-neon-dot-1" 
             style={{ boxShadow: '0 0 8px rgba(34, 211, 238, 0.8)' }} 
        />
        <div className="absolute top-1/2 right-0 w-1 h-1 bg-blue-500 rounded-full animate-neon-dot-2" 
             style={{ boxShadow: '0 0 8px rgba(59, 130, 246, 0.8)' }} 
        />
        <div className="absolute bottom-0 left-1/4 w-1 h-1 bg-purple-500 rounded-full animate-neon-dot-3" 
             style={{ boxShadow: '0 0 8px rgba(168, 85, 247, 0.8)' }} 
        />
      </div>
    </div>
  );
}
