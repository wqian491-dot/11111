const SEARCH_TRIGGER_PATTERN =
  /今天|现在|当前|日期|时间|星期|周几|几点|查资料|搜索|联网|最新|新闻|热搜|天气|汇率/i;

export interface SearchSnippet {
  title: string;
  snippet: string;
  url: string;
}

export interface RealtimeContextResult {
  contextText: string;
  usedSearch: boolean;
  sources: SearchSnippet[];
}

const stripHtml = (value: string) =>
  value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

const shouldUseSearch = (message: string) => SEARCH_TRIGGER_PATTERN.test(message);

const buildTimeContext = () => {
  const now = new Date();
  const weekday = now.toLocaleDateString('zh-CN', { weekday: 'long' });
  const dateText = now.toLocaleDateString('zh-CN');
  const timeText = now.toLocaleTimeString('zh-CN', { hour12: false });

  return `当前服务器时间：${dateText} ${timeText}，${weekday}。`;
};

const fetchDuckDuckGoSnippets = async (query: string): Promise<SearchSnippet[]> => {
  const response = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, {
    method: 'GET',
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
    },
  });

  if (!response.ok) {
    throw new Error(`联网搜索失败: ${response.status}`);
  }

  const html = await response.text();
  const resultPattern =
    /<a[^>]*class="[^"]*result__a[^"]*"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]*class="[^"]*result__snippet[^"]*"[^>]*>|<div[^>]*class="[^"]*result__snippet[^"]*"[^>]*>)([\s\S]*?)(?:<\/a>|<\/div>)/gi;

  const snippets: SearchSnippet[] = [];
  let match: RegExpExecArray | null;

  while ((match = resultPattern.exec(html)) && snippets.length < 5) {
    const [, url, rawTitle, rawSnippet] = match;
    snippets.push({
      title: stripHtml(rawTitle),
      snippet: stripHtml(rawSnippet),
      url,
    });
  }

  return snippets;
};

export const buildRealtimeContext = async (message: string): Promise<RealtimeContextResult> => {
  const contexts: string[] = [buildTimeContext()];
  let usedSearch = false;
  let sources: SearchSnippet[] = [];

  if (!shouldUseSearch(message)) {
    return {
      contextText: contexts.join('\n'),
      usedSearch,
      sources,
    };
  }

  try {
    sources = await fetchDuckDuckGoSnippets(message);
    if (sources.length > 0) {
      usedSearch = true;
      contexts.push(
        '以下是联网检索到的参考资料：',
        ...sources.map(
          (item, index) =>
            `${index + 1}. ${item.title}\n摘要：${item.snippet}\n链接：${item.url}`,
        ),
      );
    }
  } catch (error) {
    contexts.push(
      `联网搜索未成功完成：${error instanceof Error ? error.message : '未知错误'}。`,
    );
  }

  return {
    contextText: contexts.join('\n'),
    usedSearch,
    sources,
  };
};
