export type Language = 'vi' | 'en'
type Translation = Record<Language, string>

interface AuthorProfile {
  authorOrder: number
  name: string
  portrait: string | null
  vi: { role: string; bio: string }
  en: { role: string; bio: string }
}

const profiles = import.meta.glob<AuthorProfile>('../content/authors/*.json', {
  eager: true,
  import: 'default',
})

export const authors = Object.entries(profiles)
  .map(([filePath, profile]) => ({ ...profile, filePath }))
  .sort((first, second) => first.authorOrder - second.authorOrder)

export const authorNames = authors.map(({ name }) => name)

export const bookTitle = {
  vi: 'Các bài toán xác suất nâng cao về đường đi ngẫu nhiên dành cho học sinh chuyên Toán THCS (song ngữ Việt–Anh), phiên bản thứ 2.',
  en: 'Advanced Probability Problems on Random Paths for Gifted Secondary School Mathematics Students (Bilingual Vietnamese–English), Second Edition.',
} satisfies Translation

export const publication = {
  isbn: '978-632-6263-01-5',
  year: 2026,
  pages: 425,
  publisher: {
    vi: 'NXB Thuận Hóa',
    en: 'Thuận Hóa Publishing House',
  },
  city: {
    vi: 'Huế',
    en: 'Huế',
  },
}

export const sources: {
  name: Translation
  href: string
  bookLabel?: Translation
  detail?: Translation
}[] = [
  {
    name: {
      vi: 'Biểu ghi Thư viện Quốc gia Việt Nam',
      en: 'National Library of Vietnam catalogue record',
    },
    bookLabel: {
      vi: 'Tra cứu tại Thư viện Quốc gia',
      en: 'Find at the National Library',
    },
    href: 'https://opac.nlv.gov.vn/chi-tiet-tai-lieu/cac-bai-toan-xac-suat-nang-cao-ve-duong-202611302120813201147',
  },
  {
    name: {
      vi: 'Trang sách của Nhà xuất bản Thuận Hóa',
      en: 'Thuận Hóa Publishing House book listing',
    },
    bookLabel: {
      vi: 'Xem tại Nhà xuất bản Thuận Hóa',
      en: 'View at Thuận Hóa Publishing House',
    },
    href: 'https://nxbthuanhoa.hue.gov.vn/book/sach-khac/cac-bai-toan-xac-suat-nang-cao-ve-duong-di-ngau-nhien-danh-cho-hoc-sinh-chuyen-toan-thcs-song-ngu-viet-anh-phien-ban-thu-2.html',
  },
  {
    name: {
      vi: 'Thư mục Quốc gia tháng 9/2026',
      en: 'National Bibliography, September 2026',
    },
    detail: {
      vi: 'Mục 1818 · Trang 144 · PDF',
      en: 'Entry 1818 · Page 144 · PDF',
    },
    href: 'https://nlv.gov.vn/dmdocuments/tmqg-09-2026.pdf#page=144',
  },
]
