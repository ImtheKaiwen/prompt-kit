const fs = require('fs')
const https = require('https')

let token = ''
try {
  const env = fs.readFileSync('.env', 'utf-8')
  const m = env.match(/^GH_TOKEN=(.+)$/m)
  if (m) token = m[1].trim()
} catch {}

const options = {
  hostname: 'api.github.com',
  path: '/repos/ImtheKaiwen/promt-sidecar/releases',
  headers: {
    'User-Agent': 'node',
    Accept: 'application/vnd.github.v3+json',
  },
}

if (token) {
  options.headers['Authorization'] = 'Bearer ' + token
}

https.get(options, (res) => {
  let data = ''
  res.on('data', (c) => (data += c))
  res.on('end', () => {
    try {
      const list = JSON.parse(data)
      if (Array.isArray(list)) {
        console.log(`TOPLAM RELEASE SAYISI: ${list.length}`)
        list.forEach((r) => {
          console.log(
            `TAG: ${r.tag_name} | ADI: ${r.name} | DRAFT: ${r.draft} | PRERELEASE: ${r.prerelease} | ASSET SAYISI: ${r.assets ? r.assets.length : 0}`
          )
        })
      } else {
        console.log('API RESPONSE:', list)
      }
    } catch (err) {
      console.error(err)
    }
  })
})
