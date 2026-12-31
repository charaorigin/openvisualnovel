import { useText } from './Site'
import { useRef, useState } from 'react'
import { withBase } from '@rspress/core/runtime'

export function Gallery() {
  const t = useText()
  const frames = [
    ['pier', t('渡船码头', 'Ferry pier'), t('林汐在黄昏的码头递来一封信，远处灯塔亮起。', 'Lin Xi hands you a letter on the pier at dusk as the lighthouse lights up.')],
    ['choice', t('剧情选择', 'A choice'), t('选择朝灯塔闪三下手电，或把信折回纸船。', 'Flash a light three times or fold the letter back into a paper boat.')],
    ['post', t('旧邮局', 'Old post office'), t('在旧邮局选择两处线索进行调查。', 'Choose two clues to investigate at the old post office.')],
    ['title', t('标题画面', 'Title screen'), t('灯塔、落日和海边的红色邮筒。', 'A lighthouse, the setting sun and a red postbox by the sea.')],
  ]
  const [index, setIndex] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const [file, title, alt] = frames[index]
  const src = withBase('/lighthouse/' + file + '.webp')
  function move(by: number) {
    setIndex(i => (i + by + frames.length) % frames.length)
  }
  return (
    <section className="site-showcase" aria-label={t('灯塔来信实机截图', 'Letters from the Lighthouse screenshots')}>
      <div className="gallery-label"><strong>{t('《灯塔来信》', 'Letters from the Lighthouse')}</strong><span>{t('实机画面', 'Screenshots')}</span></div>
      <div className="gallery-thumbs">
        {frames.map(([name, label], i) => (
          <button key={name} aria-label={t('放大截图 · ', 'Enlarge screenshot · ') + label} aria-haspopup="dialog" onClick={() => {
            setIndex(i)
            dialog.current?.showModal()
          }}>
            <img src={withBase('/lighthouse/' + name + '.webp')} alt="" width="1280" height="720" />
          </button>
        ))}
      </div>
      <dialog className="site-dialog" ref={dialog} aria-label={t('灯塔来信实机截图', 'Letters from the Lighthouse screenshots')} onKeyDown={event => {
        if (event.key === 'ArrowLeft') move(-1)
        if (event.key === 'ArrowRight') move(1)
      }}>
        <img key={file} src={src} alt={alt} width="1280" height="720" />
        <div className="gallery-bar">
          <span aria-live="polite">{t('《灯塔来信》', 'Letters from the Lighthouse')} · {title}</span>
          <button onClick={() => move(-1)} aria-label={t('上一张截图', 'Previous screenshot')}>←</button>
          <button onClick={() => move(1)} aria-label={t('下一张截图', 'Next screenshot')}>→</button>
          <button aria-label={t('关闭截图', 'Close gallery')} onClick={() => dialog.current?.close()}>×</button>
        </div>
      </dialog>
    </section>
  )
}
