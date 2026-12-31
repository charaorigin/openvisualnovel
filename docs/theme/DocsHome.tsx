import { withBase } from '@rspress/core/runtime'
import { PageHead, StartLinks, SiteLink as Link, useText } from './Site'

export function DocsHome() {
  const t = useText()
  const modules = [
    ['engine', 'Engine', t('剧情引擎', 'Story engine'), t('管理会话、分支与存档，监听游戏状态。', 'Manage sessions, branches and saves, and listen for game state changes.'), 'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5'],
    ['parser', 'Parser', t('剧本解析', 'Scripts'), t('解析语句、定位源文件行号，提取素材引用。', 'Parse commands, locate source lines and extract asset references.'), 'M8 6 2 12l6 6m8-12 6 6-6 6m-3-15-2 18'],
    ['react', 'React', t('组件与舞台', 'Components and stage'), t('通过 Hooks 和屏幕组件连接 Pixi 舞台。', 'Connect the Pixi stage with hooks and screen components.'), 'M3 4h18v13H3zM8 21h8m-4-4v4M3 8h18'],
    ['ui', 'UI', t('原生界面', 'Native DOM'), t('用 DOM 组件搭建对白框、菜单与选择界面。', 'Build text boxes, menus and choices with DOM components.'), 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
    ['openvn', 'OpenVN', t('玩家模板', 'Player template'), t('设置作品信息、标题画面与自定义屏幕。', 'Configure your project, title screen and custom screens.'), 'M4 4h16v16H4zM4 9h16M9 9v11'],
    ['builder', 'Builder', t('构建发布', 'Publishing'), t('检查作品资源，导出网页、桌面端或 Android 应用。', 'Check assets and export to the web, desktop or Android.'), 'M12 16V3m-5 5 5-5 5 5M4 13v7h16v-7'],
  ]
  return (
    <main className="ovn-home">
      <PageHead />
      <section className="ovn-intro">
        <div>
          <p className="ovn-kicker">Open Visual Novel</p>
          <h1>OpenVN <span>{t('文档', 'Docs')}</span></h1>
          <p className="ovn-summary">
            {t('用 OpenVN CLI 创建作品，用文本编排对白、分支和演出。', 'Create a project with the OpenVN CLI. Write dialogue, choices and stage directions in plain text. ')}
            <br />
            {t('在浏览器中预览你的视觉小说，发布到多个平台。', 'Preview your story in a browser and publish across platforms.')}
          </p>
          <StartLinks>
            <Link href="/docs/script/first-story.html">{t('写第一篇剧本', 'Write your first story')}</Link>
          </StartLinks>
        </div>
        <img src={withBase('/lighthouse/book.webp')} width="1672" height="941" alt="" />
      </section>
      <nav className="ovn-paths" aria-label={t('常用指南', 'Popular guides')}>
        <Link href="/docs/script/README.html">{t('脚本指令速查', 'Script reference')} <span>↗</span></Link>
        <Link href="/docs/guide/development.html">{t('开发引导', 'Development')} <span>↗</span></Link>
        <Link href="/docs/openvn/screens.html">{t('定制玩家界面', 'Player customization')} <span>↗</span></Link>
        <Link href="/docs/guide/release.html">{t('测试与部署', 'Testing and deployment')} <span>↗</span></Link>
      </nav>
      <section aria-labelledby="modules">
        <div className="ovn-heading">
          <h2 id="modules">{t('模块参考', 'Module reference')}</h2>
          <Link href="/docs/README.html">{t('文档总览', 'All documentation')} →</Link>
        </div>
        <div className="ovn-modules">
          {modules.map(([path, name, label, summary, icon]) => (
            <Link key={path} href={'/docs/' + path + '/README.html'}>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icon} /></svg>
              <h3>{name} <span>{label}</span></h3>
              <p>{summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
