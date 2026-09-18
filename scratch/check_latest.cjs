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
  path: '/repos/ImtheKaiwen/promt-sidecar/releases/latest',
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
      const r = JSON.parse(data)
      console.log('LATEST RELEASE:', r.tag_name, r.name)
      if (r.assets) {
        r.assets.forEach((a) => console.log('Asset:', a.name, (a.size / 1024 / 1024).toFixed(2) + ' MB'))
      }
    } catch (err) {
      console.error(err)
    }
  })
})
