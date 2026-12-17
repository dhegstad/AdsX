import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import matter from 'gray-matter';
import {whopSignupUrl, whopExceptions} from '../src/lib/whop-partner-links.mjs';
import {calculatorPath} from '../src/lib/calculator-distribution.mjs';

export function checkWhopLinks(articles) {
  const pages = new Map([[calculatorPath, whopSignupUrl(calculatorPath)]]);
  const issues = [];
  for (const [slug, raw] of articles) {
    const path = '/blog/' + slug;
    const {data, content} = matter(raw);
    const links = content.match(/https?:\/\/(?:www\.)?whop\.com\/(?:start\b|\?a=)[^\s)"<>]*/gi) ?? [];
    if (!links.length && !data.topics?.includes('whop') && !/\bwhop\b/i.test(slug + ' ' + data.title)) continue;
    const url = whopSignupUrl(path);
    pages.set(path, url);
    if (!content.includes('](' + url + ')') || links.some(link => link !== url)) {
      issues.push(path + ' must use ' + url + ' on all Whop signup CTAs');
    }
    if (!/Dennis Hegstad (?:is employed at|works at) Whop/i.test(content) || !/commission|compensation/i.test(content)) {
      issues.push(path + ' needs the Whop employment and referral disclosure');
    }
  }
  if (issues.length) throw new Error(issues.join('\n'));
  return pages;
}

export function whopInventory() {
  const directory = new URL('../src/content/blog/', import.meta.url);
  const pages = checkWhopLinks(readdirSync(directory).filter(f => f.endsWith('.mdx'))
    .map(f => [f.slice(0,-4), readFileSync(new URL(f, directory), 'utf8')]));
  for (const path of Object.keys(whopExceptions)) {
    if (!pages.has(path)) throw new Error('Missing Whop page ' + path);
  }
  if (new Set(pages.values()).size !== 4) throw new Error('Expected four active Whop links');
  return pages;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('Checked four Whop Partners links on', whopInventory().size, 'pages.');
}
