from pathlib import Path

from PIL import Image, ImageDraw


def build(source: Path, destination: Path, prefix: str) -> None:
    pages = sorted(source.glob("page-*.png"), key=lambda path: int(path.stem.split("-")[1]))
    thumbnails = []
    for page in pages:
        image = Image.open(page).convert("RGB")
        image.thumbnail((420, 590))
        tile = Image.new("RGB", (440, 620), "#eeeeee")
        tile.paste(image, ((440 - image.width) // 2, 20))
        ImageDraw.Draw(tile).text((10, 4), page.stem, fill="#111111")
        thumbnails.append(tile)
    for group, start in enumerate(range(0, len(thumbnails), 4), 1):
        sheet = Image.new("RGB", (900, 1280), "#d8ddd8")
        for index, image in enumerate(thumbnails[start:start + 4]):
            sheet.paste(image, ((index % 2) * 450, (index // 2) * 640))
        sheet.save(destination / f"{prefix}-contact-{group}.png")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    out = root / "docs" / "rendered"
    build(out / "pdf", out / "pdf", "pdf")
    build(out / "docx", out / "docx", "docx")
