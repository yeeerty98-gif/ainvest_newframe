import { useState } from 'react';
import type { Page } from '../../BrowserTabs';
import { getToolDemo } from '../ToolPage';
import type { DemoInteraction, DemoQuestion } from '../toolDemo';

type ActiveTab = { id: number; page?: Page } | undefined;

export function useToolScenes(active: ActiveTab) {
  const [scenes, setScenes] = useState<Record<number, string>>({});
  const [interactions, setInteractions] = useState<Record<number, DemoInteraction>>({});
  const demo = !active?.page?.content ? getToolDemo(active?.page?.id) : undefined;
  const scene = active && demo
    ? demo.scenes.find(item => item.id === scenes[active.id]) ?? demo.scenes[0]
    : undefined;
  const choices = demo?.scenes ?? [{id: 'general', label: '通用'}];

  function chooseScene(id: string) {
    if (active && demo?.scenes.some(item => item.id === id)) {
      setScenes(current => ({...current, [active.id]: id}));
    }
  }

  function prepareResponse(question: DemoQuestion) {
    if (!active || !demo || !scene || !demo.respond) return undefined;
    const result = demo.respond(scene.id, question);
    const tabId = active.id;
    return {
      answer: result.answer,
      apply: () => {
        if (result.interaction) {
          setInteractions(current => ({...current, [tabId]: result.interaction!}));
        }
      },
    };
  }

  return {
    isTool: Boolean(demo),
    choices,
    sceneId: scene?.id ?? 'general',
    sceneLabel: scene?.label ?? '通用',
    interaction: active ? interactions[active.id] : undefined,
    chooseScene,
    prepareResponse,
  };
}
