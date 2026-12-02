import dictMain from './dict';
import dictAll from './dict-all';
import { translatePattern, isPluralSuffix } from './patterns';

const dict = { ...dictAll, ...dictMain };

const ATTRS = ['placeholder', 'title', 'aria-label'];

// 这些区域显示的是用户自己的内容（代码、名称、响应数据），整块不翻译。
const USER_CONTENT = [
  '.CodeMirror',
  '[contenteditable]',
  '.ProseMirror',
  'textarea',
  'pre',
  'code',
  // 只跳过表格内容，表头照常翻译。快捷键页的表格是固定界面文字。
  'tbody td:not(.tables-container td)',
  '.markdown-body',
  '.collection-name',
  '.collection-path',
  '.collection-remote',
  '.item-name',
  '.folder-name',
  '.request-name',
  '.env-name',
  '.environment-name',
  '.breadcrumbs',
  '.breadcrumb-container'
].join(',');

// 工作区名称通常是用户起的，只翻译内置的默认名称。
const WORKSPACE_NAMES = '.workspace-name,.workspace-item';
const BUILTIN_WORKSPACE_NAMES = new Set([
  'Default Workspace',
  'My Workspace',
  'Create workspace',
  'Open workspace',
  'Import workspace',
  'Manage workspaces'
]);

// 内置页面的标签带 special-tab-icon；文件夹标签显示的是用户起的名字。
const isUserTabName = (element) => {
  const tabName = element.closest('.tab-name');
  if (!tabName) return false;
  const icon = tabName.previousElementSibling;
  return !icon || !icon.classList.contains('special-tab-icon') || icon.classList.contains('tabler-icon-folder');
};

// 响应面板里的 Headers 不是请求头；时间线里两种都会出现，用中性的“标头”。
const headersLabel = (element) => {
  if (!element.closest('.response-pane')) return dict.Headers;
  return element.closest('[role="tab"]') ? '响应头' : '标头';
};

const translate = (raw, element) => {
  if (!raw) return null;
  const key = raw.trim();
  if (!key) return null;
  if (!Object.prototype.hasOwnProperty.call(dict, key)) {
    const matched = translatePattern(key);
    return matched === null ? null : raw.replace(key, () => matched);
  }
  if (element && element.closest(WORKSPACE_NAMES) && !BUILTIN_WORKSPACE_NAMES.has(key)) return null;
  const value = key === 'Headers' && element ? headersLabel(element) : dict[key];
  return value === key ? null : raw.replace(key, () => value);
};

const translateText = (node) => {
  const parent = node.parentElement;
  if (!parent || parent.closest(USER_CONTENT) || isUserTabName(parent)) return;
  if (isPluralSuffix(node)) {
    node.nodeValue = '';
    return;
  }
  const next = translate(node.nodeValue, parent);
  if (next !== null) node.nodeValue = next;
};

const translateAttr = (element, name) => {
  // 输入框的提示文字需要翻译，所以 textarea 自身的属性不跳过。
  const scope = element.tagName === 'TEXTAREA' ? element.parentElement : element;
  if (scope && scope.closest(USER_CONTENT)) return;
  const next = translate(element.getAttribute(name), element);
  if (next !== null) element.setAttribute(name, next);
};

const translateTree = (root) => {
  if (root.nodeType === Node.TEXT_NODE) {
    translateText(root);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let node = root;
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      translateText(node);
    } else {
      ATTRS.forEach((name) => node.hasAttribute(name) && translateAttr(node, name));
    }
    node = walker.nextNode();
  }
};

const start = () => {
  document.documentElement.lang = 'zh-CN';
  new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.type === 'childList') m.addedNodes.forEach(translateTree);
      else if (m.type === 'characterData') translateText(m.target);
      else translateAttr(m.target, m.attributeName);
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS
  });
  translateTree(document.body);
};

if (typeof document !== 'undefined') {
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
}
