/**
 * constants/countries.ts
 *
 * Countries that build orbital rockets, keyed by the ISO 3166-1 alpha-3 code
 * Launch Library uses (e.g. "USA"). Flags are SVGs from the `flag-icons`
 * package, bundled with the app so they look the same on every OS (Windows
 * does not draw flag emoji).
 */

import au from 'flag-icons/flags/4x3/au.svg'
import br from 'flag-icons/flags/4x3/br.svg'
import ca from 'flag-icons/flags/4x3/ca.svg'
import cn from 'flag-icons/flags/4x3/cn.svg'
import de from 'flag-icons/flags/4x3/de.svg'
import es from 'flag-icons/flags/4x3/es.svg'
import fr from 'flag-icons/flags/4x3/fr.svg'
import gb from 'flag-icons/flags/4x3/gb.svg'
import id from 'flag-icons/flags/4x3/id.svg'
import il from 'flag-icons/flags/4x3/il.svg'
import inFlag from 'flag-icons/flags/4x3/in.svg'
import ir from 'flag-icons/flags/4x3/ir.svg'
import it from 'flag-icons/flags/4x3/it.svg'
import jp from 'flag-icons/flags/4x3/jp.svg'
import kp from 'flag-icons/flags/4x3/kp.svg'
import kr from 'flag-icons/flags/4x3/kr.svg'
import kz from 'flag-icons/flags/4x3/kz.svg'
import nz from 'flag-icons/flags/4x3/nz.svg'
import ru from 'flag-icons/flags/4x3/ru.svg'
import ua from 'flag-icons/flags/4x3/ua.svg'
import us from 'flag-icons/flags/4x3/us.svg'

export interface Country {
  /** ISO 3166-1 alpha-3, as used by the API. */
  code: string
  /** ISO 3166-1 alpha-2, for Intl.DisplayNames. */
  alpha2: string
  name: string
  flagUrl: string
}

export const COUNTRIES: Country[] = [
  { code: 'AUS', alpha2: 'AU', name: 'Australia', flagUrl: au },
  { code: 'BRA', alpha2: 'BR', name: 'Brazil', flagUrl: br },
  { code: 'CAN', alpha2: 'CA', name: 'Canada', flagUrl: ca },
  { code: 'CHN', alpha2: 'CN', name: 'China', flagUrl: cn },
  { code: 'FRA', alpha2: 'FR', name: 'France', flagUrl: fr },
  { code: 'DEU', alpha2: 'DE', name: 'Germany', flagUrl: de },
  { code: 'IND', alpha2: 'IN', name: 'India', flagUrl: inFlag },
  { code: 'IDN', alpha2: 'ID', name: 'Indonesia', flagUrl: id },
  { code: 'IRN', alpha2: 'IR', name: 'Iran', flagUrl: ir },
  { code: 'ISR', alpha2: 'IL', name: 'Israel', flagUrl: il },
  { code: 'ITA', alpha2: 'IT', name: 'Italy', flagUrl: it },
  { code: 'JPN', alpha2: 'JP', name: 'Japan', flagUrl: jp },
  { code: 'KAZ', alpha2: 'KZ', name: 'Kazakhstan', flagUrl: kz },
  { code: 'NZL', alpha2: 'NZ', name: 'New Zealand', flagUrl: nz },
  { code: 'PRK', alpha2: 'KP', name: 'North Korea', flagUrl: kp },
  { code: 'RUS', alpha2: 'RU', name: 'Russia', flagUrl: ru },
  { code: 'KOR', alpha2: 'KR', name: 'South Korea', flagUrl: kr },
  { code: 'ESP', alpha2: 'ES', name: 'Spain', flagUrl: es },
  { code: 'UKR', alpha2: 'UA', name: 'Ukraine', flagUrl: ua },
  { code: 'GBR', alpha2: 'GB', name: 'United Kingdom', flagUrl: gb },
  { code: 'USA', alpha2: 'US', name: 'United States', flagUrl: us },
]

const BY_CODE = new Map(COUNTRIES.map(country => [country.code, country]))

export function findCountry (code: string | null): Country | undefined {
  return code ? BY_CODE.get(code.toUpperCase()) : undefined
}
