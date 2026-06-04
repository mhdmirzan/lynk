interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: number;
  className?: string;
}

export default function Avatar({ name, avatarUrl, size = 48, className = '' }: AvatarProps) {
  const roundedClass = className.includes('rounded-') ? '' : 'rounded-full';

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`${roundedClass} object-cover flex-shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  const initial = name?.charAt(0).toUpperCase() || '?';
  const colors = [
    'from-orange-400 to-red-500',
    'from-amber-400 to-orange-500',
    'from-red-400 to-pink-500',
    'from-orange-300 to-amber-400',
    'from-rose-400 to-red-500',
    'from-amber-300 to-orange-400',
  ];
  const colorIndex = name?.charCodeAt(0) || 0 % colors.length;

  return (
    <div
      className={`${roundedClass} bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white font-bold flex-shrink-0 ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initial}
    </div>
  );
}

