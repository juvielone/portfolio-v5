"use client";

// TEMPORARY: background preview picker. Remove once a background is chosen.
import { useEffect, useState, type ReactNode } from "react";
import { useTheme } from "next-themes";
import ShapeGrid from "./ShapeGrid";
import Grainient from "./Grainient";
import HorizonBackground from "./HorizonBackground";
import AsciiBlackHole from "./AsciiBlackHole";
import GradientBackground from "./GradientBackground";

type Option = {
  id: string;
  label: string;
  render: (dark: boolean) => ReactNode;
};

const OPTIONS: Option[] = [
  { id: "none", label: "None", render: () => null },
  {
    id: "shape-grid",
    label: "Shape Grid",
    render: () => (
      <ShapeGrid
        shape="square"
        cellSize={48}
        speed={0.3}
        lineColor="#64748b"
        hoverColor="#2dd4bf"
        fillOpacity={0.05}
        glow={0.15}
        opacity={0.15}
        clickCascade={false}
      />
    ),
  },
  {
    id: "grainient",
    label: "Grainient",
    render: (dark) => (
      <div className="h-full w-full opacity-55">
        <Grainient
          key={dark ? "dark" : "light"}
          colors={
            dark
              ? ["#050709", "#06120f", "#0a2421", "#0f3a35"]
              : ["#f5f8fb", "#edf5f5", "#dcedeb", "#c8e3e0"]
          }
          angle={160}
          flow={0.6}
          speed={0.5}
          silk={0.15}
          saturation={0.75}
          grainAmount={0.03}
          clickSwirl={false}
        />
      </div>
    ),
  },
  {
    id: "horizon",
    label: "Horizon (Claude)",
    render: () => <HorizonBackground />,
  },
  {
    id: "ascii-black-hole",
    label: "ASCII Black Hole",
    render: (dark) => <AsciiBlackHole dark={dark} />,
  },
  {
    id: "gradient",
    label: "Gradient (Claude)",
    render: () => <GradientBackground />,
  },
];

const STORAGE_KEY = "bg-preview";

export default function BackgroundSwitcher() {
  const { resolvedTheme } = useTheme();
  const [selected, setSelected] = useState("shape-grid");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- temporary preview tool
    if (saved && OPTIONS.some((o) => o.id === saved)) setSelected(saved);
  }, []);

  const choose = (id: string) => {
    setSelected(id);
    localStorage.setItem(STORAGE_KEY, id);
  };

  const option = OPTIONS.find((o) => o.id === selected) ?? OPTIONS[0];

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        {option.render(resolvedTheme === "dark")}
      </div>
      <label className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-sm">
        Background
        <select
          value={selected}
          onChange={(e) => choose(e.target.value)}
          className="bg-transparent text-foreground outline-none"
        >
          {OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
