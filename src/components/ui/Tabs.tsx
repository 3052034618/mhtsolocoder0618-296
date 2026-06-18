import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface TabItem {
  key: string;
  label: string;
  icon?: ReactNode;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultKey?: string;
  onChange?: (key: string) => void;
  className?: string;
  tabClassName?: string;
}

export function Tabs({ items, defaultKey, onChange, className, tabClassName }: TabsProps) {
  const [active, setActive] = useState(defaultKey || items[0]?.key);

  const handleClick = (key: string) => {
    setActive(key);
    onChange?.(key);
  };

  const activeTab = items.find((i) => i.key === active);

  return (
    <div className={className}>
      <div className={cn('flex gap-1 p-1.5 bg-muted/60 rounded-2xl overflow-x-auto scrollbar-thin', tabClassName)}>
        {items.map((item) => (
          <button
            key={item.key}
            onClick={() => handleClick(item.key)}
            className={cn(
              'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200',
              active === item.key
                ? 'bg-card text-foreground shadow-card'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/60',
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-6 animate-fade-in" key={active}>
        {activeTab?.content}
      </div>
    </div>
  );
}
