"use client"

import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { LuTriangleAlert } from 'react-icons/lu';
import Modal from './modal';

interface ConfirmOptions {
    title?: string
    confirmLabel?: string
}

interface ConfirmRequest extends ConfirmOptions {
    message: string
    resolve: (accepted: boolean) => void
}

// Styled replacement of window.confirm(): render `confirmDialog` and use
// `if (!(await confirmAction(message))) return` inside an async function.
export function useConfirm (): [ReactNode, (message: string, options?: ConfirmOptions) => Promise<boolean>] {
    const [request, setRequest] = useState<ConfirmRequest>();

    const confirmAction = useCallback((message: string, options?: ConfirmOptions) => new Promise<boolean>(resolve => {
        setRequest({ message, ...options, resolve })
    }), [])

    function answer (accepted: boolean) {
        request?.resolve(accepted)
        setRequest(undefined)
    }

    const confirmDialog = request ? (
        <Modal
            title={request.title ?? 'Are you sure?'}
            description={request.message}
            icon={<LuTriangleAlert size={20} className='text-destructive' />}
            variant='dialog'
            onClose={() => answer(false)}>
            <div className='flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
                <button
                    type='button'
                    data-autofocus
                    onClick={() => answer(false)}
                    className='inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]'>
                    Cancel
                </button>
                <button
                    type='button'
                    onClick={() => answer(true)}
                    className='inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-destructive px-4 text-sm font-semibold text-white transition-colors hover:bg-destructive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive active:scale-[0.98]'>
                    {request.confirmLabel ?? 'Delete'}
                </button>
            </div>
        </Modal>
    ) : null

    return [confirmDialog, confirmAction]
}
