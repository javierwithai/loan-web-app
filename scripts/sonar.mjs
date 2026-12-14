// Runs the Sonar analysis and fails if anything at all is left open.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import process from 'node:process'

const host = process.env.SONAR_HOST_URL ?? 'http://localhost:9000'
const token = process.env.SONAR_TOKEN

if (!token) {
  console.error('SONAR_TOKEN is not set. See docs/sonar.md.')
  process.exit(1)
}

const projectKey = /^sonar\.projectKey=(.+)$/m.exec(readFileSync('sonar-project.properties', 'utf8'))[1]

const scan = spawnSync(
  process.execPath,
  [
    'node_modules/@sonar/scan/bin/sonar-scanner.js',
    `-Dsonar.host.url=${host}`,
    '-Dsonar.qualitygate.wait=true',
  ],
  { stdio: 'inherit' },
)

async function get(path) {
  const response = await fetch(new URL(path, host), {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) {
    throw new Error(`Sonar API ${path} returned ${response.status}`)
  }
  return response.json()
}

const issues = await get(`/api/issues/search?components=${projectKey}&issueStatuses=OPEN,CONFIRMED&ps=500`)
const hotspots = await get(`/api/hotspots/search?project=${projectKey}&status=TO_REVIEW&ps=500`)

for (const issue of issues.issues) {
  console.error(`${issue.severity} ${issue.rule} ${issue.component}:${issue.line ?? 0} ${issue.message}`)
}
for (const hotspot of hotspots.hotspots) {
  console.error(`HOTSPOT ${hotspot.ruleKey} ${hotspot.component}:${hotspot.line ?? 0} ${hotspot.message}`)
}
console.log(`Open issues: ${issues.paging.total}. Hotspots to review: ${hotspots.paging.total}.`)

const clean = scan.status === 0 && issues.paging.total === 0 && hotspots.paging.total === 0
process.exit(clean ? 0 : 1)
