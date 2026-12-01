
import { Rocket, SearchX, Info } from 'lucide-react'

const EmptyState = ({
    message = 'No rockets available',
    description = 'Your rocket collection is currently empty.',
    type = 'empty'
}) => {
    const isSearch = type === 'search'
    const Icon = isSearch ? SearchX : Rocket

    return (
        <div className='relative overflow-hidden flex flex-col items-center justify-center min-h-72 bg-slate-900/40 border border-dashed border-slate-700 rounded-2xl px-6 py-12 text-center'>

            <div
                aria-hidden='true'
                className='absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none'
            />

            <div className='relative w-20 h-20 flex items-center justify-center rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6'>
                <Icon
                    size={36}
                    className='text-indigo-400'
                    aria-hidden='true'
                />
            </div>

            <h3 className='text-xl font-bold tracking-tight text-slate-100'>
                {message}
            </h3>

            <p className='max-w-md text-sm text-slate-400 leading-relaxed mt-3'>
                {description}
            </p>

            <div className='inline-flex items-center gap-2 bg-slate-800/70 border border-slate-700 rounded-full px-4 py-2 mt-6 text-xs text-slate-400'>
                <Info size={14} />

                {isSearch
                    ? 'Try another search keyword'
                    : 'Your journey starts here'
                }
            </div>

        </div>
    )
}

export default EmptyState
