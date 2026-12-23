import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const repo = 'merrygrief/dsh-plugin-launchboard'
const base = `https://codeload.github.com/${repo}/tar.gz/`
const profile = process.env.DSH_PROFILE || 'web'
const home = process.env.DSH_HOME || join(homedir(), '.dsh')

try {
  const manifest = JSON.parse(readFileSync(join(home, 'profiles', profile, 'package.json'), 'utf8'))
  const source = manifest.dependencies?.['dsh-plugin-palette-board'] ?? ''
  const current = source.startsWith(base) ? source.slice(base.length) : ''
  const latest = execFileSync('git', ['ls-remote', '--exit-code', `https://github.com/${repo}.git`, 'refs/heads/main'], {
    encoding: 'utf8', timeout: 30000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).split(/\s/)[0]
  const sha = /^[0-9a-f]{40}$/
  if (!sha.test(latest)) throw new Error('GitHub 未返回有效的 main 提交')
  console.log(`DSH ${profile}：${sha.test(current) ? current : '未使用本仓库的固定提交'}\nGitHub main：${latest}`)
  if (current === latest) {
    console.log('已是最新提交')
  } else {
    if (sha.test(current)) console.log(`提交有变化：https://github.com/${repo}/compare/${current}...${latest}`)
    console.log(`在 DSH 插件管理中安装以下地址：\n${base}${latest}`)
  }
} catch (error) {
  console.error(`检查更新失败：${error.message}`)
  process.exitCode = 1
}
