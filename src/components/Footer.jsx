
import { Rocket } from 'lucide-react'
import { Link } from 'react-router-dom'

const Footer = () => {
    return (
        <footer className='border-t border-slate-800 pt-6 pb-2 flex flex-col sm:flex-row items-center justify-between gap-3'>

            <Link
                to='/'
                className='flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-400 transition-colors'
            >
                <Rocket size={16} />
                Rocket Explorer
            </Link>

            <p className='text-xs text-slate-500'>
                Powered by{' '}
                <a
                    href='https://thespacedevs.com/'
                    target='_blank'
                    rel='noopener noreferrer'
                    className='hover:text-indigo-400 transition-colors'
                >
                    The Space Devs API
                </a>
            </p>

        </footer>
    )
}

export default Footer
