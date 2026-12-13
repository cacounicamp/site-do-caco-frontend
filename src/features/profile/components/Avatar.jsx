import { User } from 'lucide-react';

export function Avatar({ url, name }) {
  if (url) return <img src={url} alt={name} className="w-32 h-32 rounded-full object-cover border-4 border-primary" />;

  return (
    <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary">
      <User className="h-16 w-16 text-primary" />
    </div>
  );
}
