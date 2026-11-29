import {Suspense} from 'react';
import {NewsletterAction} from '@/components/newsletter-action';
export const metadata={title:'Confirm your subscription',robots:{index:false,follow:false},referrer:'no-referrer' as const};
export default function Page(){return <main className="min-h-screen bg-[#0c0c0c] text-white p-6 md:p-16"><div className="max-w-xl mx-auto"><h1 className="text-3xl mb-6">Confirm your subscription</h1><Suspense fallback={<p>Loading…</p>}><NewsletterAction action="confirm"/></Suspense></div></main>}
