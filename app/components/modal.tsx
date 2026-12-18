"use client"

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { FaPlus } from 'react-icons/fa';

interface ModalProps {
    title: string
    onClose: () => void
    children: ReactNode
}

// Covers the whole screen except the navbar (#navbar in menu.tsx).
export default function Modal ({ title, onClose, children }: ModalProps) {
    const [top, setTop] = useState<number | null>(null);

    useEffect(() => {
        const navbar = document.getElementById('navbar');
        const previousOverflow = document.body.style.overflow;

        // Keep the navbar visible and lock the page scroll while the modal is open.
        window.scrollTo({ top: 0, behavior: 'instant' });
        document.body.style.overflow = 'hidden';

        const measure = () => setTop(navbar ? navbar.getBoundingClientRect().bottom : 0);
        const observer = new ResizeObserver(measure);
        if (navbar) observer.observe(navbar);
        else measure();
        window.addEventListener('resize', measure);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', measure);
            document.body.style.overflow = previousOverflow;
        }
    }, [])

    useEffect(() => {
        function closeOnEscape (e: KeyboardEvent) {
            if (e.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', closeOnEscape);
        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [onClose])

    return (
        <div
            role='dialog'
            aria-modal='true'
            aria-label={title}
            style={{ top: top ?? 0, visibility: top === null ? 'hidden' : 'visible' }}
            className='fixed inset-x-0 bottom-0 z-50 flex flex-col bg-blue-800 text-white overflow-y-auto'>
            <div className='sticky top-0 z-10 flex justify-between items-center bg-blue-800 border-b-1 px-5 py-3'>
                <h2 className='font-bold text-[1.5rem]'>{title}</h2>
                <button onClick={onClose} aria-label='Close' className='flex justify-center items-center bg-gray-900 text-white rounded-2xl p-2 cursor-pointer active:scale-95'><FaPlus className='rotate-45' size={18} /></button>
            </div>
            <div className='flex flex-col p-5 gap-5'>
                {children}
            </div>
        </div>
    )
}
