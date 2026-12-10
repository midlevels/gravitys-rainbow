from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


root = Path(__file__).resolve().parent.parent
dist = root / "dist"
archive = dist / "gravitys-rainbow.zip"

if not (dist / "index.html").is_file():
    raise SystemExit("Build the site with npm run build before creating the download.")

instructions = """Gravity's Rainbow Reader's Companion

Extract the entire archive, then open a terminal in the folder containing
the gravitys-rainbow folder and run:

  python3 -m http.server 8000

On Windows, use: py -m http.server 8000

Open http://localhost:8000/gravitys-rainbow/ in your browser.
Python must be installed. Node.js is not needed to run this prebuilt site.
Press Ctrl+C in the terminal to stop the server.
"""

files = sorted(path for path in dist.rglob("*") if path.is_file() and path != archive)
with ZipFile(archive, "w", compression=ZIP_DEFLATED) as bundle:
    bundle.writestr("README.txt", instructions)
    for path in files:
        bundle.write(path, Path("gravitys-rainbow") / path.relative_to(dist))

print(f"Created {archive}")
