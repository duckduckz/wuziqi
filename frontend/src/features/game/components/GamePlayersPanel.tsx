import { InkSectionTitle } from '@/components/ui';

import { GameStatus, type GameDetails, type Guid, type RoomDetails } from '@/types/api';
import { GamePlayerCard } from './GamePlayerCard';
import { TurnIndicator } from './TurnIndicator';

interface GamePlayersPanelProps {
    game: GameDetails;
    room?: RoomDetails;
    viewerUserId?: Guid;
}

export function GamePlayersPanel({
    game,
    room,
    viewerUserId,
}: GamePlayersPanelProps) {
    const isFinished =
        game.status === GameStatus.Finished;

    const blackIsTurn =
        !isFinished &&
        game.currentTurnUserId ===
            game.blackPlayerId;

    const whiteIsTurn =
        !isFinished &&
        game.currentTurnUserId ===
            game.whitePlayerId;

    const isMyTurn =
        !isFinished &&
        game.currentTurnUserId ===
            viewerUserId;

    const blackMember = room?.players.find(
        (player) =>
            player.userId === game.blackPlayerId
    );

    const whiteMember = room?.players.find(
        (player) =>
            player.userId === game.whitePlayerId
    );


    return (
        <section
            className="ink-game__section ink-game__players"
            aria-label="Players"
        >
            <InkSectionTitle>
                Players
            </InkSectionTitle>

            <div className="ink-game__player-list">
                <GamePlayerCard
                    userId={game.blackPlayerId}
                    color="black"
                    isHost={
                        room?.hostUserId ===
                        game.blackPlayerId
                    }
                    isTurn={blackIsTurn}
                    isWinner={
                        game.winnerUserId ===
                        game.blackPlayerId
                    }
                    isSelf={
                        viewerUserId ===
                        game.blackPlayerId
                    }

                    fallbackName={
                        blackMember?.displayName ||
                        blackMember?.userName
                    }
                    isGuest={
                        blackMember?.userName.startsWith('Guest-') ?? false
                    }

                />

                <div
                    className="ink-game__vs"
                    aria-hidden="true"
                >
                    VS
                </div>

                <GamePlayerCard
                    userId={game.whitePlayerId}
                    color="white"
                    isHost={
                        room?.hostUserId ===
                        game.whitePlayerId
                    }
                    isTurn={whiteIsTurn}
                    isWinner={
                        game.winnerUserId ===
                        game.whitePlayerId
                    }
                    isSelf={
                        viewerUserId ===
                        game.whitePlayerId
                    }


                    fallbackName={
                        whiteMember?.displayName ||
                        whiteMember?.userName
                    }
                    isGuest={
                        whiteMember?.userName.startsWith('Guest-') ?? false
                    }

                />
            </div>

            <TurnIndicator
                game={game}
                isMyTurn={isMyTurn}
            />
        </section>
    );
}