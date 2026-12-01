// Fails when an icon bypasses AppIcon, which is what gives every icon its motion.
// Our own components may take an icon prop; they render it through AppIcon.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const BYPASS = /<v-icon\b|\s(?:prepend|append|prepend-inner|append-inner)-icon=|<v-[\w-]+\b[^>]*?\s:icon="[^"]*\bmdi[A-Z]/g
const OWNER = join('src', 'components', 'app', 'AppIcon.vue')

const problems = []
for (const name of readdirSync('src', { recursive: true })) {
  const file = join('src', name)
  if (!file.endsWith('.vue') || file === OWNER) continue
  const source = readFileSync(file, 'utf8')
  for (const match of source.matchAll(BYPASS)) {
    const line = source.slice(0, match.index).split('\n').length
    problems.push(`${file}:${line} ${match[0].trim().split('\n')[0]}`)
  }
}

if (problems.length > 0) {
  console.error(`check:icons: use <AppIcon> instead\n${problems.join('\n')}`)
  process.exit(1)
}
console.log('check:icons OK, every icon goes through AppIcon')
