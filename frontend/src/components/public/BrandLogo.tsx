interface BrandLogoProps {
  className?: string
}

function BrandLogo({ className = 'h-9 w-9' }: BrandLogoProps) {
  return (
    <img
      src="/favicon.png"
      alt=""
      aria-hidden="true"
      className={`shrink-0 rounded-lg object-cover ${className}`}
    />
  )
}

export default BrandLogo
