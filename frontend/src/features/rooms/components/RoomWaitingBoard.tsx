const BOARD_SIZE = 15;

const gridIndices = Array.from(
    { length: BOARD_SIZE },
    (_, index) => index
);

const starPoints = [3, 7, 11];

function getPosition(index: number): string {
    return `${(index / (BOARD_SIZE - 1)) * 100}%`;
}

export function RoomWaitingBoard() {
    return (
        <div
            className="
                mx-auto w-full max-w-[470px]
                rounded-2xl border border-amber-200/60
                bg-[#e6ad68] bg-cover bg-center
                p-5 shadow-[0_12px_55px_rgba(0,0,0,0.45)]
            "
            style={{
                backgroundImage: 'url("/assets/textures/wood-texture.webp")',
            }}
        >
            <div className="relative aspect-square">
                <div className="absolute inset-3">
                    {gridIndices.map((index) => (
                        <span
                            key={`vertical-${index}`}
                            className="absolute top-0 bottom-0 w-px bg-amber-950/75"
                            style={{
                                left: getPosition(index),
                            }}
                        />
                    ))}

                    {gridIndices.map((index) => (
                        <span
                            key={`horizontal-${index}`}
                            className="absolute right-0 left-0 h-px bg-amber-950/75"
                            style={{
                                top: getPosition(index),
                            }}
                        />
                    ))}

                    {starPoints.flatMap((row) =>
                        starPoints.map((column) => (
                            <span
                                key={`${row}-${column}`}
                                className="
                                    absolute h-2 w-2
                                    -translate-x-1/2 -translate-y-1/2
                                    rounded-full bg-amber-950
                                "
                                style={{
                                    top: getPosition(row),
                                    left: getPosition(column),
                                }}
                            />
                        ))
                    )}
                </div>
            </div>

            <div
                className="
                    mt-2 flex justify-between px-2
                    font-mono text-xs font-semibold
                    text-amber-950
                "
            >
                {'ABCDEFGHIJKLMNO'.split('').map((letter) => (
                    <span key={letter}>
                        {letter}
                    </span>
                ))}
            </div>

            <p className="mt-3 text-center text-xs font-medium text-amber-950/70">
                15×15 · Waiting for the match
            </p>
        </div>
    );
}
