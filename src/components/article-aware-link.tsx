'use client';
import NextLink from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState,type ComponentProps} from 'react';
import {carryCalculator,currentPlacement} from '@/lib/calculator-distribution.mjs';
import {sourceArticle,articleJourneyHref} from '@/lib/article-attribution.mjs';

export default function ArticleAwareLink({href,...props}:ComponentProps<typeof NextLink>){
  const path=usePathname();
  const [carried,setCarried]=useState<{path:string;article:string|null;placement:string|null}|null>(null);
  useEffect(()=>{setCarried({path,placement:currentPlacement(),article:sourceArticle(path,window.location.search)});},[path]);
  const article=sourceArticle(path)||(carried?.path===path?carried.article:null);
  const destination=typeof href==='string'?carryCalculator(articleJourneyHref(href,article),carried?.path===path?carried.placement:null):href;
  return <NextLink {...props} href={destination}/>;
}
