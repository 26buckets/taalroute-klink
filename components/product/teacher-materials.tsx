'use client';
import {useEffect,useState} from 'react';
import {ArrowLeft, ArrowRight, Printer, Presentation, Download, FileText} from 'lucide-react';
import Image from './compact-image';
import {ClassroomBrand} from './classroom-brand';
import {TeacherWorkspaceFrame} from './teacher-workspace-frame';
import {readClassroom,saveClassroom,routeIds,classroomHash} from '@/lib/board-lessons';
import {worksheets,worksheetHash,worksheetSelection} from '@/lib/teacher-worksheets';
import './teacher-classroom.css';
export function TeacherMaterials() {
  const [query, setQuery] = useState("");
  const matchingSheets = worksheets.filter(item => item.title.toLocaleLowerCase("nl").includes(query.trim().toLocaleLowerCase("nl")));
  const [hash, setHash] = useState(() => typeof window === "undefined" ? "" : window.location.hash);
  const { lesson, round, fromLesson } = worksheetSelection(hash);
  const sheet = lesson?.rounds[round];
  const returning = fromLesson && readClassroom().active;
  useEffect(() => {
    const sync = () => { setHash(window.location.hash); };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function navigate(target: string) {
    if (target === "teacher/materials") {
      window.location.hash = `#teacher/materials${returning ? "?from=lesson" : ""}`;
    } else {
      if (returning) saveClassroom({ ...readClassroom(), active: false });
      window.location.hash = target;
    }
  }
  return <TeacherWorkspaceFrame view="materials" onNavigate={navigate}>
    <section className="kpd-worksheets" aria-label="Werkbladen per les">
      {!lesson || !sheet ? <>
        <p>Kies een les. Het digibord en de werkbladen horen bij elkaar.</p>
        <div className="kpd-lesson-search">
          <label>Zoek een werkblad<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <output aria-live="polite">{matchingSheets.length} van {worksheets.length} lessen</output>
          {query && <button className="secondary-button" onClick={() => setQuery("")}>Wis zoeken</button>}
        </div>
        {matchingSheets.length === 0 && <p><output>Geen werkblad gevonden. Probeer een ander woord.</output></p>}
        <div className="kpd-worksheet-grid">
          {matchingSheets.map(item => <article className="kpd-worksheet-lesson" key={item.id}>
            <h3>{item.title}</h3>
            <div className="kpd-worksheet-options">
              <a className="secondary-button" href={`${classroomHash}?lesson=${item.id}`}><Presentation /><span>{item.title} · Digibordles</span><ArrowRight /></a>
              <a className="secondary-button" href={worksheetHash(item.id, "a", returning)}><FileText /><span>{item.title} · Werkblad</span><ArrowRight /></a>
            </div>
          </article>)}
        </div>
      </> : <>
        <div className="kpd-worksheet-heading">
          <a className="secondary-button" href={`#teacher/materials${returning ? "?from=lesson" : ""}`}><ArrowLeft />Alle werkbladen</a>
          <h3>{lesson.title} · Werkblad</h3>
          <a className="secondary-button" href={returning ? classroomHash : `${classroomHash}?lesson=${lesson.id}`}><Presentation />{returning ? "Terug naar de les" : `${lesson.title} · Digibordles`}</a>
        </div>
        <nav className="kpd-worksheet-rounds" aria-label="Kies een werkblad">
          {routeIds.map(id => <a key={id} className="secondary-button" aria-current={round === id ? "page" : undefined} href={worksheetHash(lesson.id, id, returning)}>
            {lesson.rounds[id].title} · {lesson.rounds[id].level}
          </a>)}
        </nav>
        <div className="kpd-worksheet-actions">
          <p>{sheet.title} · {sheet.previews.length} pagina’s · 10 opdrachten</p>
          <a className="primary-button" href={sheet.pdf} target="_blank" rel="noopener"><Printer />Openen en printen<span className="sr-only"> (in nieuw tabblad)</span></a>
          <a className="secondary-button" href={sheet.pdf} download={sheet.pdf.split("/").pop() + ".html"}><Download />HTML bewaren</a>
        </div>
        <p className="kpd-print-tip">Print op A4 op ware grootte.</p>
        <div className="kpd-worksheet-previews" aria-label={`${lesson.title} · ${sheet.title} · alle pagina’s`}>
          {sheet.previews.map((src, i) => <figure key={src}>
            <figcaption>Pagina {i + 1}</figcaption>
            <a href={`${sheet.pdf}#page=${i + 1}`} target="_blank" rel="noopener" aria-label={`Pagina ${i + 1} groter bekijken (in nieuw tabblad)`}>
              <Image src={src} alt={`${lesson.title} · ${sheet.title}, pagina ${i + 1}`} width="595" height="842" loading="eager" />
            </a>
          </figure>)}
        </div>
        <div className="kpd kpd-worksheet-extras">
          <details key={`${lesson.id}-${round}-answers`} className="kpd-worksheet-answers">
            <summary>Antwoorden voor de docent</summary>
            <article className="kpd-answers-print kpd-print-page" aria-label="Antwoordblad">
              <ClassroomBrand />
              <h3>{lesson.title} · {sheet.title} · Antwoorden</h3>
              <ol>{sheet.answers.map(item => <li key={item.id}>
                <h4>{item.title}</h4>
                {item.oral && <p><strong>Voorlezen:</strong> {item.oral}</p>}
                <p><strong>Antwoord:</strong> {item.answer}</p>
                <p>{item.action}</p>
              </li>)}</ol>
            </article>
            <button className="secondary-button" onClick={() => window.print()}><Printer />Print antwoorden</button>
            <a className="secondary-button" href={"answerPdf" in sheet && typeof sheet.answerPdf === "string" ? sheet.answerPdf : "/docent-werkbladen/kpd08/docentantwoorden"} target="_blank" rel="noopener"><Printer />{"answerPdf" in sheet ? "Antwoordblad" : "Alle docentantwoorden"}</a>
            {"planPdf" in lesson && typeof lesson.planPdf === "string" && <a className="secondary-button" href={lesson.planPdf} target="_blank" rel="noopener"><Printer />Docentlesplan</a>}
          </details>
        </div>
      </>}
    </section>
  </TeacherWorkspaceFrame>;
}
