export function QuickReplies({
  options,
  onSelect,
  disabled,
}: {
  options: string[];
  onSelect: (option: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2 pl-1">
      {options.map((option) => (
        <button
          key={option}
          disabled={disabled}
          onClick={() => onSelect(option)}
          className="rounded-full border border-orange/30 bg-orange/5 px-3.5 py-1.5 text-xs font-medium text-orange-dark transition-colors hover:bg-orange/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
