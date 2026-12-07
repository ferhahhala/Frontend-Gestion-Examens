import { Search, RotateCcw } from "lucide-react";
import type { Exam, Filters as FiltersType } from "../types";
import { dayNames } from "../data/mock";
import { emptyFilters } from "../services/api";
export function Filters({
  value,
  onChange,
  exams,
}: {
  value: FiltersType;
  onChange: (v: FiltersType) => void;
  exams: Exam[];
}) {
  const fields = [
    ["level", "Niveau"],
    ["group", "Groupe"],
    ["teacher", "Enseignant"],
    ["room", "Salles"],
    ["day", "Jour"],
  ] as const;
  return (
    <section className="filters" aria-label="Filtres du planning">
      {fields.map(([key, label]) => (
        <select
          key={key}
          aria-label={label}
          value={value[key]}
          onChange={(e) => onChange({ ...value, [key]: e.target.value })}
        >
          <option value="">{label}</option>
          {key === "day"
            ? dayNames.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))
            : [...new Set(exams.map((e) => e[key]))]
                .sort()
                .map((v) => <option key={v}>{v}</option>)}
        </select>
      ))}
      <label className="search-box">
        <Search size={16} />
        <input
          aria-label="Rechercher un module"
          placeholder="Rechercher"
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />
      </label>
      {Object.values(value).some(Boolean) && (
        <button
          aria-label="Réinitialiser les filtres"
          onClick={() => onChange(emptyFilters)}
        >
          <RotateCcw size={18} />
        </button>
      )}
    </section>
  );
}
