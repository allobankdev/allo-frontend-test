export function formatNumber(value: number | null): string {
    return value == null ? 'N/A' : value.toLocaleString('en-US')
};

export function formatDate(
    value: string | null | undefined
): string {
    if (!value) return 'N/A'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return 'N/A'

    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    })
};

const countryNames: Record<string, string> = {
    USA: 'United States',
    GBR: 'United Kingdom',
    IDN: 'Indonesia',
    RUS: 'Russia',
    CHN: 'China',
    JPN: 'Japan',
    IND: 'India',
    FRA: 'France',
    DEU: 'Germany',
    NZL: 'New Zealand',
    KOR: 'South Korea',
    CAN: 'Canada',
    AUS: 'Australia',
}

export function formatCountry(code?: string | null): string {
    if (!code?.trim()) return 'N/A'

    const normalized = code.trim().toUpperCase()

    return countryNames[normalized] ?? normalized
}