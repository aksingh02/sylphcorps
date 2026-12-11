/** Typographic wrapper for long-form legal / editorial copy. */
export default function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-x pb-32">
      <div className="max-w-3xl space-y-6 leading-relaxed text-muted [&_a]:text-fg [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-14 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:tracking-tight [&_h2]:text-fg [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:text-fg [&_ul]:space-y-2">
        {children}
      </div>
    </div>
  );
}
