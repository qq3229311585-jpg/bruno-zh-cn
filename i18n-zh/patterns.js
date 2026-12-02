// 带数量的拼接文字。
const PATTERNS = [
  [/^(\d+) requests? in collection$/, (m) => `集合中有 ${m[1]} 个请求`],
  [/^(\d+) out of (\d+) requests in the collection loaded$/, (m) => `已加载集合中 ${m[2]} 个请求里的 ${m[1]} 个`],
  [/^(\d+) environments?$/, (m) => `${m[1]} 个环境`],
  [/^(\d+) requests?$/, (m) => `${m[1]} 个请求`]
];

export const translatePattern = (text) => {
  for (const [pattern, format] of PATTERNS) {
    const match = text.match(pattern);
    if (match) return format(match);
  }
  return null;
};

// React 把复数的 “s” 渲染成单独的文本节点，名词译成中文后要清掉它。
const COUNTED_NOUNS = new Set(['个集合环境', '个全局环境']);

export const isPluralSuffix = (node) =>
  node.nodeValue === 's' && COUNTED_NOUNS.has(node.previousSibling?.nodeValue?.trim());
