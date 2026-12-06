import { useId, type PointerEvent } from 'react';
import { researchWorkflow } from '../lib/research-workflow';
import type { Language } from '../lib/content';
import './research-workflow.css';

type StageId = typeof researchWorkflow.en.stages[number]['id'];

function pictogram(stage: StageId) {
  switch (stage) {
    case 'survey':
      return <>
        <path className="flow-ghost" d="M19 48H9V10h31v5M23 52H14V14h31v5"/>
        <path className="flow-paper" d="M19 18h25l8 8v29H19z"/><path d="M44 18v9h8"/>
        <path className="flow-signal" d="m23 31 1.8 2 3.2-4m-5 12 1.8 2 3.2-4"/>
        <path d="M32 32h12m-12 9h12m-20 8h13"/>
      </>;
    case 'interview':
      return <>
        <path className="flow-ghost" d="M12 12h33v7H23l-8 7v-7h-3z"/>
        <path className="flow-paper" d="M9 22h34v20H24l-8 7v-7H9z"/>
        <path className="flow-signal" d="M15 31h3l2-4 3 10 3-13 3 11 2-4h5"/>
        <path d="M35 46h9l7 6v-6h5V28h-9"/>
      </>;
    case 'insights':
      return <>
        <path className="flow-ghost" d="M9 48h46M12 15v31m16-28v28m16-28v28"/>
        <path d="m12 39 15-10 14 3 12-15"/><path className="flow-signal" d="m12 43 15-8 14 2 12-9"/>
        <g className="flow-paper"><circle cx="12" cy="39" r="2.7"/><circle cx="27" cy="29" r="2.7"/><circle cx="41" cy="32" r="2.7"/></g>
        <path className="flow-signal flow-spot" d="m53 13 4 4-4 4-4-4z"/>
      </>;
    case 'presentation':
      return <>
        <path className="flow-ghost" d="M14 9h39v29m-36-25h39v29"/>
        <path className="flow-paper" d="M8 16h41v28H8z"/><path d="M7 15h43M28 45v6m-10 5 10-5 11 5"/>
        <path className="flow-signal" d="M15 36v-4m6 4v-8m6 8V24"/><path d="M32 27h10m-10 6h7"/>
      </>;
  }
}

const largeLinks = ['M50 44H84l13-10h11l13 10h29', 'M150 44h34l13 10h11l13-10h29', 'M250 44h34l13-10h11l13 10h29'];
const smallLinks = ['M100 44h46l16-9h32l16 9h90', 'M300 44h48l28 20v84l-28 18h-48', 'M300 166h-50l-16 9h-33l-16-9h-85'];

function Connectors({ compact }: { compact?: boolean }) {
  return <svg className={`workflow-wires ${compact ? 'workflow-wires--compact' : 'workflow-wires--wide'}`}
    viewBox={compact ? '0 0 400 244' : '0 0 400 90'} preserveAspectRatio="none" fill="none" aria-hidden="true">
    {(compact ? smallLinks : largeLinks).map((d, index) => <g key={d} data-edge={index}>
      <path d={d} className="flow-trace" vectorEffect="non-scaling-stroke" />
      <path d={d} className="flow-pulse" vectorEffect="non-scaling-stroke" pathLength="100" />
    </g>)}
  </svg>;
}

export default function ResearchWorkflow({ lang }: { lang: Language }) {
  const { heading, label, sourceLabel, stages } = researchWorkflow[lang];
  const group = useId();
  function hover(event: PointerEvent<HTMLLabelElement>) {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const map = event.currentTarget.closest('fieldset')!;
    const radio = event.currentTarget.querySelector('input')!;
    const keyboardFocus = map.closest('.workflow-sheet')?.querySelector(':focus-visible');
    if (keyboardFocus && keyboardFocus !== radio) return;
    radio.checked = true;
    map.dataset.interacted = '';
  }
  return <section className="research-workflow" data-ui="research-workflow" aria-labelledby={`${group}-heading`}>
    <div className="workflow-sheet">
      <h3 id={`${group}-heading`}>{heading}</h3>
      <fieldset className="workflow-map" aria-label={label}
        onFocus={event => {event.currentTarget.dataset.interacted = '';}}
        onPointerLeave={event => {
          if (!event.currentTarget.matches(':focus-within')) delete event.currentTarget.dataset.interacted;
        }}
        onChange={event => {event.currentTarget.dataset.interacted = '';}}>
        <div className="workflow-grid">
          <Connectors/><Connectors compact/>
          {stages.map((stage, index) => <label className="workflow-node" data-stage={stage.id} key={stage.id} onPointerEnter={hover}>
            <input type="radio" name={group} value={stage.id} defaultChecked={index === 0} aria-controls={`${group}-${stage.id}`}/>
            <span className="workflow-symbol" aria-hidden="true">
              <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{pictogram(stage.id)}</svg>
            </span>
            <span className="workflow-node-label"><small aria-hidden="true">0{index + 1}</small><span>{stage.title}</span></span>
          </label>)}
        </div>
      </fieldset>
      <div className="workflow-reading">
        {stages.map(stage => <section id={`${group}-${stage.id}`} key={stage.id} data-reading={stage.id}
          className="workflow-detail" aria-labelledby={`${group}-${stage.id}-heading`}>
          <p className="workflow-agent">{stage.agent}</p>
          <h4 id={`${group}-${stage.id}-heading`}>{stage.output}</h4>
          <p className="workflow-description">{stage.description}</p>
          <a className="workflow-source" href={stage.url}>{sourceLabel}
            <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 13 12 4M4.5 4H12v7.5" />
            </svg>
          </a>
        </section>)}
      </div>
    </div>
  </section>;
}
