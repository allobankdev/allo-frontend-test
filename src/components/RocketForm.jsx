const RocketForm = ({ formData, handleChange, handleAddRockets }) => {
    const inputStyle = 'w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-indigo-500 transition-colors'
    const labelInput = 'block text-sm font-medium mb-2'
    return (
        <form
            onSubmit={handleAddRockets}
            className='p-6 sm:p-8 space-y-5'
        >
            <div className='pr-12'>
                <h2 className='text-2xl font-bold tracking-tight'>
                    Add New Rocket
                </h2>

                <p className='text-sm text-slate-400 mt-1'>
                    Register a custom launch vehicle to your collection.
                </p>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                    <label htmlFor='full_name' className={labelInput}>
                        Rocket Name
                    </label>
                    <input
                        id='full_name'
                        className={inputStyle}
                        type='text'
                        name='full_name'
                        placeholder='Rocket Name'
                        value={formData.full_name}
                        onChange={handleChange}
                    />
                </div>
                <div>
                    <label htmlFor='country_code' className={labelInput}>
                        Country
                    </label>
                    <input
                        id='country_code'
                        className={inputStyle}
                        type='text'
                        name='country_code'
                        placeholder='Country'
                        value={formData.country_code}
                        onChange={handleChange}
                    />
                </div>
                <div className='md:col-span-2'>
                    <label htmlFor='description' className={labelInput}>
                        Description
                    </label>

                    <textarea
                        id='description'
                        className={inputStyle}
                        name='description'
                        placeholder='Description'
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                    />
                </div>
                <div className='md:col-span-2'>
                    <label htmlFor='image_url' className={labelInput}>
                        Image URL
                    </label>
                    <input
                        id='image_url'
                        className={inputStyle}
                        type='url'
                        name='image_url'
                        placeholder='Rocket Image'
                        value={formData.image_url}
                        onChange={handleChange}
                    />
                </div>
                <div>
                    <label htmlFor='launch_cost' className={labelInput}>
                        Launch Cost (USD)
                    </label>
                    <input
                        id='launch_cost'
                        className={inputStyle}
                        type='number'
                        name='launch_cost'
                        placeholder='Launch Cost'
                        value={formData.launch_cost}
                        onChange={handleChange}
                    />
                </div>
                <div>
                    <label htmlFor='maiden_flight' className={labelInput}>
                        First Flight
                    </label>
                    <input
                        id='maiden_flight'
                        className={inputStyle}
                        type='date'
                        name='maiden_flight'
                        placeholder='First Flight'
                        value={formData.maiden_flight}
                        onChange={handleChange}
                    />
                </div>
            </div>
            <button className='w-full bg-indigo-600 hover:bg-indigo-500 rounded-lg py-3 font-semibold transition-colors' type='submit'>Add Rocket</button>
        </form>
    )
}

export default RocketForm