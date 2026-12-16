import type { ToolDemo, ToolPageProps } from './toolDemo';

const demos = Object.values(import.meta.glob<ToolDemo>('./*/demo.ts', {
  eager: true,
  import: 'default',
}));

export function getToolDemo(id: string | undefined) {
  return demos.find(demo => demo.id === id);
}

export function ToolPage({id, ...props}: {id: string} & ToolPageProps) {
  const demo = getToolDemo(id);
  return demo ? <demo.Page {...props}/> : null;
}
