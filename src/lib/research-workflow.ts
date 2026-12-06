import type { Language } from './content';

type StageId = 'survey' | 'interview' | 'insights' | 'presentation';

interface ResearchStage {
  id: StageId;
  title: string;
  agent: string;
  output: string;
  description: string;
  url: string;
}

interface Workflow {
  heading: string;
  label: string;
  sourceLabel: string;
  stages: ResearchStage[];
}

export const researchWorkflow: Record<Language, Workflow> = {
  en: {
    heading: 'From question to findings',
    label: 'Stages of a Zinklar study',
    sourceLabel: 'See how it works at Zinklar',
    stages: [
      {
        id: 'survey',
        title: 'Design the survey',
        agent: 'Survey Agent',
        output: 'Questionnaire ready to launch',
        description: 'We start with a research brief. The Survey Agent proposes KPIs, drafts questions and sets up routing, quotas and screening. The researcher reviews the questionnaire before launch.',
        url: 'https://www.zinklar.com/agents/survey/',
      },
      {
        id: 'interview',
        title: 'Run fieldwork',
        agent: 'Interviewer Agent',
        output: 'Verified responses',
        description: 'Real consumers answer the survey. The Interviewer Agent follows up on open answers by text or voice to understand why. Zinklar Sentinel checks response quality before, during and after each interview.',
        url: 'https://www.zinklar.com/agents/interviewer/',
      },
      {
        id: 'insights',
        title: 'Explore the results',
        agent: 'Insights Agent',
        output: 'Results dashboard and insights',
        description: 'Ask a question in the results dashboard to explore segments, cross-tabs or patterns. The Insights Agent plans the analysis and explains what it finds. A separate statistical engine computes the numbers behind the charts.',
        url: 'https://www.zinklar.com/agents/insights/',
      },
      {
        id: 'presentation',
        title: 'Share the findings',
        agent: 'Presentation Agent',
        output: 'Presentation based on the study',
        description: 'The Presentation Agent turns the analysis into a deck with charts, methodology and conclusions. Researchers can refine it by asking for changes and present it inside Zinklar.',
        url: 'https://www.zinklar.com/agents/presentation/',
      },
    ],
  },
  es: {
    heading: 'De la pregunta a los resultados',
    label: 'Etapas de un estudio en Zinklar',
    sourceLabel: 'Ver cómo funciona en Zinklar',
    stages: [
      {
        id: 'survey',
        title: 'Diseñar la encuesta',
        agent: 'Survey Agent',
        output: 'Cuestionario listo para lanzar',
        description: 'Partimos de un brief de investigación. Survey Agent propone indicadores, redacta las preguntas y configura los saltos, las cuotas y las preguntas de filtro. El equipo investigador revisa la encuesta antes de lanzarla.',
        url: 'https://www.zinklar.com/agents/survey/',
      },
      {
        id: 'interview',
        title: 'Recoger respuestas',
        agent: 'Interviewer Agent',
        output: 'Respuestas verificadas',
        description: 'Personas reales responden a la encuesta. Interviewer Agent hace repreguntas por texto o voz para profundizar en las respuestas abiertas. Zinklar Sentinel comprueba su calidad antes, durante y después de cada entrevista.',
        url: 'https://www.zinklar.com/agents/interviewer/',
      },
      {
        id: 'insights',
        title: 'Explorar los resultados',
        agent: 'Insights Agent',
        output: 'Dashboard de resultados e insights',
        description: 'En el dashboard puedes preguntar por segmentos, cruces de datos o patrones. Insights Agent planifica el análisis y explica los hallazgos. Un motor estadístico independiente calcula las cifras que aparecen en los gráficos.',
        url: 'https://www.zinklar.com/agents/insights/',
      },
      {
        id: 'presentation',
        title: 'Compartir los hallazgos',
        agent: 'Presentation Agent',
        output: 'Presentación basada en el estudio',
        description: 'Presentation Agent convierte el análisis en una presentación con gráficos, metodología y conclusiones. El equipo investigador puede pedir cambios y presentarla desde Zinklar.',
        url: 'https://www.zinklar.com/agents/presentation/',
      },
    ],
  },
};
