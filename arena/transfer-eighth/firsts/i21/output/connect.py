from pathlib import Path
p=Path('site/js/index.js')
s=p.read_text().replace('import storage from "./storage.js";','import storage from "./storage.js";\nimport { createWorkspace } from "./workspace.js";')
s=s.replace('let database;', '''let database;
const workspace = createWorkspace(ui, restoreWorkspace);

function restoreWorkspace(db, data) {
    database?.db.close();
    database = db;
    document.title = db.meaningfulName || "Sqlime - SQLite Playground";
    ui.name.ready(db.name);
    workspace.attach(db, data);
    enableCommandBar();
}''')
s=s.replace('    const path = new DatabasePath(window.location.hash.slice(1));','''    if (!location.hash || history.state?.workspace === location.hash) {
        try {
            if (await workspace.restore()) return;
        } catch {
            ui.status.error("Local workspace could not be opened. Open a workspace file to continue.");
            return;
        }
    }
    const path = new DatabasePath(window.location.hash.slice(1));''')
s=s.replace('    showStarted();\n}', '''    showStarted();
    if (location.hash) history.replaceState({ workspace: location.hash }, "", location.href);
}''')
s=s.replace('        database = loadedDatabase;\n','')
s=s.replace('        }\n    } catch (exc)', '''        }
        database?.db.close();
        database = loadedDatabase;
    } catch (exc)''',1)
s=s.replace('database.query = database.query || storage.get(database.name);', '''// Only the workspace owns unexecuted SQL. The legacy cache may
    // contain only a selection or the last modifying statement.
    database.query = database.query || "";''')
s=s.replace('    ui.editor.focus();','    if (!matchMedia("(pointer: coarse)").matches) ui.editor.focus();',1)
s=s.replace('    storage.set(database.name, sql);', '''    try {
        storage.set(database.name, sql);
    } catch {
        // Local workspace persistence reports storage errors beside the editor.
    }''')
s=s.replace('        ui.status.fadeIn();','        ui.status.fadeIn();\n        workspace.executed(database);')
s=s.replace('    document.title = name;','    document.title = name;\n    workspace.persist();')
s=s.replace('    } else {\n        showWelcome();\n    }','''    } else {
        showWelcome();
    }
    workspace.attach(database);''')
s=s.replace('    const demo = actionButton("loadDemo", "demo database");','''    const demo = actionButton("loadDemo", "demo database");
    const workshop = '<a href="#fixtures/workshop.sqlite" class="sqlime-link">workshop.sqlite</a>';''')
s=s.replace('or load the ${demo}.','or open ${workshop} or the ${demo}.')
s=s.replace('    const file = event.detail;','''    const file = event.detail;
    if (/\\.json$/i.test(file.name)) return workspace.importFile(file);''')
s=s.replace('    storage.remove(DEFAULT_NAME);','''    workspace.reset();
    storage.remove(DEFAULT_NAME);''')
s=s.replace('    execute(event.detail);', '    execute(event.detail).catch(() => {});')
p.write_text(s)
