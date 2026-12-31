import { withBase } from '@rspress/core/runtime'
import { Site, StartLinks, SiteLink as Link, useText } from './Site'

export function Features() {
  const t = useText()
  const features = [
    [t('创作', 'Writing'), t('让读者参与剧情', 'Let readers shape the story'), t('从普通文本开始，给角色写对白，用选项把读者带向不同场景。变量能记住先前的决定，让同一句问候在重逢时得到不同的回应。', 'Write dialogue in plain text and use choices to send readers to different scenes. Save their decisions in variables so the same greeting can get a different reply the next time two characters meet.'), t('体验分支剧情', 'Try a branching story'), '/examples/', 'story/pier.webp'],
    [t('演出', 'Stage'), t('设计作品的视觉语言', 'Give your story a visual style'), t('用背景、立绘与转场建立场景。选择现成的对话框和菜单，或用 React 组件和 Pixi 舞台定制整套玩家界面。', 'Set the scene with backgrounds, sprites and transitions. Pick built-in text boxes and menus or build a custom player with React components and a Pixi stage.'), t('了解屏幕定制', 'Customize screens'), '/docs/openvn/screens.html', 'story/paint.webp'],
    [t('开发', 'Development'), t('把剧情接入已有应用', 'Add a story to your app'), t('解析器、引擎和界面可以分别使用。创建会话，订阅剧情状态，由自己的界面决定如何显示对白、接受输入与管理存档。', 'Use the parser, engine and UI independently. Create a session and subscribe to story updates. Your app controls how it displays dialogue, handles input and manages saves.'), t('查看开发引导', 'Read the developer guide'), '/docs/guide/development.html', 'story/post.webp'],
    [t('发布', 'Publishing'), t('让作品抵达读者', 'Reach your readers'), t('在网页中分享故事，或用 Builder 构建 Electron 桌面应用和 Android 安装包。发布前检查剧本引用，确认每条路线的素材齐全。', 'Share your story on the web or use Builder to create an Electron desktop app or an Android package. Check script references before release to make sure every path has the assets it needs.'), t('查看构建方式', 'Explore build options'), '/docs/builder/README.html', 'story/boat.webp'],
  ]
  return (
    <Site page="features">
      <header className="site-title">
        <span>{t('引擎介绍', 'Features')}</span>
        <h1>{t('从剧本到可玩的视觉小说', 'From script to playable visual novel')}</h1>
        <p>{t('OpenVN 是一款面向创作者和开发者的开源网页视觉小说引擎，采用 MPL-2.0 许可。', 'OpenVN is an open-source visual novel engine for web creators and developers, licensed under MPL-2.0.')}</p>
      </header>
      {features.map(([stage, title, text, label, href, image]) => (
        <section className="site-feature" key={stage}>
          <img src={withBase('/' + image)} alt="" loading="lazy" />
          <div>
            <span>{stage}</span><h2>{title}</h2>
            <p>{text}</p>
            <Link href={href}>{label} →</Link>
          </div>
        </section>
      ))}
      <StartLinks />
    </Site>
  )
}
