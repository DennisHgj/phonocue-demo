'use strict'
const statusText = document.getElementById('status')
const bar = document.getElementById('progress')
const retry = document.getElementById('retry')
const visit = document.getElementById('visit')
const current = 'https://api.github.com/repos/DennisHgj/phonocue-demo/contents/endpoint.json?ref=main'
async function read(url, timeout, accept = 'application/json') {
  const response = await fetch(url, {
    cache: 'no-store', credentials: 'omit', redirect: 'error',
    signal: AbortSignal.timeout(timeout), headers: {Accept: accept},
  })
  if (!response.ok) throw Error()
  return response.json()
}
async function openDemo() {
  retry.hidden = visit.hidden = true
  bar.hidden = false
  statusText.textContent = '正在连接识别服务…'
  for (const path of ['./endpoint.json', current]) {
    try {
      const {origin} = await read(path, 6500, path === current ? 'application/vnd.github.raw+json' : 'application/json')
      if (!/^https:\/\/[a-z0-9]{12,40}\.gradio\.live$/.test(origin)) continue
      const host = await read(origin + '/api/entry', 10500)
      if (host.service !== 'PhonoCue' || host.status === 'error') continue
      visit.href = origin + '/'
      visit.hidden = false
      statusText.textContent = '已连接，正在打开 PhonoCue…'
      location.replace(visit.href)
      return
    } catch {
      statusText.textContent = '正在检查最新演示地址…'
    }
  }
  bar.hidden = true
  statusText.textContent = '暂时无法连接识别服务，请稍后重试。'
  retry.hidden = false
}
retry.onclick = openDemo
openDemo()
