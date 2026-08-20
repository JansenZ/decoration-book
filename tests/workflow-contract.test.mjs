import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()
const readProjectFile = file => readFile(resolve(root, file), 'utf8')

describe('GitHub Actions contract', () => {
  it('validates the site with Node 20 before publishing', async () => {
    const ci = await readProjectFile('.github/workflows/ci.yml')

    expect(ci).toContain('actions/checkout@v4')
    expect(ci).toContain('actions/setup-node@v4')
    expect(ci).toMatch(/node-version:\s*20/)
    expect(ci).toContain('npm ci')
    expect(ci).toContain('npm test')
    expect(ci).toContain('npm run check:content')
    expect(ci).toContain('npm run build')
  })

  it('deploys Pages only from pushes to main with the official actions', async () => {
    const deploy = await readProjectFile('.github/workflows/deploy.yml')

    expect(deploy).toMatch(/push:\s*\n\s+branches:\s*\[main\]/)
    expect(deploy).not.toMatch(/pull_request:/)
    expect(deploy).toContain('actions/checkout@v4')
    expect(deploy).toContain('actions/setup-node@v4')
    expect(deploy).toMatch(/node-version:\s*20/)
    expect(deploy).toContain('actions/configure-pages@v5')
    expect(deploy).toContain('actions/upload-pages-artifact@v3')
    expect(deploy).toContain('actions/deploy-pages@v4')
    expect(deploy).toMatch(/pages:\s*write/)
    expect(deploy).toMatch(/id-token:\s*write/)
    expect(deploy).toMatch(/group:\s*pages/)
  })
})

describe('README contract', () => {
  it('explains the current V2 site, its commands, and its limits', async () => {
    const readme = await readProjectFile('README.md')

    expect(readme).toContain('npm run dev')
    expect(readme).toContain('npm test')
    expect(readme).toContain('npm run build')
    expect(readme).toMatch(/12\s*章/)
    expect(readme).toMatch(/内容状态/)
    expect(readme).toMatch(/适用范围|免责声明/)
  })
})
