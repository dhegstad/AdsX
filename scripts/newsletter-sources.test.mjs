import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {articleNewsletterSources,newsletterSourcePath,newsletterArticleHref,validatedNewsletterPath} from '../src/lib/newsletter/sources.mjs';
test('every selected CTA points to an existing guide and preserves its article ID',()=>{
 for(const slug of Object.keys(articleNewsletterSources)){
  assert.ok(fs.existsSync(`src/content/blog/${slug}.mdx`));
  const link=new URL(newsletterArticleHref(slug),'https://www.adsx.com');
  assert.equal(newsletterSourcePath(link.searchParams.get('source')),`/blog/${slug}`);
 }
});
test('unknown, array and prototype sources cannot spoof an article path',()=>{
 for(const source of ['constructor','__proto__','https://evil.test','../x',[],undefined,'unknown'])assert.equal(newsletterSourcePath(source),'/newsletter');
 assert.equal(newsletterSourcePath('prompt-library'),'/resources/shopify-merchant-prompt-library');
 assert.equal(newsletterArticleHref('unknown'),null);
});

test('every published article has attribution automatically, including articles without custom CTA copy',()=>{
 for(const file of fs.readdirSync('src/content/blog').filter(f=>f.endsWith('.mdx'))){
  const slug=file.slice(0,-4);
  assert.equal(newsletterSourcePath(slug),`/blog/${slug}`);
  assert.equal(validatedNewsletterPath(`/blog/${slug}`),`/blog/${slug}`);
  assert.ok(newsletterArticleHref(slug));
 }
 for(const value of ['/blog/unknown','/blog/../admin','https://evil.test',null])assert.equal(validatedNewsletterPath(value),'/newsletter');
});
