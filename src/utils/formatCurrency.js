const formatCurrency = (value) => {
    if (value == null || value === '') {
        return 'N/A'
    }
    const amount = Number(value)
    if (!Number.isFinite(amount)) {
        return 'N/A'
    }

    return amount.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    })
}

export default formatCurrency