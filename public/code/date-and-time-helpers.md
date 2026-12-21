import { formatDate, parseDate, localeFormat, formatTime, parseTime, addDays, daysBetween, formatRelativeTime } from '@martin.ivanov.brandcompete/bcq-ui'

formatDate('2026-12-18', 'dd.MM.yyyy')          // '18.12.2026'
formatDate('2026-12-18', localeFormat('en-US')) // '12/18/2026'
formatDate('2026-12-18')                        // the browser locale's format
formatDate('2026-12-18', 'd MMMM yyyy', 'de')   // '18 Dezember 2026'
parseDate('18 dec 2026', 'd MMM yyyy', 'en')    // '2026-12-18'
parseDate('18.12.26', 'dd.MM.yyyy')             // '2026-12-18'
parseDate('31.02.2026', 'dd.MM.yyyy')           // null, not a real date

formatTime('21:30', { locale: 'en-US' })        // '9:30 PM'
formatTime('21:30', { locale: 'de-DE' })        // '21:30'
parseTime('9.30 pm')                            // '21:30'

addDays('2026-12-31', 1)                        // '2027-01-01'
daysBetween('2026-12-18', '2027-01-01')         // 14

formatRelativeTime(Date.now() - 3 * 60000)        // '3 minutes ago'
formatRelativeTime('2026-12-19', { now: '2026-12-20' }) // 'yesterday'
formatRelativeTime(Date.now() + 864e5, { locale: 'de-DE' }) // 'morgen'
