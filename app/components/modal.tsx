"use client"

import { useEffectEvent, useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { LuX } from 'react-icons/lu';
import AuroraBackground from './aurora_background';

interface ModalProps {
    title: string
    description?: string
    icon?: ReactNode
    // screen: create/edit modal that covers the whole screen except the navbar (#navbar in menu.tsx).
    // dialog: small centered confirmation over a backdrop.
    variant?: 'screen' | 'dialog'
    onClose: () => void
    children: ReactNode
}

export default function Modal ({ title, description, icon, variant = 'screen', onClose, children }: ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descriptionId = useId();

    // Plays the exit transition before the parent removes the modal.
    async function close () {
        const dialog = dialogRef.current
        if (!dialog || dialog.hasAttribute('data-closing')) return
        dialog.setAttribute('data-closing', '')
        const animations = dialog.getAnimations({ subtree: true })
        await Promise.race([
            Promise.allSettled(animations.map(animation => animation.finished)),
            new Promise(resolve => setTimeout(resolve, 400)),
        ])
        onClose()
    }

    const closeOnEscape = useEffectEvent((e: KeyboardEvent) => {
        // A confirmation dialog open on top handles its own Esc.
        if (e.key === 'Escape' && !document.querySelector('dialog:modal')) close()
    })

    // Layout effect: its cleanup runs before React removes the <dialog>, so the focus can go back
    // to the button that opened it.
    useLayoutEffect(() => {
        const dialog = dialogRef.current
        if (!dialog) return

        if (variant === 'dialog') {
            // Native modal: the browser makes the page inert, keeps the focus inside, closes it with Esc
            // and returns the focus to the button that opened it.
            if (!dialog.open) dialog.showModal()
            dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
            return () => {
                if (dialog.open) dialog.close()
            }
        }

        // Non-modal panel below the navbar: the navbar stays visible and usable, the page behind is inert.
        const navbar = document.getElementById('navbar')
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
        const background = [...(dialog.parentElement?.children ?? []), document.querySelector('footer')]
            .filter((el): el is Element => !!el && el !== dialog && el.tagName !== 'DIALOG')

        // Locks the page scroll as before; the stable gutter keeps the navbar from shifting when the scrollbar hides.
        const root = document.documentElement
        const previousOverflow = root.style.overflow
        const previousGutter = root.style.scrollbarGutter
        root.style.scrollbarGutter = 'stable'
        root.style.overflow = 'hidden'

        const measure = () => { dialog.style.top = `${navbar ? navbar.getBoundingClientRect().bottom : 0}px` }
        measure()
        const observer = new ResizeObserver(measure)
        if (navbar) observer.observe(navbar)
        window.addEventListener('resize', measure)
        window.addEventListener('keydown', closeOnEscape)
        background.forEach(el => el.setAttribute('inert', ''))

        if (!dialog.open) dialog.show()
        dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', measure)
            window.removeEventListener('keydown', closeOnEscape)
            background.forEach(el => el.removeAttribute('inert'))
            root.style.overflow = previousOverflow
            root.style.scrollbarGutter = previousGutter
            // Not closed here: when the page is only hidden (navigating with the navbar) it keeps its state.
            if (previousFocus?.isConnected) previousFocus.focus()
        }
    }, [variant])

    const closeButton = (
        <button
            type='button'
            onClick={close}
            aria-label='Close'
            className='grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95'>
            <LuX aria-hidden size={20} />
        </button>
    )

    const heading = (
        <div className='flex min-w-0 items-center gap-3'>
            {icon ? <span aria-hidden className='grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary'>{icon}</span> : null}
            <div className='min-w-0'>
                <h1 id={titleId} className='font-heading text-lg font-semibold leading-snug [overflow-wrap:anywhere] sm:text-xl'>{title}</h1>
                {description ? <p id={descriptionId} className='mt-0.5 text-sm text-muted-foreground'>{description}</p> : null}
            </div>
        </div>
    )

    // Ignore the close fired by the cleanup above when React re-opens it (Strict Mode).
    const handleClose = () => {
        if (!dialogRef.current?.open) onClose()
    }

    if (variant === 'dialog') {
        return (
            <dialog
                ref={dialogRef}
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
                onCancel={(e) => {
                    e.preventDefault()
                    close()
                }}
                onClose={handleClose}
                className='m-auto w-full max-w-[min(calc(100%_-_2rem),28rem)] max-h-[calc(100dvh_-_2rem)] flex-col overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl shadow-slate-900/25 open:flex
                    opacity-100 translate-y-0 transition-[opacity,translate] duration-250 ease-out starting:opacity-0 motion-safe:starting:translate-y-6
                    data-closing:opacity-0 data-closing:duration-150 data-closing:ease-in motion-safe:data-closing:translate-y-4
                    backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-slate-950/55 backdrop:backdrop-blur-[3px] backdrop:transition-all backdrop:duration-250
                    starting:backdrop:bg-transparent starting:backdrop:backdrop-blur-none data-closing:backdrop:bg-transparent data-closing:backdrop:backdrop-blur-none'>
                <header className='flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6'>
                    {heading}
                    {closeButton}
                </header>
                <div className='flex flex-col gap-5 p-5 sm:p-6'>
                    {children}
                </div>
            </dialog>
        )
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            onClose={handleClose}
            className='fixed inset-x-0 bottom-0 z-30 m-0 h-auto max-h-none w-full max-w-none flex-col overflow-hidden border-0 bg-aurora-base p-0 text-foreground open:flex
                opacity-100 translate-y-0 transition-[opacity,translate] duration-250 ease-out starting:opacity-0 motion-safe:starting:translate-y-4
                data-closing:opacity-0 data-closing:duration-150 data-closing:ease-in motion-safe:data-closing:translate-y-2'>
            <AuroraBackground className='absolute inset-0 -z-10' />
            <header className='shrink-0 border-b border-border bg-card/95 backdrop-blur-sm'>
                <div className='mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8'>
                    {heading}
                    {closeButton}
                </div>
            </header>
            <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
                <div className='mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8'>
                    {children}
                </div>
            </div>
        </dialog>
    )
}
