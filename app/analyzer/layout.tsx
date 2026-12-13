import Menu from '../components/menu';
import Footer from "../components/footer";

export default function Layout ({ children }: LayoutProps<'/analyzer'>) {
    return (
        <div className='flex flex-col bg-blue-800 text-white min-h-dvh h-auto gap-5'>
            <Menu />
            {children}
            <hr />
            <Footer />
        </div>
    )
}