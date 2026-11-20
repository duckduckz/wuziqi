import argparse

from pathlib import Path
from typing import TypedDict

from PIL import Image, features

class AssetConfig(TypedDict):
    sources: list[str]
    output: str
    quality: int
    max_width: int | None
    lossless: bool


ASSETS: list[AssetConfig] = [
    {
        "sources": ["background5(1).png", "background5.png"],
        "output": "backgrounds/lobby.webp",
        "quality": 85,
        "max_width": None,
        "lossless": False,
    },
    {
        "sources": ["background6(1).png", "background6.png"],
        "output": "backgrounds/waiting-room.webp",
        "quality": 85,
        "max_width": None,
        "lossless": False,
    },
    {
        "sources": ["background3-night.png"],
        "output": "backgrounds/game-night.webp",
        "quality": 85,
        "max_width": None,
        "lossless": False,
    },
    {
        "sources": [
            "createRoomButtonBackground(1).png",
            "createRoomButtonBackground.png",
        ],
        "output": "banners/create-room.webp",
        "quality": 90,
        "max_width": 1600,
        "lossless": False,
    },
    {
        "sources": [
            "playWithAiButtonBackground(1).png",
            "playWithAiButtonBackground.png",
        ],
        "output": "banners/play-vs-ai.webp",
        "quality": 90,
        "max_width": 1600,
        "lossless": False,
    },
    {
        "sources": ["cornerFlower(1).png", "cornerFlower.png"],
        "output": "decorations/plum-branch.webp",
        "quality": 90,
        "max_width": 1100,
        "lossless": False,
    },
    {
        "sources": ["cornerFlower2(1).png", "cornerFlower2.png"],
        "output": "decorations/pavilion-blossom.webp",
        "quality": 90,
        "max_width": 1200,
        "lossless": False,
    },
    {
        "sources": [
            "cornerBanboo(1).png",
            "cornerBanboo.png",
            "cornerBamboo.png",
        ],
        "output": "decorations/bamboo.webp",
        "quality": 90,
        "max_width": 1000,
        "lossless": False,
    },
    {
        "sources": ["branding(1).png", "branding.png"],
        "output": "branding/cloudboard-logo.webp",
        "quality": 100,
        "max_width": 1200,
        "lossless": True,
    },
]


REFERENCES = [
    ("lobby-ui.png", "lobby-reference.webp"),
    ("waiting-room-ui.png", "waiting-room-reference.webp"),
    ("inGame-ui.png", "game-reference.webp"),
]


def find_source(folder: Path, names: list[str]) -> Path:
    for name in names:
        candidate = folder / name

        if candidate.is_file():
            return candidate

    raise FileNotFoundError(
        f"Missing source image. Expected one of: {names}"
    )


def convert_image(
    source: Path,
    destination: Path,
    quality: int,
    max_width: int | None = None,
    lossless: bool = False,
) -> None:
    destination.parent.mkdir(
        parents=True,
        exist_ok=True,
    )


    with Image.open(source) as original:
        rgba_image = original.convert("RGBA")

        alpha_extrema = rgba_image.getchannel("A").getextrema()

        has_transparency = alpha_extrema != (255, 255)

        if has_transparency:
            image = rgba_image
        else:
            image = rgba_image.convert("RGB")


        if max_width is not None and image.width > max_width:
            new_height = round(
                image.height * max_width / image.width
            )

            image = image.resize(
                (max_width, new_height),
                Image.Resampling.LANCZOS,
            )

        image.save(
            destination,
            format="WEBP",
            quality=quality,
            method=4,
            lossless=lossless,
        )

        source_kb = source.stat().st_size / 1024
        output_kb = destination.stat().st_size / 1024

        saving = (
            100 * (1 - output_kb / source_kb)
            if source_kb > 0
            else 0
        )

        print(
            f"{source.name} -> {destination.name}\n"
            f"    Size: {image.width}x{image.height}\n"
            f"    Alpha: {has_transparency}\n"
            f"    PNG: {source_kb:.1f} KB\n"
            f"    WebP: {output_kb:.1f} KB\n"
            f"    Reduction: {saving:.1f}%\n"
        )


def main() -> None:
    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--source",
        type=Path,
        required=True,
    )

    parser.add_argument(
        "--output",
        type=Path,
        required=True,
    )

    parser.add_argument(
        "--references",
        type=Path,
        required=True,
    )

    args = parser.parse_args()

    if not features.check("webp"):
        raise SystemExit(
            "This Pillow installation does not support WebP."
        )

    source_folder = args.source.resolve()
    output_folder = args.output.resolve()
    reference_folder = args.references.resolve()

    if not source_folder.is_dir():
        raise SystemExit(
            f"Source folder does not exist: {source_folder}"
        )

    # Validate every input before creating output files.
    for asset in ASSETS:
        find_source(source_folder, asset["sources"])

    for source_name, _ in REFERENCES:
        find_source(source_folder, [source_name])

    # Convert production assets.
    for asset in ASSETS:
        source = find_source(
            source_folder,
            asset["sources"],
        )

        destination = (
            output_folder / asset["output"]
        )

        convert_image(
            source=source,
            destination=destination,
            quality=asset["quality"],
            max_width=asset["max_width"],
            lossless=asset["lossless"],
        )

    # Reference mockups are documentation assets only.
    for source_name, output_name in REFERENCES:
        convert_image(
            source=source_folder / source_name,
            destination=reference_folder / output_name,
            quality=92,
        )

    print("Ink asset conversion completed.")


if __name__ == "__main__":
    main()
