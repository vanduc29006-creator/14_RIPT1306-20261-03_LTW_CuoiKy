from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_NAME = "Nhom14_RIPT1306-20261-03_LTW_CuoiKy"
DESTINATION = ROOT.parent / f"{ROOT.name}.zip"
EXCLUDED_DIRS = {"node_modules", "dist", ".git", "rendered", "__pycache__"}
EXCLUDED_NAMES = {".env", ".DS_Store"}


def should_include(path: Path) -> bool:
    relative = path.relative_to(ROOT)
    if path.name in EXCLUDED_NAMES or path.name.startswith("~$"):
        return False
    if path.name.startswith(".env.") and path.name != ".env.example":
        return False
    if any(part in EXCLUDED_DIRS for part in relative.parts):
        return False
    if relative.parts[:2] == ("server", "uploads") and path.name != ".gitkeep":
        return False
    return path.is_file()


with ZipFile(DESTINATION, "w", compression=ZIP_DEFLATED, compresslevel=8) as archive:
    for path in sorted(ROOT.rglob("*")):
        if should_include(path):
            archive.write(path, Path(ARCHIVE_NAME) / path.relative_to(ROOT))

print(DESTINATION)
