import { Link } from 'react-router-dom'
import formatCurrency from '../utils/formatCurrency'

const RocketCard = ({ rocket }) => {
    return (
        <div className='group bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:border-indigo-500/50 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300'>
            <img className='w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500' src={rocket.image_url || '/rocket-placeholder.png'} alt={rocket.full_name || 'Unknown Rocket'}
                onError={(e) => {
                    if (e.currentTarget.getAttribute('src') !== '/rocket-placeholder.png') {
                        e.currentTarget.src = '/rocket-placeholder.png'
                    }
                }} />
            <div className='p-5 flex flex-col flex-1 gap-3'>
                <div className='text-xl font-bold'>{rocket.full_name || 'Unknown Rocket'}</div>
                <div className='text-sm text-slate-400 line-clamp-3'>{rocket.description || 'No Description Available'}</div>
                <div className='text-indigo-400 font-semibold'>{formatCurrency(rocket.launch_cost)}</div>
                <div className='text-sm text-slate-400'>{rocket.maiden_flight || 'N/A'}</div>
                <Link className='mt-auto block text-center bg-indigo-600 rounded-lg py-3 hover:bg-indigo-500 transition-colors' to={`/rockets/${rocket.id}`}>View Detail</Link>
            </div>
        </div>
    )
}

export default RocketCard