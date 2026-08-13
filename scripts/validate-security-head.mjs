import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = resolve(process.cwd())
const indexHtmlPath = resolve(root, 'index.html')

const html = await readFile(indexHtmlPath, 'utf8')

const disallowedMetaRules = [
  /<meta[^>]+http-equiv=["']x-content-type-options["']/i,
  /<meta[^>]+http-equiv=["']x-frame-options["']/i,
  /<meta[^>]+http-equiv=["']permissions-policy["']/i,
  /<meta[^>]+http-equiv=["']content-security-policy["']/i,
]

const hasInvalidSecurityMeta = disallowedMetaRules.some((rule) => rule.test(html))

if (hasInvalidSecurityMeta) {
  throw new Error(
    [
      'index.html contains security policies that must be delivered as HTTP headers, not meta tags.',
      'Keep X-Content-Type-Options, X-Frame-Options, Permissions-Policy, and Content-Security-Policy in vercel.json or your server config.',
    ].join(' '),
  )
}
