'use client';
import {usePathname} from 'next/navigation';
import {SpeedInsights} from '@vercel/speed-insights/next';
export function PrivateAwareSpeedInsights(){const path=usePathname();if(path?.startsWith('/newsletter/') || path?.endsWith('/embed'))return null;return <SpeedInsights/>;}
