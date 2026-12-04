type AccentTextProps = {
  children: React.ReactNode;
  className?: string;
};

export function AccentText({ children, className = "" }: AccentTextProps) {
  return (
    <span
      className={`font-[family-name:var(--font-instrument-serif)] italic text-[1.12em] font-normal tracking-normal ${className}`}
    >
      {children}
    </span>
  );
}
