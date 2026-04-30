// components/ui/BackLink.tsx
// 戻るリンク表示コンポーネント
// components/ui/BackLink.tsx

import Link from 'next/link'

type Props = {
  href: string
  label?: string
  className?: string
}

export default function BackLink({
  href,
  label = '戻る',
  className = '',
}: Props) {
  return (
    <Link
      href={href}
      className={`inline-block text-sm text-blue-600 hover:underline ${className}`}
    >
      ← {label}
    </Link>
  )
}