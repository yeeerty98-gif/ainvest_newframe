import type { ToolDemo } from '../toolDemo';
import { NewsPage } from './NewsPage';
import { newsScenarios } from './scenarios';

export default {
  id: 'news',
  Page: NewsPage,
  scenes: newsScenarios,
  respond: (scene, question) => {
    const selected = newsScenarios.find(item => item.id === scene) ?? newsScenarios[0];
    return {
      answer: selected.answer,
      interaction: {scenario: selected.id, question: question.text || question.files.join(', ')},
    };
  },
} satisfies ToolDemo;
