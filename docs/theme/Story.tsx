import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang, withBase } from '@rspress/core/runtime'
import { createChoices, createTextbox } from '../../packages/ui/src/index.js'
import { useText } from './Site'

const stories = {
  zh: {
    speaker: '林汐',
    prompt: '怎么回信？',
    question: '先回个信，别让那家伙趴在窗台上等成了海鸥。',
    answers: [
      { id: 'flash', text: '朝灯塔闪三下手电', reply: '三短，意思是「饭凉了」。你还记得怎么催菜啊。' },
      { id: 'fold', text: '把信折回纸船的样子', reply: '你还记得这个？从前咱们拿它运糖，乔杉在下游收货。' },
    ],
  },
  en: {
    speaker: 'Lin Xi',
    prompt: 'How will you reply?',
    question: 'Write back before he turns into a seagull waiting on that windowsill.',
    answers: [
      { id: 'flash', text: 'Flash the light three times', reply: 'Three short flashes. “Dinner’s getting cold.” You remember our signal!' },
      { id: 'fold', text: 'Fold the letter back into a boat', reply: 'Remember how we used to ship candy in these? Qiao Shan collected it downstream.' },
    ],
  },
}

export function useStoryScript() {
  const { speaker, prompt, question, answers } = stories[useLang() === 'en' ? 'en' : 'zh']
  return [
    'changeBg:pier.webp -next;',
    'changeFigure:lin.webp -id=lin -next;',
    speaker + ':' + question + ';',
    'choose:' + answers.map(a => a.text + ':' + a.id).join('|') + ' -label=' + prompt + ';',
    ...answers.flatMap(a => [
      'label:' + a.id + ';',
      speaker + ':' + a.reply + ';',
      'jumpLabel:finish;',
    ]),
    'label:finish;',
    'end;',
  ].join('\n')
}

export function StoryPreview() {
  const t = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const [playing, setPlaying] = useState(false)
  return (
    <>
      <button aria-haspopup="dialog" onClick={() => {
        setPlaying(true)
        dialog.current?.showModal()
      }}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8Z" /></svg>
        {t('试玩片段', 'Play demo')}
      </button>
      <dialog className="site-dialog story-preview" ref={dialog} aria-label={t('灯塔来信试玩片段', 'Letters from the Lighthouse demo')} onClose={() => setPlaying(false)}>
        {playing && <Story onExit={() => dialog.current?.close()} />}
      </dialog>
    </>
  )
}

export function Story({ onExit }: { onExit?: () => void }) {
  const t = useText()
  const language = useLang()
  const { speaker, prompt, question, answers } = stories[language === 'en' ? 'en' : 'zh']
  const [step, setStep] = useState('intro')
  const dialogue = useRef<HTMLDivElement>(null)
  const choices = useRef<HTMLDivElement>(null)
  const textbox = useRef<ReturnType<typeof createTextbox> | null>(null)
  const answer = answers.find(a => a.id === step)
  const choosing = step === 'choose'
  const finishLine = useRef<(() => void) | null>(null)
  const advance = useCallback(() => {
    if (finishLine.current) {
      finishLine.current()
      return
    }
    setStep(current => current === 'intro' ? 'choose' : 'intro')
  }, [])

  // The standalone UI factories work without installing the game runtime in docs.
  useEffect(() => {
    const box = createTextbox(dialogue.current!, { advance })
    textbox.current = box
    return () => {
      box.destroy()
      textbox.current = null
    }
  }, [advance])

  useEffect(() => {
    const text = answer?.reply ?? question
    const delay = choosing || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 32
    const line = { speaker, language, segments: [text], blocked: choosing, textDelay: delay }
    textbox.current?.update({ ...line, performing: delay > 0 })
    if (answer) dialogue.current?.querySelector('button')?.focus({ preventScroll: true })
    if (!delay) return

    function finish() {
      clearTimeout(timer)
      finishLine.current = null
      textbox.current?.update({ ...line, performing: false })
    }
    const timer = setTimeout(finish, Array.from(text).length * delay)
    finishLine.current = finish
    return () => {
      clearTimeout(timer)
      finishLine.current = null
    }
  }, [answer, choosing, language, question, speaker])

  useEffect(() => {
    if (!choosing) return
    const list = createChoices(choices.current!, {
      choose: (_request: string, id: string) => setStep(id),
    })
    list.update({
      language,
      requestId: 'reply',
      label: prompt,
      options: answers.map(({ id, text }) => ({ id, text, disabled: false })),
    })
    return list.destroy
  }, [choosing, language, prompt, answers])

  return (
    <div className="story" role="group" aria-label={t('灯塔来信，互动剧情', 'Letters from the Lighthouse interactive story')} data-choosing={choosing}>
      <img className="story-bg" src={withBase('/story/pier.webp')} alt={t('黄昏的渡船码头与海湾对岸的灯塔', 'The ferry pier at dusk and the lighthouse across the bay')} />
      <img className="story-figure" src={withBase('/story/lin.webp')} alt="" />
      <div className="story-tools" data-openvn="">
        <button type="button" aria-label={t('重新试玩', 'Restart demo')} title={t('重新试玩', 'Restart demo')} onClick={() => setStep('intro')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6" /></svg>
        </button>
        {onExit && (
          <button type="button" aria-label={t('退出试玩', 'Exit demo')} onClick={onExit}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        )}
      </div>
      <div className="story-options" ref={choices} hidden={!choosing} />
      <div className="story-line" ref={dialogue} aria-live="polite" />
      <nav className="ovn-controls" data-openvn="" aria-label={t('对白导航', 'Dialogue controls')}>
        <div className="ovn-steps">
          <button className="ovn-prev" aria-label={t('上一句', 'Previous line')} disabled={step === 'intro'}
            onClick={() => setStep(choosing ? 'intro' : 'choose')} />
          <button className="ovn-next" aria-label={answer ? t('重读', 'Read again') : t('下一句', 'Next line')} disabled={choosing} onClick={advance} />
        </div>
      </nav>
    </div>
  )
}
