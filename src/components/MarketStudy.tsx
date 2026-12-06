import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import type { Language } from '../lib/content';
import './market-study.css';

type Result = [english: string, spanish: string, percent: number];
interface Question {
  label: [string, string];
  title: [string, string];
  measure: [string, string];
  results: Result[];
}

// The figures and the denominators are transcribed from Miguel's supplied study screenshot.
const questions: Question[] = [
  {
    label: ['Usage', 'Uso'],
    title: ['Where do shoppers turn to AI?', '¿Para qué compras se usa la IA?'],
    measure: ['Use AI for most purchases in this category', 'Usan IA en la mayoría de sus compras en esta categoría'],
    results: [['Electronics', 'Electrónica', 53], ['Travel', 'Viajes', 51], ['Entertainment', 'Ocio', 47], ['Health & wellness', 'Salud y bienestar', 46], ['Education', 'Educación', 45]],
  },
  {
    label: ['Trust', 'Confianza'],
    title: ['Where do shoppers trust AI answers?', '¿Dónde inspiran confianza las respuestas de la IA?'],
    measure: ['Gave AI answers one of the two highest confidence ratings', 'Dieron a las respuestas de la IA una de las dos notas de confianza más altas'],
    results: [['Personal care', 'Cuidado personal', 57], ['Entertainment', 'Ocio', 56], ['Fashion', 'Moda', 52], ['Real estate', 'Inmobiliaria', 40], ['Electronics', 'Electrónica', 32]],
  },
  {
    label: ['Barriers', 'Barreras'],
    title: ['What holds shoppers back?', '¿Qué frena a los compradores?'],
    measure: ['Cited this reason for distrusting AI', 'Mencionaron este motivo para desconfiar de la IA'],
    results: [['Accuracy concerns', 'Falta de precisión', 42], ['Human judgment', 'Preferencia por el criterio humano', 34], ['Data privacy', 'Privacidad de los datos', 31], ['Distrust of recommendations', 'Desconfianza en las recomendaciones', 27]],
  },
];

if (typeof window !== 'undefined') gsap.registerPlugin(Flip);

function motionAllowed() {
  return document.documentElement.dataset.motion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function MarketStudy({ lang }: { lang: Language }) {
  const es = lang === 'es';
  const l = es ? 1 : 0;
  const [view, setView] = useState(0);
  const [selected, setSelected] = useState(0);
  const [comparison, setComparison] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const graph = useRef<HTMLDivElement>(null);
  const agent = useRef<HTMLDetailsElement>(null);
  const previousBars = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const question = questions[view];
  const row = question.results[selected];
  const next = question.results[comparison ?? (selected === 0 ? 1 : 0)];
  const gap = Math.abs(row[2] - next[2]);
  const ahead = row[2] > next[2];
  const insight = es
    ? `${row[l]} registra un ${row[2]} %, ${gap} ${gap === 1 ? 'punto' : 'puntos'} por ${ahead ? 'encima' : 'debajo'} de ${next[l].toLocaleLowerCase('es')} (${next[2]} %).`
    : `${row[l]} comes in at ${row[2]}%, ${gap} percentage ${gap === 1 ? 'point' : 'points'} ${ahead ? 'above' : 'below'} ${next[l].toLowerCase()} (${next[2]}%).`;

  useEffect(() => { setReady(true); }, []);
  useLayoutEffect(() => {
    const host = graph.current;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const previous = previousBars.current;
    previousBars.current = null;
    if (!host || !motionAllowed()) return;
    const animation = previous
      ? Flip.from(previous, { targets: host.querySelectorAll('[data-flip-id]'), scale: true, duration: .48, ease: 'power2.inOut', prune: true })
      : gsap.fromTo(host.querySelectorAll('.study-fill, .study-compare-fill'), { scaleX: 0 }, {
        scaleX: 1, duration: .52, stagger: .045, ease: 'power3.out', clearProps: 'transform'
      });
    const finish = () => { animation.progress(1); };
    window.addEventListener('portfolio-motion-change', finish);
    reduce.addEventListener('change', finish);
    return () => {
      animation.kill();
      window.removeEventListener('portfolio-motion-change', finish);
      reduce.removeEventListener('change', finish);
    };
  }, [view, comparison]);

  function select(index: number) {
    setSelected(index);
    if (agent.current) agent.current.open = true;
  }

  function toggleComparison() {
    if (graph.current && motionAllowed()) {
      previousBars.current = Flip.getState(graph.current.querySelectorAll('[data-flip-id]'));
    }
    setComparison(comparison === null ? (selected === 0 ? 1 : 0) : null);
  }

  return <section className="market-study app-frame" data-ui="market-study" aria-labelledby="study-title">
    <header className="study-mast">
      <span className="study-led" aria-hidden="true"></span>
      <span>{es ? 'Estudio de ejemplo' : 'Demo study'}</span>
      <span className="study-sample">{es ? 'EE. UU. · 700 respuestas' : 'US · 700 responses'}</span>
    </header>
    <div className="study-surface">
      <div className="study-title-line"><h3 id="study-title">{es ? 'IA y compras' : 'AI & shopping'}</h3>
        <div className="study-kpi"><b>60<span>%</span></b><small>{es ? 'Usaron IA en el último año' : 'Used AI in the past year'}</small></div>
      </div>
      <fieldset className="study-filters" disabled={!ready}>
        <legend className="study-sr">{es ? 'Pregunta del estudio' : 'Study question'}</legend>
        {questions.map((q, i) => <label key={q.label[0]}><input type="radio" name="study-view" value={i} checked={view === i}
          onChange={() => { setView(i); setSelected(0); setComparison(null); }}/><span>{q.label[l]}</span></label>)}
      </fieldset>
      <div className="study-plot" ref={graph}>
        <h4>{question.title[l]}</h4>
        <p>{question.measure[l]}</p>
        {comparison === null ? <div className="study-rows" role="group" aria-label={es ? 'Explorar resultados' : 'Explore results'}>
          {question.results.map(([en, spanish, percent], i) => <button key={en} type="button" disabled={!ready} aria-pressed={i === selected} onClick={() => select(i)}>
            <span className="study-name">{es ? spanish : en}</span>
            <span className="study-track" data-flip-id={en} aria-hidden="true"><span className="study-fill" style={{ width: percent + '%' }}></span></span>
            <strong>{percent}%</strong>
          </button>)}
        </div> : <div className="study-comparison">
          <div className="study-difference"><strong>{gap}<small> pp</small></strong><span>{es ? 'de diferencia' : 'difference'}</span></div>
          <div className="study-pair" aria-label={es ? 'Comparación de porcentajes' : 'Percentage comparison'}>
            {[row, next].map(result => <div key={result[0]}>
              <span>{result[l]}</span><b>{result[2]}%</b>
              <i data-flip-id={result[0]} aria-hidden="true"><i className="study-compare-fill" style={{width: result[2] + '%'}}></i></i>
            </div>)}
          </div>
          <label className="study-compare-choice">{es ? 'Comparar con' : 'Compare with'}
            <select value={comparison} onChange={event => setComparison(Number(event.target.value))}>
              {question.results.map((result, i) => i !== selected && <option key={result[0]} value={i}>{result[l]}</option>)}
            </select>
          </label>
        </div>}
        <button className="study-mode" type="button" disabled={!ready} aria-pressed={comparison !== null}
          onClick={toggleComparison}>
          {comparison === null ? (es ? 'Comparar resultados' : 'Compare results') : (es ? 'Volver a la gráfica' : 'Back to chart')}
          <span aria-hidden="true">{comparison === null ? '⇄' : '↶'}</span>
        </button>
      </div>
    </div>
    <details className="study-agent" ref={agent} open>
      <summary><span className="agent-glyph" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>{es ? 'Agente de insights' : 'Insights Agent'}</span><b aria-hidden="true">⌄</b>
      </summary>
      <p aria-live="polite" aria-atomic="true">{insight}</p>
    </details>
  </section>;
}
