import { Search } from 'lucide-react'

const SearchBar = ({ search, setSearch }) => {
    return (
        <div className='relative w-full'>
            <Search className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none' />

            <input
                className='bg-slate-900 border border-slate-800 rounded-lg pl-12 pr-4 py-3 w-full outline-none focus:border-indigo-500 transition-colors'
                aria-hidden="true"
                type="text"
                placeholder="Search rockets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
        </div>
    )
}

export default SearchBar