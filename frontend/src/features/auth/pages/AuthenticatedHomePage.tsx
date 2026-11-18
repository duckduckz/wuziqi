import { Link } from 'react-router';
import { FeaturePlaceHolderPage } from '@/features/navigation/pages/FeaturePlaceholderPage';

export function AuthenticatedHomePage() {
    return (
        <div className="space-y-6">
            <FeaturePlaceHolderPage
                title="Lobby"
                description="Find a room, create a game, or challenge your friends."
                plannedPhase="Lobby and room implementation"
            />

            <div className="text-center">
                <Link
                    to="/design-preview"
                    className="
                        text-sm font-semibold text-cyan-300
                        hover:underline
                    "
                >
                    View the Phase 02 visual preview
                </Link>
            </div>
        </div>
    );
}
