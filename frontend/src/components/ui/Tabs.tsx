import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export interface TabItem {
    id: string;
    label: string;
    content: ReactNode;
}

interface TabsProps {
    items: readonly TabItem[];
    value: string;
    onValueChange: (value: string) => void;
    ariaLabel?: string;
    className?: string;
}

export function Tabs({
    items,
    value,
    onValueChange,
    ariaLabel = 'Sections',
    className,
}: TabsProps) {
    const groupId = useId();

    if (items.length === 0) {
        return null;
    }

    const selected = items.find((item) => item.id === value) ?? items[0];

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>,index: number) {
        let nextIndex: number;

        if (event.key === 'ArrowRight') {
            nextIndex = (index + 1) % items.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex =
                (index - 1 + items.length) % items.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = items.length - 1;
        } else {
            return;
        }

        event.preventDefault();

        onValueChange(items[nextIndex].id);

        const buttons = event.currentTarget.parentElement
            ?.querySelectorAll<HTMLButtonElement>(
                '[role="tab"]'
            );

        buttons?.[nextIndex]?.focus();
    }

    return (
        <div className={className}>
            <div
                role="tablist"
                aria-label={ariaLabel}
                className="
                    ink-tablist
                    flex gap-2 overflow-x-auto pb-1
                "
            >
                {items.map((item, index) => {
                    const active = selected.id === item.id;

                    return (
                        <button
                            key={item.id}
                            id={`${groupId}-tab-${item.id}`}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            aria-controls={`${groupId}-panel-${item.id}`}
                            tabIndex={active ? 0 : -1}
                            onClick={() => onValueChange(item.id)}
                            onKeyDown={(event) =>
                                handleKeyDown(event, index)
                            }
                            className={cn(
                                'ink-tab',
                                'min-h-10 flex-1 whitespace-nowrap',
                                'rounded-xl border px-3 py-2',
                                'text-sm font-semibold',
                                'transition-colors',
                                active
                                    ? 'border-arena-cyan bg-arena-cyan text-slate-950'
                                    : 'border-arena-border bg-slate-900/65 text-slate-300 hover:text-white'
                            )}
                        >
                            {item.label}
                        </button>
                    );
                })}
            </div>

            <div
                id={`${groupId}-panel-${selected.id}`}
                role="tabpanel"
                aria-labelledby={
                    `${groupId}-tab-${selected.id}`
                }
                tabIndex={0}
                className="mt-4"
            >
                {selected.content}
            </div>
        </div>
    );
}