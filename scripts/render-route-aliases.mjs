import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const isTestMirror = existsSync(resolve(root, '.nojekyll'));
const base = isTestMirror ? '/test' : '';
const source = readFileSync(resolve(root, 'scripts/site-template.html'), 'utf8');
const projectsSection = source.match(/<section id="projects"[\s\S]*?<\/section>/)?.[0] ?? '';
const projectSlugs = [...projectsSection.matchAll(/href="\/(?:test\/)?projects\/([a-z0-9-]+)\/?"/g)].map(match => match[1]);
const reserved = new Set([
  'home', 'about', 'experiments', 'projects', 'work', 'contact', 'neural', 'atnw',
  'matter-of-perspective', 'reset', 'mismemories', 'an-unlikely-continuum',
  'favicon', 'robots', 'sitemap', 'llms', '404'
]);
const uniqueProjectSlugs = [...new Set(projectSlugs)];
for (const slug of uniqueProjectSlugs) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid project slug: ' + slug);
  if (reserved.has(slug)) throw new Error('Project slug conflicts with a reserved root route: ' + slug);
}

const experiments = [
  ['matter-of-perspective', 'experiments/matter-of-perspective'],
  ['reset', 'experiments/reset'],
  ['mismemories', 'experiments/mismemories'],
  ['an-unlikely-continuum', 'experiments/an-unlikely-continuum']
];
const aliases = [
  ...experiments.map(([slug, path]) => ({slug, path, canonical: 'https://lifeafterlogic.com/' + path})),
  ...uniqueProjectSlugs.map(slug => ({slug, path: 'projects/' + slug, canonical: 'https://lifeafterlogic.com/projects/' + slug}))
];

if (isTestMirror) {
  for (const alias of aliases) {
    const target = base + '/' + alias.path + '/';
    const html = [
      '<!doctype html>',
      '<html lang="en-GB">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="robots" content="noindex, nofollow">',
      '<link rel="canonical" href="' + alias.canonical + '">',
      '<meta http-equiv="refresh" content="0;url=' + target + '">',
      '<title>Redirecting — LifeAfterLogic</title>',
      '<script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash);</script>',
      '</head>',
      '<body><a href="' + target + '">Continue to the official LifeAfterLogic page</a></body>',
      '</html>',
      ''
    ].join('\n');
    const outputPath = resolve(root, alias.slug, 'index.html');
    mkdirSync(dirname(outputPath), {recursive:true});
    writeFileSync(outputPath, html);
  }
} else {
  const redirectPath = resolve(root, '_redirects');
  let redirects = readFileSync(redirectPath, 'utf8');
  const start = '# BEGIN GENERATED PROJECT SHORT ALIASES';
  const end = '# END GENERATED PROJECT SHORT ALIASES';
  if (!redirects.includes(start) || !redirects.includes(end)) throw new Error('Project alias markers missing from _redirects');
  const generatedRedirects = uniqueProjectSlugs.flatMap(slug => [
    '/' + slug + ' /projects/' + slug + ' 301',
    '/' + slug + '/ /projects/' + slug + ' 301',
    '/projects/' + slug + '/ /projects/' + slug + ' 301'
  ]);
  const block = [start, ...generatedRedirects, end].join('\n');
  redirects = redirects.replace(new RegExp(start + '[\\s\\S]*?' + end), block);
  writeFileSync(redirectPath, redirects);

  const sitemapPath = resolve(root, 'sitemap.xml');
  let sitemap = readFileSync(sitemapPath, 'utf8');
  const sitemapStart = '  <!-- BEGIN GENERATED PROJECT URLS -->';
  const sitemapEnd = '  <!-- END GENERATED PROJECT URLS -->';
  if (!sitemap.includes(sitemapStart) || !sitemap.includes(sitemapEnd)) throw new Error('Project sitemap markers missing');
  const sitemapBlock = [sitemapStart, ...uniqueProjectSlugs.map(slug => '  <url><loc>https://lifeafterlogic.com/projects/' + slug + '</loc></url>'), sitemapEnd].join('\n');
  sitemap = sitemap.replace(new RegExp(sitemapStart + '[\\s\\S]*?' + sitemapEnd), sitemapBlock);
  writeFileSync(sitemapPath, sitemap);
}
