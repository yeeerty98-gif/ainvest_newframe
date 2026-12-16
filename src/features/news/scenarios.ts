/** 示例场景与演示回复，可由 News 负责人替换。 */
export const newsScenarios = [
  {id: 'summary', label: '资讯摘要', answer: '我会围绕你的问题整理新闻摘要，并在 News 页面展示摘要视图。'},
  {id: 'follow', label: '重点追踪', answer: '我会围绕你的问题追踪相关动态，并在 News 页面展示追踪视图。'},
] as const;

export type NewsScenario = typeof newsScenarios[number]['id'];
export type NewsInteraction = {scenario: NewsScenario; question: string};
