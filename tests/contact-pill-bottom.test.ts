import assert from 'node:assert/strict'
import test from 'node:test'
import { contactPillBottom } from '../src/lib/contactPillBottom'

const iPhone = (browser: string) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${browser} Mobile/15E148 Safari/604.1`

test('sits lower above the floating bar in iPhone Safari', () => {
  for (const version of ['26.0', '27.2']) assert.match(contactPillBottom(iPhone(`Version/${version}`)), /^clamp\(4px/)
})

test('keeps 10px everywhere else', () => {
  for (const userAgent of [
    '',
    iPhone('Version/18.6'),
    iPhone('CriOS/140.0.0.0'),
    iPhone('FxiOS/140.0'),
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15',
  ]) assert.equal(contactPillBottom(userAgent), '10px')
})
