#!/usr/bin/env python3
"""Dump review-owned native data copies in full for record and relationship comparison."""
import base64, datetime, json, pathlib, plistlib, sqlite3, sys

def plain(value):
    if isinstance(value, bytes):
        result = {"native_bytes_base64": base64.b64encode(value).decode(), "size_bytes": len(value)}
        try:
            text = value.decode("utf-8")
            result["utf8"] = text
            try:
                result["json"] = json.loads(text)
            except ValueError:
                pass
        except UnicodeDecodeError:
            pass
        return result
    if isinstance(value, datetime.datetime):
        return {"native_date_iso8601": value.isoformat()}
    if isinstance(value, dict):
        return {str(k): plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [plain(v) for v in value]
    return value

run = pathlib.Path(sys.argv[1])
catalog = {}
for snapshot in sorted((run / "data-snapshots").glob("*")):
    files = {}
    for path in sorted(snapshot.rglob("*")):
        if not path.is_file():
            continue
        relative = str(path.relative_to(snapshot))
        raw = path.read_bytes()
        entry = {"size_bytes": len(raw)}
        try:
            if raw.startswith(b"SQLite format 3"):
                connection = sqlite3.connect("file:" + str(path) + "?mode=ro", uri=True)
                connection.row_factory = sqlite3.Row
                names = [row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")]
                tables = {}
                for name in names:
                    quoted = '"' + name.replace('"', '""') + '"'
                    tables[name] = [plain(dict(row)) for row in connection.execute("SELECT * FROM " + quoted)]
                entry["sqlite_tables"] = tables
                connection.close()
            elif raw.startswith(b"bplist") or raw.lstrip().startswith(b"<?xml"):
                entry["plist"] = plain(plistlib.loads(raw))
            elif raw.lstrip().startswith((b"{", b"[")):
                entry["json"] = json.loads(raw)
            else:
                entry["native_file_retained"] = relative
        except Exception as error:
            entry["read_error"] = repr(error)
        files[relative] = entry
    catalog[snapshot.name] = files
out = run / "native-data-complete.json"
out.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n")
print(str(out))
print(json.dumps({name: list(files) for name, files in catalog.items()}, ensure_ascii=False))
