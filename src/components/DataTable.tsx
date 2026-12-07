import type { Exam } from "../types";
import { StatusBadge } from "./ui";
export function DataTable({
  exams,
  onSelect,
}: {
  exams: Exam[];
  onSelect: (e: Exam) => void;
}) {
  return (
    <div className="table-container panel">
      <table className="exam-table">
        <thead>
          <tr>
            {[
              "Module/Session",
              "Groupe",
              "Date/Heure",
              "Salle",
              "Surveillants",
              "Statut",
            ].map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {exams.map((e) => (
            <tr key={e.id}>
              <td>
                <button className="table-module" onClick={() => onSelect(e)}>
                  {e.module}
                </button>
                <br />
                <StatusBadge type={e.type} />
              </td>
              <td>
                {e.group
                  .replace(" GL - Groupe A", "")
                  .replace(" GL - Groupe B", "")}
              </td>
              <td>
                {e.time} – {endTime(e)}
                <small>
                  {new Intl.DateTimeFormat("fr-FR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(e.date + "T12:00:00"))}
                </small>
              </td>
              <td>{e.room}</td>
              <td>{e.invigilators.length}</td>
              <td
                className={
                  e.status === "Prêt"
                    ? "text-success"
                    : e.status === "Conflit"
                      ? "text-danger"
                      : "text-warning"
                }
              >
                {e.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!exams.length && (
        <p className="empty-state">Aucun examen ne correspond aux filtres.</p>
      )}
    </div>
  );
}
export function endTime(e: Pick<Exam, "time" | "duration">) {
  const m =
    Number(e.time.slice(0, 2)) * 60 + Number(e.time.slice(3, 5)) + e.duration;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
