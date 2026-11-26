import { Link } from 'react-router';
import { ArrowRight, Network } from 'lucide-react';

import { Avatar } from '@/components/ui';
import type { GameHistoryItem } from '@/types/api';
import { getMatchResult } from '../utils/getMatchResult';

interface MatchHistoryTableProps {
    matches: GameHistoryItem[];
    profileUserId: string;
    viewerUserId?: string;
}

export function MatchHistoryTable({
    matches,
    profileUserId,
    viewerUserId,
}: MatchHistoryTableProps) {
    if (matches.length === 0) {
        return (
            <p className="ink-profile__empty">
                No matches found.
            </p>
        );
    }

    return (
        <div className="ink-profile__table-scroll">
            <table className="ink-profile__table">
                <caption className="sr-only">
                    Ranked match history
                </caption>

                <thead>
                    <tr>
                        <th scope="col">Opponent</th>
                        <th scope="col">Mode</th>
                        <th scope="col">Result</th>
                        <th scope="col">Moves</th>
                        <th scope="col">Date</th>
                        <th scope="col">
                            <span className="sr-only">
                                View match
                            </span>
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {matches.map((match) => {
                        const name =
                            match.opponentDisplayName ||
                            match.opponentUsername;

                        const result = getMatchResult(
                            match,
                            profileUserId
                        );

                        const canViewReplay = Boolean(
                            viewerUserId &&
                            (
                                viewerUserId === profileUserId ||
                                viewerUserId === match.opponentUserId ||
                                match.isPublicReplay
                            )
                        );

                        return (
                            <tr key={match.gameId}>
                                <td>
                                    <Link
                                        to={`/players/${match.opponentUserId}`}
                                        className="ink-profile__opponent"
                                    >
                                        <Avatar
                                            name={name}
                                            src={
                                                match.opponentAvatarUrl ||
                                                null
                                            }
                                            size="sm"
                                        />

                                        <strong>{name}</strong>
                                    </Link>
                                </td>

                                <td>Standard (15×15)</td>

                                <td>
                                    <span
                                        className="ink-profile__result"
                                        data-result={result}
                                    >
                                        {result}
                                    </span>
                                </td>

                                <td>
                                    <span className="ink-profile__move-count">
                                        <Network
                                            size={15}
                                            aria-hidden="true"
                                        />

                                        {match.moveCount} moves
                                    </span>
                                </td>

                                <td>
                                    {new Date(
                                        match.finishedAt ??
                                        match.startedAt
                                    ).toLocaleString()}
                                </td>

                                <td>
                                    {canViewReplay && (
                                        <Link
                                            to={`/games/${match.gameId}`}
                                            className="ink-profile__replay"
                                            aria-label={`View match against ${name}`}
                                        >
                                            <ArrowRight
                                                size={18}
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}