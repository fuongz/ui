import { t } from "#/content/en";
import { radioGroupItemVariants } from "#/registry/ui/radio-group";

// Not the component, which takes the focus: its classes and state attributes.
function Radio({ checked, part }: { checked?: boolean; part?: string }) {
  return (
    <span
      data-part={part}
      data-checked={checked ? "" : undefined}
      className={radioGroupItemVariants()}
    >
      {checked && (
        <span className="size-2 rounded-full bg-current forced-colors:bg-[CanvasText]" />
      )}
    </span>
  );
}

// The dot goes to the second row and comes back.
export function RadioGroupPicture() {
  const { rows } = t.demo.radioGroup;
  return (
    <div
      data-act="radio-group"
      className="flex w-36 max-w-full flex-col gap-3 text-sm"
    >
      {rows.map((row, index) => (
        <span key={row} className="flex items-center gap-3">
          <span className="relative flex">
            <Radio
              checked={index === 0}
              part={index < 2 ? `radio-group-rest-${index + 1}` : undefined}
            />
            {index < 2 && (
              <span
                data-part={`radio-group-turn-${index + 1}`}
                className="absolute inset-0 flex"
              >
                <Radio checked={index === 1} />
              </span>
            )}
          </span>
          {row}
        </span>
      ))}
    </div>
  );
}
