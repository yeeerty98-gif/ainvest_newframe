import { useEffect, useRef, useState } from 'react';
import type { Page } from '../../BrowserTabs';
import { ANSWER_CHARACTER_INTERVAL, ANSWER_FADE_DURATION, type Message } from './AimeChatPanel';

import type { DemoQuestion } from '../toolDemo';

type SceneOptions = {
  isTool: boolean;
  prepareResponse: (question: DemoQuestion) => {answer: string; apply: () => void} | undefined;
};

/** Demo conversation flow. Replace the simulated response in this file when implementing Aime. */
export function useAimeDemo(openPage: (page: Page) => void, scene: SceneOptions) {
  const [messages, setMessages] = useState<Message[]>([]);
  const openPageRef = useRef(openPage);
  openPageRef.current = openPage;
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  function submit(message: Pick<Message, 'text' | 'files' | 'mode'>) {
    const id = `aime-${crypto.randomUUID()}`;
    const response = scene.isTool ? scene.prepareResponse(message) : undefined;
    if (scene.isTool && !response) {
      setMessages(current => [...current, {...message, id, workflow: 'default'}]);
      return;
    }

    const label = message.text.split('\n')[0].trim().slice(0, 36) || message.files[0] || 'Aime';
    const answer = response?.answer ?? '我已收到你的问题。可以通过看板整理相关信息，下面是演示入口。';
    const page: Page = {id, label, content: {...message, answer}};
    setMessages(current => [...current, {...message, id, stage: 0}]);

    [1, 2].forEach(stage => {
      timers.current.push(window.setTimeout(() => {
        setMessages(current => current.map(entry => entry.id === id ? {...entry, stage} : entry));
      }, stage * 2000));
    });

    timers.current.push(window.setTimeout(() => {
      setMessages(current => current.map(entry =>
        entry.id === id ? {...entry, answer, answerStartedAt: Date.now()} : entry
      ));
      const duration = (Array.from(answer).length - 1) * ANSWER_CHARACTER_INTERVAL + ANSWER_FADE_DURATION;
      timers.current.push(window.setTimeout(() => {
        if (response) {
          response.apply();
        } else {
          setMessages(current => current.map(entry => entry.id === id ? {...entry, page} : entry));
          openPageRef.current(page);
        }
      }, duration));
    }, 6000));
  }

  function renamePage(id: string, label: string) {
    setMessages(current => current.map(message =>
      message.page?.id === id ? {...message, page: {...message.page, label}} : message
    ));
  }

  return {messages, submit, renamePage};
}
