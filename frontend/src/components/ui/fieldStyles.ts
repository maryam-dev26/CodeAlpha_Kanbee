export function controlClassName(hasError: boolean, extraClassName = ''): string {
  const stateClassName = hasError
    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'

  return `w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${stateClassName}${
    extraClassName ? ` ${extraClassName}` : ''
  }`
}
