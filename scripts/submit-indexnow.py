#!/usr/bin/env python3
"""Notify IndexNow of explicitly selected changed URLs using a deployed key."""
import argparse
import datetime
import json
from pathlib import Path
import re
import sys
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--key-location", required=True)
    sources = parser.add_mutually_exclusive_group(required=True)
    sources.add_argument("--urls-file", type=Path, help="One genuinely changed URL per line")
    sources.add_argument("--sitemap", help="Use when all listed pages were added or changed")
    parser.add_argument("--endpoint", default="https://api.indexnow.org/indexnow")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    report = {"observedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
              "endpoint": args.endpoint, "keyLocation": args.key_location,
              "dryRun": args.dry_run, "urls": [], "httpStatus": None,
              "outcome": "not submitted", "response": ""}
    def get(url):
        with urlopen(Request(url, headers={"User-Agent": "AI-Discoverability/1.0"}), timeout=30) as response:
            return response.read().decode("utf-8")
    try:
        key_url = urlsplit(args.key_location)
        key = get(args.key_location).strip()
        if not re.fullmatch(r"[A-Za-z0-9-]{8,128}", key):
            raise ValueError("The deployed key does not have the IndexNow key format.")
        if args.urls_file:
            urls = [u.strip() for u in args.urls_file.read_text().splitlines() if u.strip()]
        else:
            doc = ET.fromstring(get(args.sitemap))
            if doc.tag.rsplit("}", 1)[-1] != "urlset":
                raise ValueError("Use a URL sitemap, or list changed page URLs in --urls-file.")
            urls = [node.text.strip() for node in doc.iter() if node.tag.endswith("}loc") or node.tag == "loc"]
        urls = list(dict.fromkeys(urls))
        report["urls"] = urls
        scope = key_url.path.rsplit("/", 1)[0] + "/"
        if not 1 <= len(urls) <= 10000:
            raise ValueError("Submit between 1 and 10,000 changed URLs.")
        if any(urlsplit(u).netloc != key_url.netloc or not urlsplit(u).path.startswith(scope) for u in urls):
            raise ValueError("A submitted URL is outside the deployed key's host/path scope.")
        if args.dry_run:
            report["outcome"] = "prepared; no notification sent"
        else:
            payload = {"host": key_url.netloc, "key": key,
                       "keyLocation": args.key_location, "urlList": urls}
            request = Request(args.endpoint, data=json.dumps(payload).encode(),
                              headers={"Content-Type": "application/json; charset=utf-8",
                                       "User-Agent": "AI-Discoverability/1.0"}, method="POST")
            try:
                with urlopen(request, timeout=30) as response:
                    report["httpStatus"] = response.status
                    report["response"] = response.read().decode("utf-8", errors="replace")
            except HTTPError as error:
                report["httpStatus"] = error.code
                report["response"] = error.read().decode("utf-8", errors="replace")
            report["outcome"] = {200: "received", 202: "received; ownership validation pending"}.get(
                report["httpStatus"], "submission rejected")
    except (ValueError, OSError, URLError, ET.ParseError) as error:
        report["outcome"] = "not submitted"
        report["error"] = str(error)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report, indent=2))
    return 0 if report["httpStatus"] in (200, 202) or report["outcome"] == "prepared; no notification sent" else 1

if __name__ == "__main__":
    sys.exit(main())
