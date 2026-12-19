"use client"

import Image from 'next/image';
import logo from '@/public/logo_analyzer.png';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LuBookmark, LuBriefcaseBusiness, LuScanSearch } from 'react-icons/lu';

const links = [
    { href: '/analyzer', label: 'Analysis', icon: LuScanSearch },
    { href: '/analyzer/job_vacancies', label: 'Job vacancies', icon: LuBriefcaseBusiness },
    { href: '/analyzer/saved_contacts', label: 'Saved contacts', icon: LuBookmark },
] as const

export default function Menu () {
    const pathName = usePathname();

    return (
        <header id='navbar' className='sticky top-0 z-40 border-b border-border/70 bg-white/80 backdrop-blur-md'>
            <div className='mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6 lg:px-8'>
                <Link href='/analyzer' className='flex items-center gap-2.5 rounded-xl py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
                    <Image src={logo} width={38} height={38} alt='' loading='eager' />
                    <span className='font-heading text-[1.05rem] font-semibold tracking-tight text-primary'>AI CV <span className='text-brand'>Analyzer</span></span>
                </Link>
                <nav aria-label='Primary' className='w-full sm:w-auto'>
                    <ul className='grid grid-cols-3 gap-1 rounded-2xl bg-muted/70 p-1 sm:flex sm:items-center'>
                        {links.map(({ href, label, icon: Icon }) => {
                            const active = pathName === href
                            return (
                                <li key={href}>
                                    <Link
                                        href={href}
                                        aria-current={active ? 'page' : undefined}
                                        className={'flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-center text-xs font-semibold transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:gap-2 sm:px-4 sm:text-sm '
                                            + (active ? 'bg-primary text-white shadow-md shadow-primary/25' : 'text-muted-foreground hover:bg-white hover:text-foreground')}>
                                        <Icon aria-hidden size={18} />
                                        {label}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </nav>
            </div>
        </header>
    )
}
