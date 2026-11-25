import type { ReactNode } from 'react';

export interface InkInfoItem {
    id: string;
    label: string;
    value: ReactNode;
    icon?: ReactNode;
}

interface InkInfoListProps {
    items: readonly InkInfoItem[];
}

export function InkInfoList({
    items,
}: InkInfoListProps) {
    return (
        <dl className="w-full">
            {items.map((item) => (
                <div
                    key={item.id}
                    className="
                        ink-info-list__row
                        py-2 text-sm
                    "
                >
                    <dt
                        className="
                            ink-info-list__label
                            flex items-center gap-2
                        "
                    >
                        {item.icon && (
                            <span aria-hidden="true">
                                {item.icon}
                            </span>
                        )}

                        {item.label}
                    </dt>

                    <dd className="ink-info-list__value">
                        {item.value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}