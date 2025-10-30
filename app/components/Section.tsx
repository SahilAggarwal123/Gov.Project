import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  icon?: ReactNode;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

const Section = ({ title, icon, subtitle, children, className }: SectionProps) => (
  <section className={`mt-6 ${className ?? ""}`} aria-labelledby={`${title}-heading`}>
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-3 min-w-0">
        {icon ? (
          <div className="h-8 w-8 shrink-0 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg" aria-hidden>
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <h2 id={`${title}-heading`} className="text-lg font-semibold leading-none truncate">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-1 text-sm text-white/60 truncate">{subtitle}</p>
          ) : null}
        </div>
      </div>
    </div>
    <div className="h-px w-full bg-white/10 mb-3" />
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
  </section>
);

export default Section;
