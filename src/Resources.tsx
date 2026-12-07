import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { authorNames, bookTitle, publication, sources, type Language } from './publication'

const copy = {
  vi: {
    section: 'Tài nguyên',
    heading: 'Thông tin thư mục',
    linkList: 'Nguồn tra cứu',
    copy: 'Sao chép trích dẫn',
    copied: 'Đã sao chép trích dẫn.',
    manual: 'Bạn có thể sao chép trích dẫn từ ô bên dưới.',
    citation: 'Trích dẫn',
  },
  en: {
    section: 'Resources',
    heading: 'Bibliographic information',
    linkList: 'Bibliographic sources',
    copy: 'Copy citation',
    copied: 'Citation copied.',
    manual: 'You can copy the citation from the field below.',
    citation: 'Citation',
  },
}

export default function Resources({ language }: { language: Language }) {
  const [clipboard, setClipboard] = useState<{ language: Language; status: 'copied' | 'manual' }>()
  const copyStatus = clipboard?.language === language ? clipboard.status : 'idle'
  const labels = copy[language]
  const byline = authorNames.join(', ')
  const imprint = `${publication.publisher[language]}, ${publication.city[language]}, ${publication.year}.`
  const citation = `${byline}. (${publication.year}). ${bookTitle[language]} ${imprint} ISBN ${publication.isbn}.`

  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(citation)
      setClipboard({ language, status: 'copied' })
    } catch {
      setClipboard({ language, status: 'manual' })
    }
  }

  return (
    <section id="resources" className="resources" aria-labelledby="resources-title" tabIndex={-1}>
      <p className="section-label">{labels.section}</p>
      <h2 id="resources-title" className="section-title">{labels.heading}</h2>
      <div className="resources__grid">
        <div>
          <p className="resources__title"><cite>{bookTitle[language]}</cite></p>
          <p className="resources__authors">{byline}</p>
          <p className="resources__imprint">{imprint}<br />ISBN {publication.isbn}</p>
          <button type="button" className="button button--outline resources__copy" onClick={copyCitation}>
            {copyStatus === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
            {labels.copy}
          </button>
          <p className="resources__status" role="status">
            {copyStatus === 'copied' && labels.copied}
            {copyStatus === 'manual' && labels.manual}
          </p>
          {copyStatus === 'manual' && (
            <textarea
              className="resources__citation"
              aria-label={labels.citation}
              value={citation}
              readOnly
              rows={5}
              onFocus={(event) => event.currentTarget.select()}
            />
          )}
        </div>
        <div className="resources__sources">
          <h3>{labels.linkList}</h3>
          <ul>
            {sources.map((source) => (
              <li key={source.href}>
                <a href={source.href} target="_blank" rel="noreferrer">
                  <span>
                    {source.name[language]}
                    {source.detail && <small>{source.detail[language]}</small>}
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
