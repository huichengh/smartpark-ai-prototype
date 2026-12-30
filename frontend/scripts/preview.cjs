// 由 tools/build_preview.py 调用。只在离线包中替换认证和网络请求，沿用应用真实路由与菜单。
const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const { version } = require('../package.json')
const logo = 'data:image/png;base64,' + fs.readFileSync('public/brand/mark.png', 'base64')
const plugin = {
  name: 'parkos-offline',
  setup(build) {
    build.onResolve({ filter: /^parkos:fixtures$/ }, () => ({ path: path.resolve(process.argv[2]) }))
    build.onLoad({ filter: /[\\/]src[\\/]api[\\/]client\.ts$/ },
      () => ({ loader: 'js', contents: fs.readFileSync('scripts/offline-api.js', 'utf8') }))
    build.onLoad({ filter: /[\\/]context[\\/]AuthContext\.tsx$/ },
      () => ({ loader: 'jsx', contents: fs.readFileSync('scripts/offline-auth.jsx', 'utf8') }))
    build.onLoad({ filter: /[\\/](Login|AppLayout)\.tsx$/ }, args => {
      let contents = fs.readFileSync(args.path, 'utf8').replaceAll('/brand/mark.png', logo)
      if (args.path.endsWith('Login.tsx')) {
        contents = contents.replaceAll('Park@2026', '本地只读预览')
          .replaceAll('autoComplete=', 'readOnly autoComplete=')
          .replace('选择演示角色自动填充，或输入已有账号', '仅预览登录界面，点击登录进入集团演示视图')
      }
      return { loader: 'tsx', contents, resolveDir: path.dirname(args.path) }
    })
  },
}

async function main() {
  const css = fs.readdirSync('dist/assets').filter(f => f.endsWith('.css'))
    .map(f => fs.readFileSync('dist/assets/' + f, 'utf8')).join('\n')
  if (!css) throw Error('请先构建前端')
  const out = await esbuild.build({
    entryPoints: ['scripts/gallery.jsx'], write: false, plugins: [plugin],
    minify: true, jsx: 'automatic', platform: 'browser', format: 'iife', bundle: true,
    tsconfig: 'tsconfig.json', alias: { '@': path.resolve('src') },
    define: { 'process.env.NODE_ENV': '"production"' },
  })
  const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  if (/Park@2026|Bearer eyJ/.test(js)) throw Error('离线包中出现登录凭据')
  const html = fs.readFileSync('scripts/preview.html', 'utf8')
    .replace('<!--VERSION-->', version).replace('/*CSS*/', () => css).replace('/*APP*/', () => js)
  const target = '../.workbuddy/ParkOS-v' + version + '.html'
  fs.mkdirSync('../.workbuddy', { recursive: true })
  fs.writeFileSync(target, html)
  fs.copyFileSync(target, '../.workbuddy/ParkOS-preview.html')
  console.log(target, fs.statSync(target).size, 'bytes')
}
main().catch(e => { console.error(e); process.exitCode = 1 })
