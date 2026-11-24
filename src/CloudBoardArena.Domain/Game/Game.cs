namespace CloudBoardArena.Domain.Games;

public sealed class Game
{
    public const int BoardSize = 15;
    public const int BoardCellCount = BoardSize * BoardSize;

    public Guid Id { get; private set; }

    public Guid RoomId { get; private set; }

    public bool IsCasual { get; private set; }


    public Guid BlackPlayerId { get; private set; }

    public Guid WhitePlayerId { get; private set; }

    public Guid? CurrentTurnUserId { get; private set; }

    public GameStatus Status { get; private set; }

    public GameResult? Result { get; private set; }

    public Guid? WinnerUserId { get; private set; }

    public DateTimeOffset StartedAt { get; private set; }

    public DateTimeOffset? FinishedAt { get; private set; }

    public int LastMoveNumber { get; private set; }
    public Guid? PendingDrawOfferedByUserId { get; private set;}
    public DateTimeOffset? PendingDrawOfferedAt { get; private set; }


    private Game()
    {
    }


    public Game(
        Guid id,
        Guid roomId,
        Guid blackPlayerId,
        Guid whitePlayerId,
        DateTimeOffset startedAt,
        bool isCasual = false)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException(
                "Game id cannot be empty.",
                nameof(id));
        }

        if (roomId == Guid.Empty)
        {
            throw new ArgumentException(
                "Room id cannot be empty.",
                nameof(roomId));
        }

        if (blackPlayerId == Guid.Empty)
        {
            throw new ArgumentException(
                "Black player id cannot be empty.",
                nameof(blackPlayerId));
        }

        if (whitePlayerId == Guid.Empty)
        {
            throw new ArgumentException(
                "White player id cannot be empty.",
                nameof(whitePlayerId));
        }

        if (blackPlayerId == whitePlayerId)
        {
            throw new InvalidOperationException(
                "Black and white players must be different users.");
        }

        Id = id;
        RoomId = roomId;
        BlackPlayerId = blackPlayerId;
        WhitePlayerId = whitePlayerId;

        CurrentTurnUserId = blackPlayerId;

        Status = GameStatus.Active;

        StartedAt = startedAt;

        IsCasual = isCasual;


        LastMoveNumber = 0;
    }


    public bool IsPlayer(Guid userId)
    {
        return userId == BlackPlayerId
            || userId == WhitePlayerId;
    }


    public bool IsCurrentTurn(Guid userId)
    {
        return Status == GameStatus.Active
            && CurrentTurnUserId == userId;
    }


    public void EnsureActive()
    {
        if (Status != GameStatus.Active)
        {
            throw new InvalidOperationException(
                "Game is already finished.");
        }
    }


    public int RegisterMove(Guid playerUserId)
    {
        EnsureActive();

        if (!IsPlayer(playerUserId))
        {
            throw new InvalidOperationException(
                "User is not a player in this game.");
        }

        if (!IsCurrentTurn(playerUserId))
        {
            throw new InvalidOperationException(
                "It is not this player's turn.");
        }

        LastMoveNumber++;

        return LastMoveNumber;
    }


    public void AdvanceTurn()
    {
        EnsureActive();

        if (CurrentTurnUserId == BlackPlayerId)
        {
            CurrentTurnUserId = WhitePlayerId;
            return;
        }

        if (CurrentTurnUserId == WhitePlayerId)
        {
            CurrentTurnUserId = BlackPlayerId;
            return;
        }

        throw new InvalidOperationException(
            "Current turn does not belong to either game player.");
    }

    public void OfferDraw(
        Guid offeringUserId,
        DateTimeOffset now)
    {
        EnsureActive();

        if (!IsPlayer(offeringUserId))
        {
            throw new InvalidOperationException(
                "Only game players can offer a draw.");
        }

        if (PendingDrawOfferedByUserId.HasValue)
        {
            throw new InvalidOperationException(
                "A draw offer is already pending.");
        }

        PendingDrawOfferedByUserId = offeringUserId;
        PendingDrawOfferedAt = now;
    }

    public void AcceptDraw(
        Guid acceptingUserId,
        DateTimeOffset now)
    {
        EnsureActive();

        if (!IsPlayer(acceptingUserId)
            || PendingDrawOfferedByUserId is null
            || PendingDrawOfferedByUserId == acceptingUserId)
        {
            throw new InvalidOperationException(
                "You cannot accept this draw offer.");
        }

        Finish(
            GameResult.Draw,
            null,
            now);
    }

    public void DeclineDraw(Guid decliningUserId)
    {
        EnsureActive();

        if (!IsPlayer(decliningUserId)
            || PendingDrawOfferedByUserId is null
            || PendingDrawOfferedByUserId == decliningUserId)
        {
            throw new InvalidOperationException(
                "You cannot decline this draw offer.");
        }

        ClearDrawOffer();
    }

    public void CancelDraw(Guid offeringUserId)
    {
        EnsureActive();

        if (PendingDrawOfferedByUserId != offeringUserId)
        {
            throw new InvalidOperationException(
                "Only the offering player can cancel.");
        }

        ClearDrawOffer();
    }

    public void ClearDrawOffer()
    {
        PendingDrawOfferedByUserId = null;
        PendingDrawOfferedAt = null;
    }

    public void Finish(
        GameResult result,
        Guid? winnerUserId,
        DateTimeOffset finishedAt)
    {
        EnsureActive();

        if (finishedAt < StartedAt)
        {
            throw new ArgumentException(
                "Game finish time cannot be before its start time.",
                nameof(finishedAt));
        }

        ValidateResult(
            result,
            winnerUserId);

        Status = GameStatus.Finished;
        Result = result;
        WinnerUserId = winnerUserId;
        FinishedAt = finishedAt;

        CurrentTurnUserId = null;
        ClearDrawOffer();
    }


    public void Resign(
        Guid resigningUserId,
        DateTimeOffset now)
    {
        EnsureActive();

        if (!IsPlayer(resigningUserId))
        {
            throw new InvalidOperationException(
                "Only a player in this game can resign.");
        }

        var winnerUserId =
            resigningUserId == BlackPlayerId
                ? WhitePlayerId
                : BlackPlayerId;

        Finish(
            GameResult.Forfeit,
            winnerUserId,
            now);
    }


    public bool IsBoardFull()
    {
        return LastMoveNumber >= BoardCellCount;
    }


    private void ValidateResult(
        GameResult result,
        Guid? winnerUserId)
    {
        switch (result)
        {
            case GameResult.BlackWin:

                if (winnerUserId != BlackPlayerId)
                {
                    throw new InvalidOperationException(
                        "BlackWin requires the black player to be the winner.");
                }

                break;


            case GameResult.WhiteWin:

                if (winnerUserId != WhitePlayerId)
                {
                    throw new InvalidOperationException(
                        "WhiteWin requires the white player to be the winner.");
                }

                break;


            case GameResult.Draw:

                if (winnerUserId is not null)
                {
                    throw new InvalidOperationException(
                        "A draw cannot have a winner.");
                }

                break;


            case GameResult.Forfeit:

                if (winnerUserId is null ||
                    !IsPlayer(winnerUserId.Value))
                {
                    throw new InvalidOperationException(
                        "A forfeit must have one of the game players as the winner.");
                }

                break;


            default:

                throw new ArgumentOutOfRangeException(
                    nameof(result),
                    result,
                    "Unknown game result.");
        }
    }



}
