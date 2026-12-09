import type { ReactNode } from 'react'
import PublicFooter from './PublicFooter'
import PublicHeader from './PublicHeader'

interface PublicLayoutProps {
  children: ReactNode
  showFooter?: boolean
}

function PublicLayout({ children, showFooter = true }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      {showFooter && <PublicFooter />}
    </div>
  )
}

export default PublicLayout
