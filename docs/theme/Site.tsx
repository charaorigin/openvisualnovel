import { Link as RspressLink } from '@rspress/core/theme'
import { Head, useLang, usePage, withBase, withSiteOrigin } from '@rspress/core/runtime'
import type { ReactNode } from 'react'

export function useText() {
  const language = useLang()
  return (zh: string, en: string) => language === 'en' ? en : zh
}

// Rspress Link applies the deployment base. Only page links need a locale prefix.
export function SiteLink({ href, children }: { href: string; children: ReactNode }) {
  const prefix = useLang() === 'en' ? '/en' : ''
  return <RspressLink href={prefix + href}>{children}</RspressLink>
}

// Rspress uses the site name alone for custom pages.
export function PageHead() {
  const { page } = usePage()
  const title = page.title.startsWith('OpenVN') ? page.title : page.title + ' - OpenVN'
  return (
    <Head>
      <title>{title}</title>
      <meta property="og:title" content={title} />
      <meta property="og:image" content={withSiteOrigin(withBase('/lighthouse/pier.webp'))} />
    </Head>
  )
}

export function Site({ children, page }: { children: ReactNode; page: string }) {
  const t = useText()
  return (
    <div className={'ovn-site ovn-' + page}>
      <PageHead />
      <main className={page === 'front' ? undefined : 'site-wrap'}>{children}</main>
      <footer className="site-wrap site-footer">
        <SiteLink href="/">Open Visual Novel</SiteLink>
        <nav aria-label={t('页脚', 'Footer')}>
          <SiteLink href="/docs/">{t('文档中心', 'Documentation')}</SiteLink>
          <SiteLink href="/docs/guide/development.html">{t('参与开发', 'Development')}</SiteLink>
          <SiteLink href="/docs/builder/README.html">{t('构建发布', 'Publishing')}</SiteLink>
          <a href="https://www.mozilla.org/MPL/2.0/">MPL-2.0</a>
        </nav>
      </footer>
    </div>
  )
}

export function StartLinks({ children }: { children?: ReactNode }) {
  const t = useText()
  return (
    <div className="site-links">
      <SiteLink href="/docs/guide/quick-start.html">{t('快速开始', 'Get started')} <span aria-hidden="true">→</span></SiteLink>
      {children ?? <SiteLink href="/docs/">{t('浏览文档', 'Browse docs')}</SiteLink>}
    </div>
  )
}
