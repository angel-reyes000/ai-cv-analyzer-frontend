"use client"

import Image from 'next/image';
import logo from '@/public/logo_analyzer.png';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import path from 'node:path/win32';

export default function Menu () {
    const pathName = usePathname();

    return (
        <>
            <div id='navbar' className='flex items-center justify-between bg-blue-900 px-5 py-2'>
                <div className='flex items-center gap-2'>
                    <Image src={logo} width={40} height={40} alt='logo' />
                    <p className='text-[1.1rem] font-bold'>AI CV Analyzer</p> 
                </div>
                <div className='flex gap-1 text-lg font-semibold'>
                    <Link href={'/analyzer'} className={'hover:bg-[rgba(255,255,255,0.5)] hover:text-black py-3 px-6' + (pathName === '/analyzer' ? ' bg-[rgba(255,255,255,0.5)] text-black ' : '')}>Analisys</Link>
                    <Link href={'/analyzer/job_vacancies'} className={'hover:bg-[rgba(255,255,255,0.5)] hover:text-black py-3 px-6'+ (pathName === '/analyzer/job_vacancies' ? ' bg-[rgba(255,255,255,0.5)] text-black ' : '')}>Job vacancies</Link>
                    <Link href={'/analyzer/saved_contacts'} className={'hover:bg-[rgba(255,255,255,0.5)] hover:text-black py-3 px-6'+ (pathName === '/analyzer/saved_contacts' ? ' bg-[rgba(255,255,255,0.5)] text-black ' : '')}>Saved contacts</Link>
                </div>
            </div>
        </>
    )
}