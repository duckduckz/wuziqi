namespace CloudBoardArena.Application.Games.Models;

public sealed record GameSettlementResult(
    RatingChangeDto BlackPlayer,
    RatingChangeDto WhitePlayer);
