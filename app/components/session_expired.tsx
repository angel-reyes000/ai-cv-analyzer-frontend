"use client"

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import { LuClock } from 'react-icons/lu';
import Modal from './modal';

// Shows a modal that sends the user to the login when the token expires (or there is no valid token).
export default function SessionExpired () {
    const router = useRouter();
    const [expired, setExpired] = useState<boolean>(false);

    useEffect(() => {
        let expiresAt = 0

        try {
            const token = localStorage.getItem('token')
            if (token) expiresAt = jwtDecode(token).exp ?? 0
        } catch (error) {
            //console.log("Error in SessionExpired: ", error)
        }

        // Compared with the clock on every tick, so it stays right if the computer sleeps.
        function checkSession () {
            if (Date.now() / 1000 < expiresAt) return
            setExpired(true)
            clearInterval(interval)
        }

        const interval = setInterval(checkSession, 1000)
        checkSession()

        // Next keeps this layout (and its state) when going to the login, so the modal must not
        // still be there after logging in again.
        return () => {
            clearInterval(interval)
            setExpired(false)
        }
    }, [])

    function goToLogin () {
        router.push('/')
    }

    if (!expired) return null

    return (
        <Modal
            title='Session expired'
            description='Your session has ended. You need to log in again to continue.'
            icon={<LuClock size={20} />}
            variant='dialog'
            onClose={goToLogin}>
            <button
                type='button'
                data-autofocus
                onClick={goToLogin}
                className='inline-flex h-11 cursor-pointer items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]'>
                Go to login
            </button>
        </Modal>
    )
}
