'use client';
import NextLink from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useState,type ComponentProps} from 'react';
import {sourceArticle,articleJourneyHref} from '@/lib/article-attribution.mjs';

export default function ArticleAwareLink({href,...props}:ComponentProps<typeof NextLink>){
  const path=usePathname();
  const [carried,setCarried]=useState<{path:string;article:string|null}|null>(null);
  useEffect(()=>{setCarried({path,article:sourceArticle(path,window.location.search)});},[path]);
  const article=sourceArticle(path)||(carried?.path===path?carried.article:null);
  const destination=typeof href==='string'?articleJourneyHref(href,article):href;
  return <NextLink {...props} href={destination}/>;
}
