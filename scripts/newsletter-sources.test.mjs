import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {articleNewsletterSources,newsletterSourcePath,newsletterArticleHref} from '../src/lib/newsletter/sources.mjs';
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
