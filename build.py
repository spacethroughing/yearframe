from pathlib import Path
base = Path(__file__).resolve().parent
html = (base / 'app.html').read_text()
for marker, file in [('/*THEME*/','app.css'), ('/*MAIN*/','app.js')]:
    html = html.replace(marker, (base / file).read_text())
(base / 'index.html').write_text(html)
