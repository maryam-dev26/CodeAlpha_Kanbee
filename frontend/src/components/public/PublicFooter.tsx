import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo'

const currentYear = new Date().getFullYear()

function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-8 w-8" />
          <div>
            <p className="text-sm font-semibold text-slate-900">Kanbee</p>
            <p className="text-xs text-slate-500">Project and task management</p>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            to="/#features"
            className="text-sm text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:text-indigo-600"
          >
            Features
          </Link>
          <Link
            to="/#about"
            className="text-sm text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:text-indigo-600"
          >
            About
          </Link>
          <Link
            to="/login"
            className="text-sm text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:text-indigo-600"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus:outline-none focus-visible:underline"
          >
            Get Started
          </Link>
        </nav>

        <p className="text-xs text-slate-400">
          &copy; {currentYear} Kanbee. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default PublicFooter
