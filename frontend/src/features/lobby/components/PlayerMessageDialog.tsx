import { Link } from 'react-router';
import { ExternalLink } from 'lucide-react';
import { Modal } from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PrivateChatPanel } from '@/features/messaging/components/PrivateChatPanel';

interface PlayerMessageDialogProps {
    conversationId: string;
    playerName: string;
    onClose: () => void;
}

export function PlayerMessageDialog({
    conversationId,
    playerName,
    onClose,
}: PlayerMessageDialogProps) {
    const { isRegistered } = useAuth();

    if (!isRegistered) {
        return null;
    }

    return (
        <Modal
            open
            title={`Message · ${playerName}`}
            description="Private conversation"
            onClose={onClose}
            size="wide"
            footer={
                <Link
                    to={`/messages/${conversationId}`}
                    className="ink-messages__dialog-link"
                    onClick={onClose}
                >
                    <ExternalLink
                        size={15}
                        aria-hidden="true"
                    />

                    Open in Messages
                </Link>
            }
        >
            <PrivateChatPanel
                key={conversationId}
                conversationId={conversationId}
                variant="dialog"
            />
        </Modal>
    );
}
