from pathlib import Path
base=Path(__file__).resolve().parent
src=base/'src'
text=(src/'index.html').read_text()
for key,file in [('TASKS','tasks.js'),('FAMILIES','families.js'),('COMMUNITY','community.js'),('VALLEY','valley.json'),('STYLE','style.css'),('SIM','sim.js'),('OUTLOOK','outlook.js'),('MOTION','motion.js'),('WORK','work.js'),('ART','art.js'),('UI','ui.js'),('PEOPLE','social-ui.js'),('QUESTS','task-ui.js')]:
    text=text.replace('/*'+key+'*/',(src/file).read_text())
(base/'薪火.html').write_text(text)
