import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import matter from 'gray-matter';
import {whopPartnerPages} from '../src/lib/whop-partner-links.mjs';
import {calculatorPath} from '../src/lib/calculator-distribution.mjs';

export function checkWhopLinks(articles, pages = whopPartnerPages) {
  const used = new Map();
  const issues = [];
  const seen = new Set([calculatorPath]);
  if (!pages[calculatorPath]) issues.push('Missing Whop calculator assignment');
  for (const [path, code] of Object.entries(pages)) {
    if (!/^[A-Z0-9-]+$/i.test(code) || /^(?:YDMPYR|DENNISH)$/i.test(code)) {
      issues.push(path + ' needs a dedicated Whop Partners code');
    }
    const key = code.toUpperCase();
    if (used.has(key)) issues.push(path + ' reuses the Whop code on ' + used.get(key));
    used.set(key, path);
  }
  for (const [slug, raw] of articles) {
    const path = '/blog/' + slug;
    const {data, content} = matter(raw);
    const links = content.match(/https?:\/\/(?:www\.)?whop\.com\/(?:start\b|\?a=)[^\s)"<>]*/gi) ?? [];
    if (!pages[path] && !links.length && !data.topics?.includes('whop') &&
        !/\bwhop\b/i.test(slug + ' ' + data.title)) continue;
    seen.add(path);
    if (!pages[path]) {
      issues.push(path + ' needs its own saved link in Whop Partners. See docs/growth/affiliate-reporting.md');
      continue;
    }
    const url = 'https://whop.com/start/?code=' + pages[path];
    if (!content.includes('](' + url + ')') || links.some(link => link !== url)) {
      issues.push(path + ' must use its exact assigned Whop signup URL on every CTA');
    }
    if (!/Dennis Hegstad (?:is employed at|works at) Whop/i.test(content) || !/commission|compensation/i.test(content)) {
      issues.push(path + ' needs the Whop employment and referral disclosure');
    }
  }
  for (const path of Object.keys(pages)) {
    if (!seen.has(path)) issues.push(path + ' has an orphaned Whop Partners assignment');
  }
  if (issues.length) throw new Error(issues.join('\n'));
  return seen.size;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const directory = new URL('../src/content/blog/', import.meta.url);
  const articles = readdirSync(directory).filter(f => f.endsWith('.mdx'))
    .map(f => [f.slice(0,-4), readFileSync(new URL(f, directory), 'utf8')]);
  console.log('Checked', checkWhopLinks(articles), 'dedicated Whop partner destinations.');
}
