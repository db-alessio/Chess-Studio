import { TIME_CONTROLS, type TimeControl } from "@/lib/clock";

export function TimeControlPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (control: TimeControl) => void;
}) {
  const categories = ["Bullet", "Blitz", "Rapid", "Altro"] as const;
  return (
    <fieldset className="setup-group time-control-group">
      <legend>Tempo</legend>
      {categories.map((category) => (
        <div className="time-control-category" key={category}>
          {category !== "Altro" && <span>{category}</span>}
          <div className="compact-picker time-control-picker">
            {TIME_CONTROLS.filter((control) => control.category === category).map((control) => (
              <button
                type="button"
                key={control.id}
                className={`compact-option${value === control.id ? " compact-option--active" : ""}`}
                aria-pressed={value === control.id}
                onClick={() => onChange(control)}
              >
                {control.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </fieldset>
  );
}
