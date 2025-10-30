import Image from "next/image";
import { formatNumber } from "../../utils/helper";

interface SummaryCardProps {
  imageSrc: string;
  title: string;
  value: number | string;
  alt: string;
  prefix?: string;
  suffix?: string;
  emphasisColorClassName?: string; // e.g. "text-green-600 dark:text-green-400"
}

const SummaryCard = ({
  imageSrc,
  title,
  value,
  alt,
  prefix,
  suffix,
  emphasisColorClassName = "text-white",
}: SummaryCardProps) => (
  <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 flex items-center gap-4">
    <div className="relative h-12 w-12 shrink-0 rounded-lg bg-white/10 ring-1 ring-white/10">
      <Image src={imageSrc} alt={alt} fill className="object-contain p-2" />
    </div>
    <div className="min-w-0">
      <p className="text-sm text-white/70 truncate">{title}</p>
      <p className={`${emphasisColorClassName} font-mono font-semibold text-2xl leading-tight`}> 
        {prefix ? <span className="mr-0.5 align-baseline">{prefix}</span> : null}
        {formatNumber(value)}
        {suffix ? (
          <span className="ml-2 inline-flex items-center rounded px-2 py-0.5 text-xs text-white/80 ring-1 ring-white/15">
            {suffix}
          </span>
        ) : null}
      </p>
    </div>
  </div>
);

export default SummaryCard;
