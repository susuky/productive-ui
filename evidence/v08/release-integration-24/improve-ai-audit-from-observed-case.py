from pathlib import Path
import json,subprocess
from datetime import datetime,timezone
repo=Path('/home/nvidia/ping/ai-discoverability')
out=repo/'examples/productive-ui/publication-24'
out.mkdir(exist_ok=True)
p=repo/'skills/ai-discoverability/scripts/audit.py';text=p.read_text()
text=text.replace('from html.parser import HTMLParser\n','from html.parser import HTMLParser\nfrom ipaddress import ip_address\n',1)
needle='def html_report(response, groups, robots_response):\n';assert needle in text
helper="""def local_preview_url(value):
    host = (urlsplit(value).hostname or "").lower().rstrip(".")
    if host == "localhost" or host.endswith(".localhost"):
        return True
    try:
        address = ip_address(host)
        return address.is_loopback or address.is_unspecified
    except ValueError:
        return False


"""
text=text.replace(needle,helper+needle,1)
needle='    policies = {bot: robots_policy(groups, bot, response["final_url"], robots_response["status"],\n'
assert needle in text
text=text.replace(needle,'    preview_links = [] if local_preview_url(response["final_url"]) else [\n        link["url"] for link in links if local_preview_url(link["url"])]\n'+needle,1)
needle='"robots_policies": policies, "json_ld": structured, "links": links, "invalid_urls": invalid_urls}'
assert needle in text
text=text.replace(needle,'"robots_policies": policies, "json_ld": structured, "links": links,\n            "local_preview_links": sorted(set(preview_links)), "invalid_urls": invalid_urls}',1)
needle='        if not page["title"]:\n'
assert needle in text
text=text.replace(needle,'        for preview_url in page["local_preview_links"]:\n            finding("fix", "local_preview_link", target,\n                    f"Public HTML links to {preview_url}; publish the intended relative or public URL and replay that action.")\n'+needle,1)
p.write_text(text)
p=repo/'tests/test_audit.py';text=p.read_text()
needle='class AuditFailures(unittest.TestCase):\n';assert needle in text
tests="""
    def test_public_prerendered_image_link_uses_public_deployment_path(self):
        body = ('<title>Case study</title><a id="full-size-link" '
                'href="http://127.0.0.1:5840/assets/after.png">Open image</a>'
                '<a href="../assets/after.png">After</a>'
                '<a href="https://docs.example/guide">Guide</a>')
        response = {"body": body, "final_url": "https://owner.github.io/project/cases/",
                    "headers": {}}
        robots = {"status": 404, "truncated": False}
        before = audit.html_report(response, [], robots)
        self.assertEqual(before["local_preview_links"],
                         ["http://127.0.0.1:5840/assets/after.png"])
        response["body"] = body.replace("http://127.0.0.1:5840/assets/after.png",
                                        "../assets/after.png")
        after = audit.html_report(response, [], robots)
        self.assertEqual(after["local_preview_links"], [])
        self.assertEqual(after["links"][0]["url"],
                         "https://owner.github.io/project/assets/after.png")

    def test_loopback_links_are_reported_only_on_public_pages(self):
        urls = ["http://localhost:5840/image", "http://127.0.0.2/image",
                "http://[::1]/image", "http://preview.localhost/image",
                "http://0.0.0.0/image"]
        body = "".join(f'<a href="{url}">Image</a>' for url in urls)
        robots = {"status": 404, "truncated": False}
        response = {"body": body, "final_url": "https://example.com/cases/",
                    "headers": {}}
        self.assertEqual(audit.html_report(response, [], robots)["local_preview_links"],
                         sorted(urls))
        response["final_url"] = "http://127.0.0.1:5840/cases/"
        self.assertEqual(audit.html_report(response, [], robots)["local_preview_links"], [])
        self.assertFalse(audit.local_preview_url("https://notlocalhost.example/image"))
"""
text=text.replace(needle,needle+tests+'\n',1);p.write_text(text)
p=repo/'skills/ai-discoverability/references/implementation.md';text=p.read_text()
needle='Google processes JavaScript through crawling, rendering, and indexing;'
assert needle in text
addition='When serializing a local browser render, preserve deployment-relative links or use the actual public origin. A DOM property such as image.src can expand a relative asset into http://127.0.0.1:5840/... and leave an unusable public download link. Inspect the serialized HTML and operate the link after deployment. The audit reports local_preview_link for localhost or loopback targets on a public page; local preview audits keep their local links.\n\n'
text=text.replace(needle,addition+needle,1);p.write_text(text)
p=repo/'skills/ai-discoverability/SKILL.md';text=p.read_text()
needle='Inspect desktop and mobile in a browser for broken navigation, displaced primary actions, and unexpected content differences.'
assert needle in text
text=text.replace(needle,needle+' Replay generated image/download links on the public origin and replace any local-preview destination with the intended deployment URL.',1);p.write_text(text)
(out/'audit-change.json').write_text(json.dumps({'implementedAt':datetime.now(timezone.utc).isoformat(),'observedDefect':'Productive UI case prerender serialized the full-size image link with the local preview origin.','finding':'local_preview_link','scope':'HTTP(S) anchors in initial HTML on a non-local observed origin. Local audits retain legitimate local links.','fix':'Preserve the source image attribute as the relative full-size destination before serializing the page.','productRelease':'9ac80506b0fd67062ea0a911fbcbab5e967eab2d','originalBenchmarkUnchanged':True},indent=2)+'\n')
print('AI_LOCAL_PREVIEW_CHECK_IMPLEMENTED')
