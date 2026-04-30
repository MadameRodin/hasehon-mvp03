// components/ui/PageTitle.tsx
// ページタイトル表示コンポーネント
// 表示専用（ロジックは持たない）
// components/ui/PageTitle.tsx

type PageTitleProps = {
  title: string
  subtitle?: string
}

export default function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight text-stone-900">
        {title}
      </h1>

      {subtitle ? (
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {subtitle}
        </p>
      ) : null}
    </div>
  )
}