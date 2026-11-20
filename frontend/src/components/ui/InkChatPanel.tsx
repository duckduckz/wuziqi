import type { ReactNode } from 'react';

import { InkDivider } from './InkDivider';

interface InkChatPanelProps {
    title: string;
    messages: ReactNode;
    composer?: ReactNode;
}

export function InkChatPanel({
    title,
    messages,
    composer,
}: InkChatPanelProps) {
    return (
        <section className="ink-chat-panel">
            <h3
                className="
                    mb-2 font-ink-heading
                    text-xl text-ink-panel-text
                "
            >
                {title}
            </h3>

            <InkDivider />

            <div
                className="
                    ink-chat-panel__messages
                    py-4 text-sm
                "
            >
                {messages}
            </div>

            {composer && (
                <>
                    <InkDivider />

                    <div className="pt-3">
                        {composer}
                    </div>
                </>
            )}
        </section>
    );
}