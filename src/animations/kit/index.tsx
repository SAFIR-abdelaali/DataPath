"use client";
// A kit scene: declare the controls and a pure view function, and get an interactive figure.
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  ActionButton,
  SceneShell,
  Segmented,
  Slider,
  Stat,
  Toggle,
  type SceneProps,
} from "../runtime/scene-shell";
import { initialValues, stateOf, type Control, type SceneConfig, type Values } from "./model";
import { PanelView } from "./panels";

export * from "./model";

function ControlView({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: Values[string];
  onChange: (v: Values[string]) => void;
}) {
  switch (control.type) {
    case "num":
      return (
        <Slider
          label={control.label}
          value={Number(value)}
          min={control.min}
          max={control.max}
          step={control.step}
          format={control.format}
          onChange={onChange}
        />
      );
    case "flag":
      return <Toggle label={control.label} checked={value === true} onChange={onChange} />;
    case "pick":
      return (
        <Segmented
          label={control.label}
          value={String(value)}
          options={control.options.map((o) => ({ value: o, label: o }))}
          onChange={onChange}
        />
      );
    case "steps": {
      const i = Number(value);
      const last = control.names.length - 1;
      return (
        <fieldset className="m-0 border-0 p-0">
          <legend className="text-ink-secondary mb-1">{control.label}</legend>
          <div className="flex items-center gap-2">
            <ActionButton onClick={() => onChange(Math.max(0, i - 1))}>
              <ChevronLeft size={14} aria-hidden />
              Back
            </ActionButton>
            <ActionButton primary onClick={() => onChange(i >= last ? 0 : i + 1)}>
              {i >= last ? "Restart" : "Next"}
              <ChevronRight size={14} aria-hidden />
            </ActionButton>
          </div>
          <p className="text-ink m-0 mt-1.5 text-xs" aria-live="polite">
            {i + 1} of {control.names.length}: {control.names[i]}
          </p>
        </fieldset>
      );
    }
  }
}

export type KitScene = ((props: SceneProps) => React.ReactNode) & { config: SceneConfig };

export function defineScene(config: SceneConfig): KitScene {
  function Scene({ spec }: SceneProps) {
    const [values, setValues] = useState<Values>(() => initialValues(config.controls));
    const view = config.view(stateOf(values));
    return (
      <SceneShell
        spec={spec}
        onReset={() => setValues(initialValues(config.controls))}
        controls={config.controls.map((c) => (
          <ControlView
            key={c.key}
            control={c}
            value={values[c.key]!}
            onChange={(v) => setValues((all) => ({ ...all, [c.key]: v }))}
          />
        ))}
        readout={
          <>
            {view.stats.map(([label, value]) => (
              <Stat key={label} label={label} value={value} />
            ))}
            <p className="text-ink-secondary m-0 pt-1 font-sans text-xs" role="status">
              {view.note}
            </p>
          </>
        }
      >
        <div className="space-y-3">
          {view.panels.map((panel, i) => (
            <PanelView key={i} panel={panel} label={spec.title} />
          ))}
        </div>
      </SceneShell>
    );
  }
  return Object.assign(Scene, { config });
}
