// app/api/books/isbn/route.ts
// ISBNから書籍情報を取得するAPIルート
// 外部API連携とデータ取得のみ担当（UIは持たない）
// ISBNから書籍情報を取得するAPIルート
// openBD + Google Books を使い、取れる情報だけ返す
// app/api/books/isbn/route.ts

import { NextRequest, NextResponse } from 'next/server'

type OpenBDResponse = any
type GoogleBooksResponse = any

type BookPayload = {
  title: string | null
  author: string | null
  publisher: string | null
  published_date: string | null
  total_pages: number | null
  description: string | null
  image_url: string | null
  isbn: string
  source: {
    title: string | null
    author: string | null
    publisher: string | null
    published_date: string | null
    total_pages: string | null
    description: string | null
    image_url: string | null
  }
  debug: {
    openbd_error: string | null
    google_error: string | null
    openbd_found: boolean
    google_found: boolean
  }
}

function normalizeIsbn(value: string | null) {
  return (value ?? '').replace(/[-\s]/g, '').trim()
}

function pickFirstNonEmpty<T>(...values: T[]): T | null {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== '') {
      return value
    }
  }
  return null
}

function toNumberOrNull(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value

  if (typeof value === 'string' && value.trim() !== '') {
    const num = Number(value)
    return Number.isFinite(num) ? num : null
  }

  return null
}

async function fetchFromOpenBD(isbn: string) {
  try {
    const res = await fetch(`https://api.openbd.jp/v1/get?isbn=${isbn}`, {
      cache: 'no-store',
    })

    if (!res.ok) {
      return {
        ok: false,
        error: `openbd status=${res.status}`,
        data: null,
      }
    }

    const json: OpenBDResponse[] = await res.json()
    const item = json?.[0]

    if (!item) {
      return {
        ok: true,
        error: null,
        data: null,
      }
    }

    const summary = item.summary ?? {}
    const onix = item.onix ?? {}

    const title =
      summary.title ??
      onix?.DescriptiveDetail?.TitleDetail?.TitleElement?.TitleText?.content ??
      null

    const author =
      summary.author ??
      onix?.DescriptiveDetail?.Contributor?.[0]?.PersonName?.content ??
      null

    const publisher =
      summary.publisher ??
      onix?.PublishingDetail?.Imprint?.ImprintName?.content ??
      null

    const publishedDate =
      summary.pubdate ??
      onix?.PublishingDetail?.PublishingDate?.[0]?.Date?.content ??
      null

    const coverImage =
      summary.cover ??
      onix?.CollateralDetail?.SupportingResource?.[0]?.ResourceVersion?.[0]
        ?.ResourceLink?.[0] ??
      null

    return {
      ok: true,
      error: null,
      data: {
        title,
        author,
        publisher,
        published_date: publishedDate,
        total_pages: null,
        description: null,
        image_url: coverImage,
      },
    }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'openbd unknown error',
      data: null,
    }
  }
}

async function fetchFromGoogleBooks(isbn: string) {
  try {
    const url = new URL('https://www.googleapis.com/books/v1/volumes')
    url.searchParams.set('q', `isbn:${isbn}`)

    if (process.env.GOOGLE_BOOKS_API_KEY) {
      url.searchParams.set('key', process.env.GOOGLE_BOOKS_API_KEY)
    }

    const res = await fetch(url.toString(), {
      cache: 'no-store',
    })

    if (!res.ok) {
      const body = await res.text()
      return {
        ok: false,
        error: `google status=${res.status} body=${body}`,
        data: null,
      }
    }

    const json: GoogleBooksResponse = await res.json()
    const item = json?.items?.[0]
    const info = item?.volumeInfo

    if (!info) {
      return {
        ok: true,
        error: null,
        data: null,
      }
    }

    const imageUrl =
      info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail ?? null

    return {
      ok: true,
      error: null,
      data: {
        title: info.title ?? null,
        author: Array.isArray(info.authors) ? info.authors.join(', ') : null,
        publisher: info.publisher ?? null,
        published_date: info.publishedDate ?? null,
        total_pages: toNumberOrNull(info.pageCount),
        description: info.description ?? null,
        image_url: imageUrl,
      },
    }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'google unknown error',
      data: null,
    }
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const isbn = normalizeIsbn(searchParams.get('isbn'))

  if (!isbn) {
    return NextResponse.json({ error: 'isbn is required' }, { status: 400 })
  }

  const [openbdResult, googleResult] = await Promise.all([
    fetchFromOpenBD(isbn),
    fetchFromGoogleBooks(isbn),
  ])

  const openbd = openbdResult.data
  const google = googleResult.data

  const title = pickFirstNonEmpty(openbd?.title, google?.title)
  const author = pickFirstNonEmpty(openbd?.author, google?.author)
  const publisher = pickFirstNonEmpty(openbd?.publisher, google?.publisher)
  const publishedDate = pickFirstNonEmpty(
    openbd?.published_date,
    google?.published_date
  )
  const totalPages = pickFirstNonEmpty(openbd?.total_pages, google?.total_pages)
  const description = pickFirstNonEmpty(openbd?.description, google?.description)
  const imageUrl = pickFirstNonEmpty(openbd?.image_url, google?.image_url)

  const response: BookPayload = {
    title,
    author,
    publisher,
    published_date: publishedDate,
    total_pages: totalPages,
    description,
    image_url: imageUrl,
    isbn,
    source: {
      title: title
        ? openbd?.title
          ? 'openbd'
          : google?.title
            ? 'google'
            : null
        : null,
      author: author
        ? openbd?.author
          ? 'openbd'
          : google?.author
            ? 'google'
            : null
        : null,
      publisher: publisher
        ? openbd?.publisher
          ? 'openbd'
          : google?.publisher
            ? 'google'
            : null
        : null,
      published_date: publishedDate
        ? openbd?.published_date
          ? 'openbd'
          : google?.published_date
            ? 'google'
            : null
        : null,
      total_pages:
        totalPages !== null
          ? openbd?.total_pages !== null && openbd?.total_pages !== undefined
            ? 'openbd'
            : google?.total_pages !== null && google?.total_pages !== undefined
              ? 'google'
              : null
          : null,
      description: description
        ? openbd?.description
          ? 'openbd'
          : google?.description
            ? 'google'
            : null
        : null,
      image_url: imageUrl
        ? openbd?.image_url
          ? 'openbd'
          : google?.image_url
            ? 'google'
            : null
        : null,
    },
    debug: {
      openbd_error: openbdResult.error,
      google_error: googleResult.error,
      openbd_found: !!openbd,
      google_found: !!google,
    },
  }

  if (
    !response.title &&
    !response.author &&
    !response.publisher &&
    !response.published_date &&
    response.total_pages === null &&
    !response.description &&
    !response.image_url
  ) {
    return NextResponse.json(
      {
        ...response,
        error: 'book not found',
      },
      { status: 404 }
    )
  }

  return NextResponse.json(response)
}