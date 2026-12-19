import { useId } from "react";

export default function Picker({
  label,
  choices,
  selected,
  onSelect,
}: {
  label: string;
  choices: string[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const name = useId();
  return (
    <fieldset className="flex max-w-full flex-wrap gap-1 rounded-[18px] bg-wash p-1">
      <legend className="sr-only">{label}</legend>
      {choices.map((choice, index) => (
        <label key={choice} className="cursor-pointer">
          <input
            className="peer sr-only"
            type="radio"
            name={name}
            value={choice}
            checked={index === selected}
            onChange={() => onSelect(index)}
          />
          <span className="flex min-h-9 items-center justify-center rounded-[14px] px-2 text-[13px] font-medium text-stone transition-colors peer-checked:bg-white peer-checked:text-ink peer-checked:shadow-xs peer-focus-visible:outline-2 peer-focus-visible:outline-red hover:text-ink sm:px-4 sm:text-[15px]">
            {choice}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
