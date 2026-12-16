import type { ComponentType } from 'react';

export type DemoQuestion = { text: string; files: string[]; mode: string };
export type DemoInteraction = { scenario: string; question: string };
export type ToolScene = { id: string; label: string };
export type ToolPageProps = { scenario: string; interaction?: DemoInteraction };

export type ToolDemo = {
  id: string;
  Page: ComponentType<ToolPageProps>;
  scenes: readonly ToolScene[];
  /** Return a demo answer and, optionally, data for the same tab's page. */
  respond?: (scene: string, question: DemoQuestion) => {
    answer: string;
    interaction?: DemoInteraction;
  };
};
