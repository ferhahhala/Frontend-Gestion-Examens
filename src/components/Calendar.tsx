import { useState } from "react";
import type { Exam } from "../types";
import { dayNames } from "../data/mock";
import { Modal, StatusBadge } from "./ui";
export function ExamCard({
  exam,
  onClick,
}: {
  exam: Exam;
  onClick: () => void;
}) {
  return (
    <button
      className={`calendar-exam type-${exam.type.toLowerCase()} ${exam.status === "Conflit" ? "has-conflict" : ""}`}
      onClick={onClick}
      aria-label={`${exam.module}, ${exam.date} à ${exam.time}, ${exam.room}${exam.status === "Conflit" ? ", conflit" : ""}`}
    >
      <StatusBadge type={exam.type} />
      <strong>{exam.module}</strong>
      <small>
        {exam.group} - Salle {exam.room}
      </small>
      {exam.status === "Conflit" && (
        <span className="conflict-dot" title="Conflit" />
      )}
    </button>
  );
}
export function Calendar({
  exams,
  onSelect,
}: {
  exams: Exam[];
  onSelect: (e: Exam) => void;
}) {
  const [more, setMore] = useState<Exam[] | null>(null);
  const slots = [
    ["08:30", "10:30"],
    ["11:00", "13:00"],
    ["13:00", "15:00"],
    ["15:00", "17:00"],
  ];
  return (
    <div className="calendar-scroll panel">
      <div className="calendar">
        <div className="calendar-time-title">Heure</div>
        {dayNames.slice(0, 5).map((d, i) => (
          <div key={d} className="calendar-day">
            {d}
            <br />
            {10 + i} janvier
          </div>
        ))}
        {slots.map(([start, finish], slot) => (
          <div className="calendar-row" key={start}>
            <div className="calendar-time">
              {start}
              <br />
              {finish}
            </div>
            {Array.from({ length: 5 }, (_, day) => {
              const items = exams.filter(
                (e) => e.day === day && e.slot === slot,
              );
              return (
                <div key={day} className="calendar-cell">
                  {items[0] && (
                    <ExamCard
                      exam={items[0]}
                      onClick={() => onSelect(items[0])}
                    />
                  )}
                  {items.length > 1 && (
                    <button
                      className="more-exams"
                      onClick={() => setMore(items)}
                    >
                      +{items.length - 1} autre examen
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {!exams.length && (
        <p className="empty-state">
          Aucun examen cette semaine pour ces filtres.
        </p>
      )}
      {more && (
        <Modal title="Examens de ce créneau" onClose={() => setMore(null)}>
          <div className="calendar-more-list">
            {more.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                onClick={() => {
                  setMore(null);
                  onSelect(exam);
                }}
              />
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
