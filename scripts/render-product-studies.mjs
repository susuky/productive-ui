import { mkdir, writeFile } from 'node:fs/promises';
import { cases } from '../docs/cases/product-data.js';

const site = 'https://susuky.github.io/productive-ui/';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const link = ({label, href}) => '<a href="' + escape(href) + '">' + escape(label) + '</a>';

export async function renderProductStudies() {
  const generated = [];
  for (const product of cases) {
    const publication = product.currentPublication;
    const study = publication?.study;
    if (!study) continue;
    const desktop = product.views.find(view => view.id === study.desktop);
    const phone = product.views.find(view => view.id === study.phone);
    if (!desktop || !phone) throw new Error('Study needs its actual desktop and phone frames: ' + product.id);
    const url = site + 'cases/' + study.slug + '/';
    const title = product.title + ' UI/UX redesign — Productive UI';
    const imageURL = site + 'cases/' + desktop.after;
    const citations = publication.evidence.map(item => item.href);
    const schema = {
      '@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#page',
      name: title, description: study.description, url, inLanguage: 'en',
      isPartOf: {'@id': site + '#website', '@type': 'WebSite', name: 'Productive UI', url: site},
      about: {'@id': site + '#software', '@type': 'SoftwareSourceCode', name: 'Productive UI', url: site},
      primaryImageOfPage: {'@type': 'ImageObject', url: imageURL, width: desktop.width, height: desktop.height},
      citation: citations
    };
    const comparison = '../?case=' + product.id + '&amp;view=' + desktop.id + '&amp;mode=compare';
    const phoneComparison = '../?case=' + product.id + '&amp;view=' + phone.id + '&amp;mode=compare';
    const metricRows = study.metrics.map(row => '<tr><th scope="row">' + escape(row[0]) + '</th><td>' + escape(row[1]) + '</td><td>' + escape(row[2]) + '</td></tr>').join('\n');
    const changeList = publication.changes.map(text => '<li>' + escape(text) + '</li>').join('');
    const evidence = publication.evidence.map(item => '<li>' + link(item) + '</li>').join('');
    const html = '<!doctype html>\n<html lang="en"><head>\n' +
      '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<title>' + escape(title) + '</title>\n<meta name="description" content="' + escape(study.description) + '">\n' +
      '<link rel="canonical" href="' + url + '"><meta name="robots" content="index,follow,max-image-preview:large">\n' +
      '<meta name="theme-color" content="#f6f5ef"><link rel="icon" href="../../assets/mark.svg" type="image/svg+xml">\n' +
      '<link rel="stylesheet" href="../../site.css"><link rel="stylesheet" href="../studies.css">\n' +
      '<meta property="og:type" content="article"><meta property="og:site_name" content="Productive UI">\n' +
      '<meta property="og:title" content="' + escape(title) + '"><meta property="og:description" content="' + escape(study.description) + '">\n' +
      '<meta property="og:url" content="' + url + '"><meta property="og:image" content="' + imageURL + '">\n' +
      '<meta property="og:image:alt" content="' + escape(product.title + ' — ' + desktop.description) + '">\n' +
      '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + escape(title) + '">\n' +
      '<meta name="twitter:description" content="' + escape(study.description) + '"><meta name="twitter:image" content="' + imageURL + '">\n' +
      '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<', '\\u003c') + '</script>\n' +
      '</head><body class="product-study"><a class="skip" href="#main">Skip to content</a>\n' +
      '<header class="site-header wrap"><a class="brand" href="../../" aria-label="Productive UI home"><img src="../../assets/mark.svg" width="28" height="28" alt="">productive<span>ui</span></a>' +
      '<nav aria-label="Main navigation"><a href="../">Cases</a><a href="../../install/">Install</a><a href="https://github.com/susuky/productive-ui">GitHub ↗</a></nav></header>\n' +
      '<main id="main" class="wrap"><article><header class="study-intro"><p class="study-kicker">' + escape(product.title) + ' / Productive UI</p>' +
      '<h1>' + escape(study.headline) + '</h1><p class="study-lead">' + escape(study.description) + '</p>' +
      '<a class="study-action study-desktop" href="' + comparison + '">Compare before and after <span aria-hidden="true">↗</span></a>' +
      '<a class="study-action study-phone" href="' + phoneComparison + '">Compare before and after <span aria-hidden="true">↗</span></a></header>\n' +
      '<figure class="study-hero"><picture><source media="(max-width:600px)" srcset="../' + escape(phone.after) + '" width="' + phone.width + '" height="' + phone.height + '">' +
      '<img src="../' + escape(desktop.after) + '" width="' + desktop.width + '" height="' + desktop.height + '" alt="' + escape(study.imageAlt) + '" fetchpriority="high"></picture>' +
      '<figcaption>' + escape(study.imageCaption) + '</figcaption></figure>\n' +
      '<section class="study-results" aria-labelledby="results-title"><div><h2 id="results-title">The difference in use.</h2><p>' + escape(study.conditions) + '</p></div>' +
      '<table><caption class="sr-only">Matched before and after measurements</caption><thead><tr><th scope="col">Measure</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>' + metricRows + '</tbody></table></section>\n' +
      '<section class="study-body" aria-labelledby="decisions-title"><h2 id="decisions-title">What changed.</h2><ul class="study-changes">' + changeList + '</ul>' +
      '<h2>Keep the complete work.</h2><p>' + escape(publication.kept) + '</p><p>' + escape(study.native) + '</p>' +
      '<h2>Independent judgment.</h2><p>' + escape(publication.review) + '</p>' +
      '<h2>Inspect the source.</h2><ul class="study-evidence">' + evidence + '</ul><p class="study-version">Reviewed application source: ' + escape(publication.release) + '.</p></section>\n' +
      '</article></main><footer class="wrap study-footer"><a href="../">All comparisons</a><a href="../../evidence/">Evidence</a><a href="../../install/">Use Productive UI</a></footer></body></html>\n';
    const directory = 'docs/cases/' + study.slug;
    await mkdir(directory, {recursive:true});
    await writeFile(directory + '/index.html', html);
    generated.push({id:product.id, path:directory + '/index.html', url, release:publication.release, citations:citations.length});
  }
  return generated;
}

if (process.argv[1]?.endsWith('/render-product-studies.mjs') || process.argv[1] === 'scripts/render-product-studies.mjs') {
  console.log(JSON.stringify(await renderProductStudies(), null, 2));
}
