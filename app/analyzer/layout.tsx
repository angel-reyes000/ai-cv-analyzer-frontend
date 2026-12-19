import Menu from '../components/menu';
import Footer from "../components/footer";
import AuroraBackground from '../components/aurora_background';
import SessionExpired from '../components/session_expired';

export default function Layout ({ children }: LayoutProps<'/analyzer'>) {
    return (
        <div className='relative isolate flex min-h-dvh flex-col text-foreground'>
            <AuroraBackground className='fixed inset-0 -z-10' />
            <a href='#main' className='sr-only rounded-xl bg-primary px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50'>
                Skip to content
            </a>
            <Menu />
            <SessionExpired />
            <main id='main' className='mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8'>
                {children}
            </main>
            <Footer />
        </div>
    )
}
