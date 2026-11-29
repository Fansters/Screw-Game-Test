import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { DIFFICULTIES, levelIdentity, levelsForDifficulty } from "../game/campaign";
import type { LevelId } from "../game/types";
import { LEVEL_PRESENTATION } from "../game/levelPresentation";

const worlds = DIFFICULTIES.flatMap<{ id: LevelId; title: string }>(difficulty => levelsForDifficulty(difficulty));

/** A select-only combobox: focus stays on the trigger for keyboard navigation. */
export default function WorldSelect({ value, onChange }: { value: LevelId; onChange: (level: LevelId) => void }) {
  const id = useId(), root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false), [highlighted, setHighlighted] = useState(value);
  const search = useRef({ text: "", at: 0 });
  const selected = levelIdentity(value)!;
  function show() { setHighlighted(value); setOpen(true); }
  function choose(level: LevelId) { onChange(level); setOpen(false); trigger.current?.focus(); }
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-${highlighted}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [open, highlighted, id]);
  function keyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape" && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); return; }
    if (event.key === "Tab") { setOpen(false); return; }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); if (open) choose(highlighted); else show(); return;
    }
    const index = worlds.findIndex(world => world.id === highlighted);
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const next = event.key === "Home" ? 0 : event.key === "End" ? worlds.length - 1 :
        !open ? worlds.findIndex(world => world.id === value) : Math.max(0, Math.min(worlds.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)));
      setHighlighted(worlds[next].id); setOpen(true); return;
    }
    if (event.key.length === 1 && /[a-z0-9]/i.test(event.key)) {
      event.preventDefault();
      const now = performance.now();
      search.current = { text: now - search.current.at < 700 ? search.current.text + event.key.toLowerCase() : event.key.toLowerCase(), at: now };
      const found = worlds.find(world => world.title.toLowerCase().startsWith(search.current.text));
      if (found) { setHighlighted(found.id); setOpen(true); }
    }
  }
  return <div ref={root} className={`world-select${open ? " is-open" : ""}`}>
    <span id={`${id}-label`} className="world-select-label">Your world</span>
    <button ref={trigger} className={`world-select-trigger world-tone-${selected.difficulty}`} type="button" role="combobox"
      aria-label={`Leaderboard world: ${selected.title}`} aria-expanded={open} aria-haspopup="listbox" aria-controls={`${id}-options`}
      aria-activedescendant={open ? `${id}-${highlighted}` : undefined} onKeyDown={keyDown}
      onClick={() => { if (open) setOpen(false); else show(); }}>
      <img src={LEVEL_PRESENTATION[value as keyof typeof LEVEL_PRESENTATION].preview} alt="" />
      <span className="world-select-copy"><strong>{selected.title}</strong><small>{selected.difficulty} · Level {selected.number}</small></span>
      <span className="world-select-chevron" aria-hidden="true">⌄</span>
    </button>
    <div className="world-select-popup" inert={!open} aria-hidden={!open}>
      <div className="world-select-clip"><div className="world-select-options" id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`}>
        {DIFFICULTIES.map(difficulty => <div className={`world-select-group world-tone-${difficulty}`} key={difficulty} role="group" aria-labelledby={`${id}-${difficulty}`}>
          <span className="world-select-group-label" id={`${id}-${difficulty}`}>{difficulty}</span>
          {levelsForDifficulty(difficulty).map((world, index) => <button type="button" role="option" tabIndex={-1}
            id={`${id}-${world.id}`} key={world.id} aria-selected={value === world.id} aria-label={`${difficulty} level ${index + 1}: ${world.title}`}
            className={highlighted === world.id ? "is-highlighted" : undefined} onPointerEnter={() => setHighlighted(world.id)} onClick={() => choose(world.id)}>
            <span className="world-select-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span>{world.title}</span><span className="world-select-check" aria-hidden="true">{value === world.id ? "✓" : ""}</span>
          </button>)}
        </div>)}
      </div></div>
    </div>
  </div>;
}
