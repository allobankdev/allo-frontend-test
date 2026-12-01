
const DetailInfo = ({ icon: Icon, label, value }) => {
    return (
        <div className='flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4 hover:border-indigo-500/30 transition-colors'>

            <div className='shrink-0 flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-500/10 text-indigo-400'>
                <Icon size={22} aria-hidden='true' />
            </div>

            <div className='min-w-0'>
                <p className='text-xs font-medium text-slate-400'>
                    {label}
                </p>

                <p className='mt-1 font-semibold text-slate-100 break-all'>
                    {value}
                </p>
            </div>

        </div>
    )
}

export default DetailInfo
