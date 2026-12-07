import { useRef, useState } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import {
  DoorOpen,
  Building2,
  TriangleAlert,
  ListTodo,
  CalendarDays,
  AlarmClock,
  WandSparkles,
  Search,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Asset, Button, FormInput, SelectInput, Modal } from "../components/ui";
import { useExams } from "../data/ExamContext";
import { modules, groups, teachers, rooms } from "../data/mock";
import { examService, findConflicts } from "../services/api";
import type { ExamDraft, ExamType } from "../types";
const defaultDraft: ExamDraft = {
  module: "Génie Logiciel",
  group: "M1 GL - Groupe A",
  type: "Examen",
  date: "2027-01-10",
  time: "08:30",
  duration: 120,
  teacher: "Mr. Charif",
  room: "N102",
  invigilators: ["Dr. Karim", "Mme. Yousfi"],
};
export function CreateExam() {
  const { exams, refresh } = useExams();
  const { id } = useParams();
  const existing = exams.find((e) => e.id === id);
  const editing = Boolean(id && existing);
  const candidates = exams.filter((e) => e.id !== id);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<ExamDraft>(existing || defaultDraft);
  const [step, setStep] = useState(1);
  const [summary, setSummary] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);
  const change = <K extends keyof ExamDraft>(key: K, value: ExamDraft[K]) => {
    setDraft((v) => ({ ...v, [key]: value }));
    setMessage("");
  };
  const conflicts = findConflicts(draft, candidates);
  const roomBusy = (id: string) =>
    findConflicts({ ...draft, room: id }, candidates).some(
      (e) => e.room === id,
    );
  const availableTeachers = teachers.filter(
    (t) =>
      t !== draft.teacher &&
      !findConflicts(
        { ...draft, teacher: t, invigilators: [] },
        candidates,
      ).some((e) => e.teacher === t || e.invigilators.includes(t)),
  );
  const assign = () => {
    const available = rooms.find((r) => !roomBusy(r.id) && r.capacity >= 40);
    if (!available || availableTeachers.length < 2) {
      setMessage(
        "Pas assez de salles ou de surveillants disponibles. Choisissez un autre créneau.",
      );
      return;
    }
    setDraft({
      ...draft,
      room: available.id,
      invigilators: availableTeachers.slice(0, 2),
    });
    setMessage(
      `Salle ${available.id} et ${availableTeachers.slice(0, 2).join(", ")} proposés. Vérifiez les éventuels conflits restants.`,
    );
  };
  const save = async () => {
    setBusy(true);
    try {
      if (editing) await examService.update(id!, draft);
      else await examService.create(draft);
      await refresh();
      navigate(editing ? "/examens?updated=1" : "/examens?created=1");
    } catch (error) {
      setMessage((error as Error).message);
      setSummary(false);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="create-page">
      <h1>{editing ? "Modifier un examen" : "Créer un examen"}</h1>
      <ol className="steps">
        {["Informations", "Salles", "Surveillants", "Résumé"].map((s, i) => (
          <li key={s}>
            <button
              className={step === i + 1 ? "current" : ""}
              onClick={() => {
                setStep(i + 1);
                if (i === 3) setSummary(true);
              }}
              aria-current={step === i + 1 ? "step" : undefined}
            >
              <span>{i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (conflicts.length) {
            setMessage("Corrigez les conflits avant de continuer.");
            return;
          }
          if (draft.invigilators.length < 1) {
            setMessage("Sélectionnez au moins un surveillant.");
            return;
          }
          setStep(Math.min(4, step + 1));
          if (step >= 3) setSummary(true);
        }}
      >
        <div className="create-columns">
          <section
            className="exam-form panel"
            aria-label="Informations de l’examen"
          >
            <SelectInput
              label="Module"
              icon={<Asset name="form-module" />}
              value={draft.module}
              onChange={(e) => change("module", e.target.value)}
            >
              {modules.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </SelectInput>
            <SelectInput
              label="Groupe"
              icon={<Asset name="form-group" />}
              value={draft.group}
              onChange={(e) => change("group", e.target.value)}
            >
              {groups.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </SelectInput>
            <SelectInput
              label="Type de session"
              icon={<ListTodo />}
              value={draft.type}
              onChange={(e) => change("type", e.target.value as ExamType)}
            >
              {["Examen", "CC", "Rattrapage", "TP"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </SelectInput>
            <FormInput
              label="Date"
              icon={<CalendarDays />}
              type="date"
              required
              value={draft.date}
              onChange={(e) => change("date", e.target.value)}
            />
            <FormInput
              label="Heure"
              icon={<AlarmClock />}
              type="time"
              required
              value={draft.time}
              onChange={(e) => change("time", e.target.value)}
            />
            <SelectInput
              label="Durée"
              icon={<Asset name="form-duration" />}
              value={draft.duration}
              onChange={(e) => change("duration", Number(e.target.value))}
            >
              {[60, 90, 120, 180].map((v) => (
                <option key={v} value={v}>
                  {v % 60 === 0 ? `${v / 60}h` : "1h30"}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              label="Enseignant res"
              icon={<Asset name="form-teacher" />}
              value={draft.teacher}
              onChange={(e) => change("teacher", e.target.value)}
            >
              {teachers.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </SelectInput>
          </section>
          <section className="room-panel panel">
            <h2>
              <Asset name="form-rooms" />
              Salles proposées
            </h2>
            <div className="room-options">
              {rooms.slice(0, 3).map((room, i) => (
                <button
                  key={room.id}
                  type="button"
                  className={`room-option ${draft.room === room.id ? "selected" : ""}`}
                  onClick={() => change("room", room.id)}
                  aria-pressed={draft.room === room.id}
                >
                  {i === 2 ? <Building2 /> : <DoorOpen />}
                  <span>
                    <strong>{room.id}</strong>
                    <small>Capacité : {room.capacity}</small>
                  </span>
                  <span className="room-status">
                    <strong
                      className={
                        roomBusy(room.id) ? "text-danger" : "text-success"
                      }
                    >
                      {roomBusy(room.id) ? "Occupée" : "Disponible"}
                    </strong>
                    <small>
                      {i === 0
                        ? "10:00 - 12:00"
                        : i === 1
                          ? "13:00 - 15:00"
                          : "08:00 - 10:00"}
                    </small>
                  </span>
                </button>
              ))}
            </div>
            <Button type="button" onClick={assign}>
              <WandSparkles />
              Lancer l’affectation automatique
            </Button>
          </section>
        </div>
        {conflicts.length > 0 ? (
          <div role="alert" className="create-conflict">
            <TriangleAlert />
            <div>
              <p>
                <strong>Conflit détecté :</strong>{" "}
                {conflicts.some((e) => e.room === draft.room)
                  ? `la salle ${draft.room} est déjà occupée sur ce créneau`
                  : "chevauchement de groupe, d’enseignant ou de surveillant"}
              </p>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setStep(2);
                    assign();
                  }}
                >
                  <Search />
                  Voir les alternatives
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => {
                    dateRef.current?.showPicker?.();
                    dateRef.current?.focus();
                  }}
                >
                  <CalendarDays />
                  Modifier le créneau
                </Button>
                <input
                  aria-label="Autre date"
                  ref={dateRef}
                  type="date"
                  className="alternative-date"
                  tabIndex={-1}
                  value={draft.date}
                  onChange={(e) => change("date", e.target.value)}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="notice success">
            <CheckCircle2 size={20} />
            Aucun conflit détecté pour cet examen.
          </p>
        )}
        <section className="invigilators panel">
          <h2>
            <Asset name="form-teacher" />
            Surveillants proposés{" "}
            <span>
              Équité de charge : <b className="text-success">Équilibrée</b>
            </span>
          </h2>
          {(step === 3
            ? teachers.filter((t) => t !== draft.teacher)
            : draft.invigilators
          ).map((name, i) => (
            <label key={name} className="invigilator-row">
              {step === 3 && (
                <input
                  type="checkbox"
                  checked={draft.invigilators.includes(name)}
                  disabled={!availableTeachers.includes(name)}
                  onChange={(e) =>
                    change(
                      "invigilators",
                      e.target.checked
                        ? [...draft.invigilators, name]
                        : draft.invigilators.filter((v) => v !== name),
                    )
                  }
                />
              )}
              <div>
                <strong>{name}</strong>
                <small>Charge actuelle : {i === 0 ? 2 : 2} examens</small>
              </div>
              <small>Compétence : {draft.module}</small>
              <span
                className={
                  availableTeachers.includes(name)
                    ? "text-success"
                    : "text-warning"
                }
              >
                <CheckCircle2 size={15} />
                {availableTeachers.includes(name) ? "Disponible" : "À vérifier"}
              </span>
            </label>
          ))}
        </section>
        {(message || params.has("affectation")) && (
          <p role="status" className="notice info">
            {message ||
              "Choisissez le créneau puis lancez l’affectation automatique."}
          </p>
        )}
        <div className="create-footer">
          <Button
            variant="outline"
            type="button"
            onClick={() => navigate("/examens")}
          >
            Annuler
          </Button>
          <Button type="submit">
            {step >= 3 ? "Vérifier" : "Suivant"}
            <ArrowRight size={20} />
          </Button>
        </div>
      </form>
      {summary && (
        <Modal title="Résumé de l’examen" onClose={() => setSummary(false)}>
          <dl className="details-grid">
            {Object.entries({
              Module: draft.module,
              Groupe: draft.group,
              Session: draft.type,
              Date: draft.date,
              Heure: draft.time,
              Durée: `${draft.duration} minutes`,
              Salle: draft.room,
              Enseignant: draft.teacher,
              Surveillants: draft.invigilators.join(", "),
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {conflicts.length > 0 && (
            <p className="notice danger">Des conflits restent à résoudre.</p>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setSummary(false)}>
              Modifier
            </Button>
            <Button
              disabled={
                busy || conflicts.length > 0 || draft.invigilators.length < 1
              }
              onClick={save}
            >
              {busy
                ? "Enregistrement…"
                : editing
                  ? "Enregistrer les modifications"
                  : "Créer l’examen"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
