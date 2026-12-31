import { withBase } from '@rspress/core/runtime'
import { Site, StartLinks, SiteLink as Link, useText } from './Site'
import { Gallery } from './Gallery'
import { StoryPreview } from './Story'

export function Home() {
  const t = useText()
  const highlights = [
    [t('编写剧本', 'Write a script'), t('用对白、选项和变量写出第一段分支剧情。', 'Build a branching story with dialogue, choices and variables.'), '/docs/script/first-story.html', 'm15 5 4 4M4 16l12-13 5 5-13 12-5 1ZM12 21h9'],
    [t('定制舞台', 'Design the stage'), t('用立绘和转场打造专属的舞台效果。', 'Set the scene with character sprites and transitions.'), '/docs/openvn/screens.html', 'M2 8 12 3 22 8 12 13 2 8ZM2 12l10 5 10-5M2 16l10 5 10-5'],
    [t('多端发布', 'Publish your game'), t('导出网页、桌面应用或 Android 安装包。', 'Export to the web, desktop or Android.'), '/docs/builder/README.html', 'M13 17H3V4h16v4M6 21h6M9 17v4M16 10h6v11h-6z'],
  ]
  return (
    <Site page="front">
      <section className="site-hero">
        <div className="hero-art" aria-hidden="true">
          <div className="hero-scene" style={{ backgroundImage: 'url("' + withBase('/story/pier.webp') + '")' }} />
          <img className="hero-character" src={withBase('/story/lin.webp')} alt="" fetchPriority="high" />
        </div>
        <div className="site-wrap hero-content">
          <div className="hero-copy">
            <div className="ovn-kicker">Open Visual Novel</div>
            <h1>OpenVN</h1>
            <h2>{t('开源视觉小说引擎', 'Open-source visual novel engine')}</h2>
            <p>
              {t('用文字编排对白和分支，', 'Write stories in plain text. ')}
              <br className="hero-break" />
              {t('在浏览器里预览故事。', 'Preview in your browser.')}
              <span>{t('从第一行剧本，到读者的每一次选择。', ' Play through every choice, starting with the first line.')}</span>
            </p>
            <StartLinks><StoryPreview /></StartLinks>
          </div>
          <Gallery />
        </div>
      </section>
      <section className="site-wrap site-highlights" aria-label={t('创作流程', 'Creating a visual novel')}>
        {highlights.map(([title, text, href, path]) => (
          <Link key={title} href={href}>
            <span className="feature-icon"><svg aria-hidden="true" viewBox="0 0 24 24"><path d={path} /></svg></span>
            <div>
              <h2>{title} <span aria-hidden="true">↗</span></h2>
              <p>{text}</p>
            </div>
          </Link>
        ))}
      </section>
      <section className="site-wrap site-invite">
        <div>
          <h2>{t('从一句对白开始', 'Start with a line of dialogue')}</h2>
          <p>{t('跟着教程写一个关于末班车的短篇。让读者决定，是买票上车，还是留下等人。', 'Write a short story about the last train. Let readers decide whether to buy a ticket or wait for someone.')}</p>
          <Link href="/docs/script/first-story.html">{t('阅读第一课', 'Read the first lesson')} →</Link>
        </div>
        <pre><code><b>{t('站长', 'Stationmaster')}</b>:{t('这是今天最后一班车。', 'Last train of the day.')};{'\n'}
          <b>choose</b>:{t('买票上车', 'Buy a ticket')}:buy|{t('留下等人', 'Wait here')}:stay;{'\n'}
          <b>label</b>:buy;{'\n'}
          :{t('车门在身后合上。', 'The doors close behind me.')};{'\n'}
          <b>end</b>;{'\n'}
          <b>label</b>:stay;{'\n'}
          :{t('有人在远处喊我的名字。', 'Someone calls my name in the distance.')};{'\n'}
          <b>end</b>;
        </code></pre>
      </section>
    </Site>
  )
}
