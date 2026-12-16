import type { ToolPageProps } from '../toolDemo';
import './news.css';

export function NewsPage({scenario, interaction}: ToolPageProps) {
  return <div className="news-demo">
    <div className="news-demo-header">
      <h1>News</h1><span>演示</span>
    </div>
    <p className="news-demo-subtitle">{scenario === 'summary' ? '资讯摘要' : '重点追踪'}</p>
    {interaction?.scenario === scenario && <div className="news-demo-result" role="status">
      <strong>{scenario === 'summary' ? '摘要视图' : '追踪视图'}</strong>
      <p>{interaction.question}</p>
      <small>{scenario === 'summary' ? '相关资讯摘要将在这里展示。' : '相关动态将在这里持续展示。'}</small>
    </div>}
  </div>;
}
