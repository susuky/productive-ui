from pathlib import Path
p=Path('site/js/index.js')
s=p.read_text()
s=s.replace('import github', 'import { createWorkspace } from "./workspace.js";\nimport github')
s=s.replace('let database;', '''let database;
const workspace = createWorkspace(ui, loaded => {
    if (database) database.db.close();
    database = loaded;
    document.title = database.name;
    ui.name.ready(database.name);
    enableCommandBar();
});

document.querySelectorAll("#toolbar svg, #commandbar svg").forEach(icon => icon.setAttribute("aria-hidden","true"));''')
s=s.replace('    const path = new DatabasePath(window.location.hash.slice(1));','''    if (!window.location.hash && await workspace.restore()) return;
    const path = new DatabasePath(window.location.hash.slice(1));''')
s=s.replace('    showStarted();','    showStarted();\n    workspace.attach(database);')
s=s.replace('        database = loadedDatabase;\n','').replace('    database.query = database.query || storage.get(database.name);','')
s=s.replace('        }\n    } catch (exc) {','''        }
        if (database) database.db.close();
        database = loadedDatabase;
    } catch (exc) {''',1)
s=s.replace('    } finally {\n        ui.status.fadeIn();','    } finally {\n        workspace.committed(database);\n        ui.status.fadeIn();')
s=s.replace('    document.title = name;','    document.title = name;\n    workspace.saveName();')
s=s.replace('    const file = event.detail;','''    const file = event.detail;
    ui.toolbar.file.value = "";
    if (/\\.json$/i.test(file.name)) return workspace.open(file);''')
s=s.replace('    execute(event.detail);','    execute(event.detail).catch(() => {});')
s=s.replace('    storage.remove(DEFAULT_NAME);','''    storage.remove(DEFAULT_NAME);''')
s=s.replace('    let message = `<p>${MESSAGES.invite}<br>or load the ${demo}.</p>`;','''    const workshop = '<a class="sqlime-link" href="#fixtures/workshop.sqlite">workshop database</a>';
    let message = `<p>Write SQL or open the ${workshop} or ${demo}.</p>`;''')
s=s.replace('    message += `<p>Click the logo anytime to start from scratch.</p>`;','')
p.write_text(s)
