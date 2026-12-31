import { useState } from 'react'
import { Story, useStoryScript } from './Story'
import { Site, SiteLink as Link, useText } from './Site'

export function Example() {
  const t = useText()
  const script = useStoryScript()
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(script)
      setStatus(t('已复制', 'Copied'))
    } catch {
      setStatus(t('请手动选择下方脚本复制', 'Select and copy the script below'))
    }
    setTimeout(() => setStatus(''), 3000)
  }
  return (
    <Site page="example">
      <header className="site-title">
        <span>{t('互动示例', 'Interactive demo')}</span>
        <h1>{t('灯塔来信', 'Letters from the Lighthouse')}</h1>
        <p>{t('十年前寄出的信，今天回到了你手里。点击对白，选择回信方式。按左箭头可以重选。', 'A letter you sent ten years ago has found its way back to you. Click the dialogue to choose a reply. Use the left arrow to try again.')}</p>
      </header>
      <section className="site-demo">
        <Story />
        <div className="site-source">
          <div><strong>lighthouse.txt</strong><button onClick={copy} aria-live="polite">{status || t('复制脚本', 'Copy script')}</button></div>
          <pre><code>{script}</code></pre>
        </div>
      </section>
      <section className="site-note">
        <h2>{t('在自己的项目里运行', 'Run the scene in your project')}</h2>
        <p>
          {t('这里节选了渡船码头的回信片段。按', 'This demo covers the reply at the ferry pier. Follow the ')}
          <Link href="/docs/guide/quick-start.html">{t('快速启动', 'quick start')}</Link>
          {t('打开默认工程，点击“开始游戏”即可体验完整的《灯塔来信》，探索四个结局。', ' to open the starter project. Select Start Game to explore all four endings of the original Chinese story.')}
        </p>
        <p>
          {t('想单独运行这段脚本，可以在 CLI 创建的作品中将它保存到 ', 'To run just this scene in a CLI project, save the script as ')}
          <code>public/game/scene/lighthouse.txt</code>
          {t('，在同目录的 ', '. In the same folder, open ')}
          <code>start.txt</code>
          {t(' 首行加入 ', ' and add this command on the first line ')}
          <code>changeScene:lighthouse.txt;</code>
          {t('。删除这一行即可恢复完整剧情。', '. Remove the line to restore the full story.')}
        </p>
        <Link href="/docs/script/choose.html">{t('了解 choose 的参数', 'Explore choose parameters')} →</Link>
      </section>
    </Site>
  )
}
