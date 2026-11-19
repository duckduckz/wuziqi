import { Panel } from '@/components/ui';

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
    const isFinished = game.status === GameStatus.Finished;

    const blackIsTurn =
        !isFinished &&
        game.currentTurnUserId === game.blackPlayerId;

    const whiteIsTurn =
        !isFinished &&
        game.currentTurnUserId === game.whitePlayerId;

    const isMyTurn =
        !isFinished &&
        game.currentTurnUserId === viewerUserId;

    return (
        <Panel title="Players">
            <div className="space-y-4">
                <GamePlayerCard
                    userId={game.blackPlayerId}
                    color="black"
                    isHost={
                        room?.hostUserId === game.blackPlayerId
                    }
                    isTurn={blackIsTurn}
                    isWinner={
                        game.winnerUserId === game.blackPlayerId
                    }
                    isSelf={
                        viewerUserId === game.blackPlayerId
                    }
                />

                <p className="text-center text-xl font-black tracking-widest text-cyan-300">
                    VS
                </p>

                <GamePlayerCard
                    userId={game.whitePlayerId}
                    color="white"
                    isHost={
                        room?.hostUserId === game.whitePlayerId
                    }
                    isTurn={whiteIsTurn}
                    isWinner={
                        game.winnerUserId === game.whitePlayerId
                    }
                    isSelf={
                        viewerUserId === game.whitePlayerId
                    }
                />

                <TurnIndicator
                    game={game}
                    isMyTurn={isMyTurn}
                />
            </div>
        </Panel>
    );
}