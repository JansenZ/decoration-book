import { auditContent } from './content-audit-lib.mjs'

const issues = await auditContent({ rootDir: process.cwd() })

for (const issue of issues) {
  console.log(`${issue.file} [${issue.rule}] ${issue.message}`)
}

if (issues.length > 0) {
  process.exitCode = 1
}
