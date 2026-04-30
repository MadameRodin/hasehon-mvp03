// components/layout/PageContainer.tsx
// 各ページの本文エリアを包む共通コンテナコンポーネント
// 横幅・余白・配置ルールを揃えるために使う
// components/layout/PageContainer.tsx

type Props = {
  children: React.ReactNode
}

export default function PageContainer({ children }: Props) {
  return (
    <div className="max-w-md mx-auto px-4 py-6">
      {children}
    </div>
  )
}