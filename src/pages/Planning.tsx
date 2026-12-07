import { useState } from "react";
import { Link } from "react-router-dom";
import { FileDown, FileSpreadsheet, AlertCircle } from "lucide-react";
import { useExams } from "../data/ExamContext";
import { Filters } from "../components/Filters";
import { Calendar } from "../components/Calendar";
import { Button, ExamDetails, Modal } from "../components/ui";
import { emptyFilters, filterExams } from "../services/api";
import { exportExcel, exportPDF } from "../services/export";
import type { Exam } from "../types";
import { useAuth } from "../auth/AuthContext";
export function Planning() {
  const { exams } = useExams();
  const { user } = useAuth();
  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState<Exam | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [exportError, setExportError] = useState("");
  const permitted =
    user?.role === "etudiant"
      ? exams.filter((e) => e.group === user.group)
      : user?.role === "enseignant"
        ? exams.filter(
            (e) =>
              e.teacher === user.name || e.invigilators.includes(user.name),
          )
        : exams;
  const published = localStorage.getItem("examflow.published") === "true";
  const filtered = filterExams(permitted, filters);
  const week = filtered.filter(
    (e) => e.date >= "2027-01-10" && e.date <= "2027-01-14",
  );
  const conflicts = permitted.filter((e) => e.status === "Conflit");
  const download = async (type: "pdf" | "excel") => {
    try {
      await (type === "pdf" ? exportPDF(filtered) : exportExcel(filtered));
    } catch {
      setExportError("L’export a échoué. Veuillez réessayer.");
    }
  };
  return (
    <div className="planning-page">
      <div className="page-heading">
        <div className="flex items-center gap-6">
          <h1>Planning global</h1>
          <span className="pending-tag">
            {published ? "Publié" : "En validation"}
          </span>
        </div>
        <div className="heading-actions">
          <Button variant="outline" onClick={() => download("pdf")}>
            <FileDown />
            Exporter PDF
          </Button>
          <Button onClick={() => download("excel")}>
            <FileSpreadsheet />
            Exporter Excel
          </Button>
        </div>
      </div>
      <Filters exams={permitted} value={filters} onChange={setFilters} />
      {exportError && <p role="alert">{exportError}</p>}
      {conflicts.length > 0 && (
        <div className="conflict-banner">
          <AlertCircle />
          <span>{conflicts.length} conflits à résoudre</span>
          <Button variant="danger" onClick={() => setConflictOpen(true)}>
            Voir les conflits
          </Button>
        </div>
      )}
      <Calendar exams={week} onSelect={setSelected} />
      {filtered.some((e) => e.date > "2027-01-14") && (
        <p className="calendar-note">
          {filtered.filter((e) => e.date > "2027-01-14").length} examen(s) après
          cette semaine — disponibles dans{" "}
          <Link to={user?.role === "etudiant" ? "/etudiant" : "/examens"}>
            la liste des examens
          </Link>
          .
        </p>
      )}
      {user?.role === "chef" && (
        <div className="planning-footer">
          <Link className="btn btn-primary" to="/validation">
            Vérifier et valider le planning
          </Link>
        </div>
      )}
      {selected && (
        <ExamDetails exam={selected} onClose={() => setSelected(null)} />
      )}
      {conflictOpen && (
        <Modal
          title="Conflits à résoudre"
          onClose={() => setConflictOpen(false)}
        >
          <p>
            Les conflits de démonstration doivent être corrigés avant
            publication.
          </p>
          <ul className="conflict-list">
            {conflicts.map((e) => (
              <li key={e.id}>
                <button
                  onClick={() => {
                    setConflictOpen(false);
                    setSelected(e);
                  }}
                >
                  {e.module} — {e.date}, {e.time} — Salle {e.room}
                </button>
              </li>
            ))}
          </ul>
          {user?.role === "responsable" && (
            <Link className="btn btn-primary" to="/examens/nouveau">
              Choisir un créneau disponible
            </Link>
          )}
        </Modal>
      )}
    </div>
  );
}
