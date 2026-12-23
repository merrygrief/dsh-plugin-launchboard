import assert from 'node:assert/strict'
import test from 'node:test'
import { apply, inject, type HostContext, type HostWebServer } from '../src/index.ts'

test('目录 API 不依赖 webRuntime，缺少信任名单时只允许回环 Host', async () => {
  assert.deepEqual(inject, ['webServer'])
  const routes = new Map<string, Parameters<HostWebServer['register']>[0]['handler']>()
  let runtime: HostContext['webRuntime']
  const webServer: HostWebServer = {
    register({ path, handler }) {
      routes.set(path, handler)
      return () => routes.delete(path)
    },
  }
  apply({ webServer, logger: { info() {} }, get: () => runtime, effect: (fn: () => void) => fn() } as unknown as HostContext)
  const handler = routes.get('/palette-board/api/entries')!
  async function status(host: string) {
    let code = 0
    // OPTIONS 通过 Host 检查后应返回 405，不读写真实目录。
    await handler({ method: 'OPTIONS', headers: { host }, async *[Symbol.asyncIterator]() {} }, {
      writeHead(value) { code = value }, end() {},
    })
    return code
  }
  for (const host of ['localhost', '127.0.0.1:3080', '[::1]:3080']) assert.equal(await status(host), 405)
  for (const host of ['', 'localhost,example.org', 'example.org']) assert.equal(await status(host), 403)
  runtime = { trustedHosts: ['example.org'] }
  assert.equal(await status('example.org:3080'), 405)
})
