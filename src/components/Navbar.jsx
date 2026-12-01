
import { Rocket } from 'lucide-react'
import { Link } from 'react-router-dom'

const Navbar = ({ label = 'SpaceX' }) => {
    return (
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">

                <Link to="/" className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20">
                        <Rocket size={24} />
                    </div>

                    <div>
                        <h1 className="text-lg font-bold tracking-tight">
                            Rocket Explorer
                        </h1>

                        <p className="hidden sm:block text-xs text-slate-500">
                            Space exploration database
                        </p>
                    </div>
                </Link>

                <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />

                    <span className="text-xs text-slate-400">
                        {label}
                    </span>
                </div>

            </div>
        </header>
    )
}

export default Navbar
