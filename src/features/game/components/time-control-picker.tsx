import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  ArrowDown,
  Clock,
  Fire,
  Infinity as InfinityIcon,
  Lightning,
  Timer,
} from "@/components/ui/phosphor-icons";
import { TIME_CONTROLS, customTimeControlSchema, type TimeControl } from "@/lib/clock";

export function TimeControlPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (control: TimeControl) => void;
}) {
  const [open, setOpen] = useState(false);
  const [minutes, setMinutes] = useState(10);
  const [increment, setIncrement] = useState(0);
  const selected = TIME_CONTROLS.find((control) => control.id === value) ?? TIME_CONTROLS[9];
  const categoryIcons = {
    Bullet: Lightning,
    Blitz: Fire,
    Rapid: Timer,
  };
  const categoryClass = selected.category.toLowerCase();
  const SelectedIcon = selected.category === "Bullet"
    ? Lightning
    : selected.category === "Blitz"
      ? Fire
      : selected.category === "Rapid"
        ? Clock
        : InfinityIcon;

  function choose(control: TimeControl) {
    onChange(control);
    setOpen(false);
  }

  function chooseCustom() {
    const parsed = customTimeControlSchema.safeParse({ minutes, incrementSeconds: increment });
    if (!parsed.success) return;
    choose({
      id: "custom",
      label: `${parsed.data.minutes}+${parsed.data.incrementSeconds}`,
      category: "Altro",
      initialMs: parsed.data.minutes * 60_000,
      incrementMs: parsed.data.incrementSeconds * 1000,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={`time-control-trigger time-control-trigger--${categoryClass}`}>
          <span className="time-control-trigger-icon" aria-hidden="true">
            <SelectedIcon size={20} weight="duotone" />
          </span>
          <span className="time-control-trigger-copy">
            <strong>{selected.id === "unlimited" ? "Senza limite" : `${selected.initialMs ? selected.initialMs / 60_000 : 0} min`}</strong>
            <span>{selected.category === "Altro" ? "Tempo" : selected.category}</span>
          </span>
          <ArrowDown className="time-control-trigger-arrow" size={18} weight="duotone" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="time-control-dialog">
        <DialogHeader>
          <DialogTitle>Tempo</DialogTitle>
        </DialogHeader>
        <div className="time-control-dialog-grid">
          {(["Bullet", "Blitz", "Rapid"] as const).map((category) => {
            const Icon = categoryIcons[category];
            return (
              <section key={category} className={`time-control-category time-control-category--${category.toLowerCase()}`}>
                <h3><Icon size={18} weight="duotone" /> {category}</h3>
                <div className="time-control-preset-list">
                  {TIME_CONTROLS.filter((control) => control.category === category).map((control) => (
                    <button
                      type="button"
                      key={control.id}
                      className={`time-control-preset${value === control.id ? " time-control-preset--active" : ""}`}
                      aria-pressed={value === control.id}
                      onClick={() => choose(control)}
                    >
                      {control.label}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
        <section className="time-control-custom">
          <h3>Personalizzato</h3>
          <label>
            Minuti
            <input type="number" min={1} max={180} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} />
          </label>
          <label>
            Incremento
            <input type="number" min={0} max={60} value={increment} onChange={(event) => setIncrement(Number(event.target.value))} />
          </label>
          <Button type="button" onClick={chooseCustom}>Usa tempo</Button>
        </section>
        <button type="button" className="time-control-unlimited" onClick={() => choose(TIME_CONTROLS.find((control) => control.id === "unlimited")!)}>
          <InfinityIcon size={20} weight="duotone" />
          Senza limite
        </button>
      </DialogContent>
    </Dialog>
  );
}
