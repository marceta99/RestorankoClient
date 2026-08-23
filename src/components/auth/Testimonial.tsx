interface TestimonialProps {
  quote: string
  name: string
  role: string
}

export function Testimonial({ quote, name, role }: TestimonialProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="rounded-xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur-sm sm:p-5">
      <p className="text-sm leading-relaxed text-white/90 sm:text-base">“{quote}”</p>
      <div className="mt-4 flex items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold">
          {initials}
        </div>
        <div>
          <p className="text-sm font-medium">{name}</p>
          <p className="text-xs text-white/70">{role}</p>
        </div>
      </div>
    </div>
  )
}
