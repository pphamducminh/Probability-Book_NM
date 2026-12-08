import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Menu, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import ReadingAtmosphere from './ReadingAtmosphere'
import BookAndAuthors from './BookAndAuthors'
import BookViewer from './BookViewer'
import Resources from './Resources'
import { authorNames, publication, type Language } from './publication'

const AnimationLibrary = lazy(() => import('./Illustrations'))

const text = {
  vi: {
    skip: 'Đến nội dung chính',
    navigation: 'Điều hướng chính',
    language: 'Ngôn ngữ',
    openMenu: 'Mở menu',
    closeMenu: 'Đóng menu',
    home: 'Trang chủ Random Paths',
    nav: ['Cuốn sách', 'Tác giả', 'Tra cứu ảnh động', 'Tài nguyên'],
    edition: 'Phiên bản thứ hai',
    title: ['Các bài toán', 'xác suất nâng cao', 'về đường đi ngẫu nhiên'],
    pageTitle: 'Các bài toán xác suất nâng cao về đường đi ngẫu nhiên',
    audience: 'Dành cho học sinh chuyên Toán THCS',
    bilingual: 'Song ngữ Việt–Anh',
    about: 'Giới thiệu cuốn sách',
    statLabels: ['Trang', 'Tác giả', 'Ngôn ngữ', 'Dạng bài'],
    backHome: 'Về trang cuốn sách',
    libraryLoading: 'Đang tải thư viện ảnh động…',
    footer: 'Website do Phạm Đức Minh xây dựng và duy trì.',
    backTop: 'Về đầu trang',
  },
  en: {
    skip: 'Skip to main content',
    navigation: 'Main navigation',
    language: 'Language',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    home: 'Random Paths home',
    nav: ['The Book', 'Authors', 'Animation Library', 'Resources'],
    edition: 'Second edition',
    title: ['Advanced Probability', 'Problems on', 'Random Paths'],
    pageTitle: 'Advanced Probability Problems on Random Paths',
    audience: 'For gifted secondary school mathematics students',
    bilingual: 'Bilingual Vietnamese–English',
    about: 'About the book',
    statLabels: ['Pages', 'Authors', 'Languages', 'Problem types'],
    backHome: 'Back to the book',
    libraryLoading: 'Loading the animation library…',
    footer: 'Website developed and maintained by Phạm Đức Minh.',
    backTop: 'Back to top',
  },
}

const links = ['#book', '#authors', '#animations', '#resources']
const stats = [publication.pages, authorNames.length, 2, 7]
const getHash = () => window.location.hash
function subscribeHash(notify: () => void) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

export default function App() {
  const [language, setLanguage] = useState<Language>('vi')
  const [menuOpen, setMenuOpen] = useState(false)
  const [bookExpanded, setBookExpanded] = useState(false)
  const hash = useSyncExternalStore(subscribeHash, getHash)
  const baseHash = hash.split('?')[0]
  const isLibrary = baseHash === '#animations'
  const labels = text[language]
  const menuToggle = useRef<HTMLButtonElement>(null)
  const pendingScroll = useRef<{ anchor?: HTMLElement; top: number } | null>(null)
  const previousHash = useRef<string | null>(null)

  useLayoutEffect(() => {
    const lastHash = previousHash.current
    const lastBaseHash = lastHash?.split('?')[0] ?? null
    previousHash.current = hash

    if (!isLibrary && window.location.search) {
      const params = new URLSearchParams(window.location.search)
      if (params.has('problem') || params.has('case') || params.has('category')) {
        window.history.replaceState(null, '', `${window.location.pathname}${hash}`)
      }
    }

    if (isLibrary && bookExpanded) {
      setBookExpanded(false)
    }

    if (isLibrary || baseHash === '#top' || (!baseHash && lastBaseHash === '#animations')) {
      if (lastBaseHash !== '#animations' || !isLibrary) window.scrollTo(0, 0)
    } else if (links.includes(baseHash)) {
      const section = document.getElementById(baseHash.slice(1))
      section?.scrollIntoView()
      if (lastHash !== null) section?.focus({ preventScroll: true })
      return
    }

    if (lastBaseHash !== null && (lastBaseHash === '#animations') !== isLibrary) {
      document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [baseHash, hash, isLibrary])

  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.title = `${isLibrary ? labels.nav[2] : labels.pageTitle} · Random Paths`
  }, [language, isLibrary, labels])

  useLayoutEffect(() => {
    const scroll = pendingScroll.current
    if (!scroll) return
    pendingScroll.current = null

    if (scroll.anchor) {
      const shift = scroll.anchor.getBoundingClientRect().top - scroll.top
      window.scrollBy(0, shift)
    } else {
      window.scrollTo(0, scroll.top)
    }
  }, [language])

  useEffect(() => {
    if (!menuOpen) return

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuToggle.current?.focus()
    }

    window.addEventListener('keydown', dismissOnEscape)
    return () => window.removeEventListener('keydown', dismissOnEscape)
  }, [menuOpen])

  function switchLanguage(next: Language) {
    if (next === language) return
    const section = Array.from(document.querySelectorAll<HTMLElement>('main > section'))
      .find((candidate) => candidate.getBoundingClientRect().bottom > 100)
    const readingLine = Math.max(100, window.innerHeight * .48)
    const visibleAnchors = Array.from(section?.querySelectorAll<HTMLElement>('[data-reading-anchor]') ?? [])
      .filter((anchor) => getComputedStyle(anchor).position !== 'sticky')
      .map((anchor) => ({ anchor, rect: anchor.getBoundingClientRect() }))
      .filter(({ rect }) => rect.bottom > 100 && rect.top < window.innerHeight)
    const readingAnchor = visibleAnchors.filter(({ rect }) => rect.top <= readingLine).at(-1) ?? visibleAnchors[0]
    const anchor = readingAnchor?.anchor ?? section
    pendingScroll.current = { anchor, top: anchor?.getBoundingClientRect().top ?? window.scrollY }
    setLanguage(next)
  }

  return (
    <>
      <ReadingAtmosphere library={isLibrary} />
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault()
        document.getElementById('main-content')?.focus()
      }}>{labels.skip}</a>
      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="#top" aria-label={labels.home} onClick={() => setMenuOpen(false)}>
            Random Paths
          </a>
          <nav id="primary-nav" className="site-nav" data-open={menuOpen} aria-label={labels.navigation}>
            {links.map((link, index) => (
              <a key={link} href={link} aria-current={baseHash === link ? 'location' : undefined} onClick={() => setMenuOpen(false)}>
                {labels.nav[index]}
              </a>
            ))}
          </nav>
          <div className="languages" role="group" aria-label={labels.language}>
            <button type="button" lang="vi" aria-label="Tiếng Việt" aria-pressed={language === 'vi'} onClick={() => switchLanguage('vi')}>VI</button>
            <span aria-hidden="true">/</span>
            <button type="button" lang="en" aria-label="English" aria-pressed={language === 'en'} onClick={() => switchLanguage('en')}>EN</button>
          </div>
          <button
            ref={menuToggle}
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label={menuOpen ? labels.closeMenu : labels.openMenu}
            onClick={(event) => {
              setMenuOpen(!menuOpen)
              if (!menuOpen && event.detail === 0) {
                requestAnimationFrame(() => document.querySelector<HTMLElement>('#primary-nav a')?.focus())
              }
            }}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </header>
      {menuOpen ? (
        <div
          className="menu-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      {isLibrary ? (
        <main id="main-content" className="container library-page" tabIndex={-1}>
          <a className="back-link" href="#top"><ArrowLeft size={15} aria-hidden="true" />{labels.backHome}</a>
          <Suspense fallback={<p className="library-loading" role="status">{labels.libraryLoading}</p>}>
            <AnimationLibrary language={language} />
          </Suspense>
        </main>
      ) : (
        <main id="main-content" className="container" tabIndex={-1}>
          <section id="top" className="hero" aria-labelledby="hero-title">
            <div className="hero__copy">
              <p className="hero__edition section-label">{labels.edition} <span>·</span> {publication.year}</p>
              <h1 id="hero-title" lang={language}>
                {labels.title.map((line, index) => (
                  <span key={line}>{index > 0 && ' '}{line}</span>
                ))}
              </h1>
              <p className="hero__description">{labels.audience}<span className="hero__dot"> · </span><span className="hero__bilingual">{labels.bilingual}</span></p>
              <div className="hero__actions">
                <a className="button button--primary" href="#book">{labels.about}<ArrowDown size={16} aria-hidden="true" /></a>
                <a className="button button--outline" href="#animations">{labels.nav[2]}<ArrowRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <div className="hero__visual">
              <BookViewer
                language={language}
                expanded={bookExpanded}
                onExpandedChange={setBookExpanded}
              />
            </div>
          </section>
          <dl className="statistics">
            {stats.map((number, index) => (
              <div className="statistic" key={labels.statLabels[index]}>
                <dt>{labels.statLabels[index]}</dt>
                <dd>{number}</dd>
              </div>
            ))}
          </dl>
          <BookAndAuthors language={language} onExpandBook={() => setBookExpanded(true)} />
          <Resources language={language} />
        </main>
      )}

      <footer className="site-footer container">
        <div>
          <a className="wordmark" href="#top" aria-label={labels.home}>Random Paths</a>
          <p>{labels.footer}</p>
        </div>
        <a className="back-link" href={isLibrary ? hash : '#top'} onClick={() => window.scrollTo(0, 0)}>
          {labels.backTop}<ArrowUp size={15} aria-hidden="true" />
        </a>
      </footer>
    </>
  )
}
