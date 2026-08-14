/**
 * dsh-user-message-nav — DeepSeek Harness 用户消息导航栏插件
 *
 * 本文件是动态 Cordis 插件的「客户端半」源码（cordis_define 的 code.client 字段）。
 * 它是一个 async 函数体：运行时会把它包进 `async () => { ... }` 执行，
 * 返回值即插件对象。文件中出现的 React / styles / ctx 等符号由 DSH 客户端运行时注入，
 * 不要在任何模块顶层 import/require 它们。
 *
 * 安装方式见 README.md。
 */

const NAV_CSS = `
@keyframes dsh-msg-nav-in {
  from { opacity: 0; transform: translateX(8px); }
  to { opacity: 1; transform: none; }
}
@keyframes dsh-msg-nav-flash-out {
  0% { outline-color: var(--dsw-alias-brand-primary); }
  100% { outline-color: transparent; }
}
.dsh-msg-nav-host {
  position: fixed;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 60;
  pointer-events: auto;
}
.dsh-msg-nav-panel {
  width: 288px;
  max-height: 600px;
  max-height: min(64vh, 600px);
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-base);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 94%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.18);
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 1.45;
  animation: dsh-msg-nav-in 0.16s ease-out;
}
.dsh-msg-nav-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
  flex: none;
  min-width: 0;
}
.dsh-msg-nav-header-icon {
  flex: none;
  color: var(--dsw-alias-brand-primary);
}
.dsh-msg-nav-title {
  font-size: 13px;
  font-weight: 600;
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dsh-msg-nav-count {
  flex: none;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  padding: 1px 8px;
  border-radius: 9px;
  background: rgba(128, 128, 128, 0.14);
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 12%, transparent);
  font-variant-numeric: tabular-nums;
}
.dsh-msg-nav-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dsh-msg-nav-list::-webkit-scrollbar {
  width: 6px;
}
.dsh-msg-nav-list::-webkit-scrollbar-thumb {
  background: rgba(128, 128, 128, 0.25);
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 25%, transparent);
  border-radius: 3px;
}
.dsh-msg-nav-list::-webkit-scrollbar-thumb:hover {
  background: rgba(128, 128, 128, 0.4);
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 40%, transparent);
}
.dsh-msg-nav-more {
  flex: none;
  margin: 2px 2px 4px;
  padding: 5px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  text-align: center;
}
.dsh-msg-nav-more:hover {
  background: rgba(128, 128, 128, 0.1);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-msg-nav-more:disabled {
  opacity: 0.6;
  cursor: default;
}
.dsh-msg-nav-item {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 5px 8px;
  cursor: pointer;
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  font-size: 12px;
}
.dsh-msg-nav-item:hover {
  background: rgba(128, 128, 128, 0.1);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.dsh-msg-nav-active {
  background: rgba(77, 118, 255, 0.1);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary);
}
.dsh-msg-nav-index {
  flex: none;
  min-width: 18px;
  height: 17px;
  padding: 0 4px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(128, 128, 128, 0.14);
  background: color-mix(in srgb, var(--dsw-alias-label-secondary) 14%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  margin-top: 1px;
}
.dsh-msg-nav-active .dsh-msg-nav-index {
  background: rgba(77, 118, 255, 0.16);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.dsh-msg-nav-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.dsh-msg-nav-time {
  font-size: 10px;
  color: var(--dsw-alias-label-secondary);
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}
.dsh-msg-nav-preview {
  font-size: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  white-space: normal;
  word-break: break-word;
  color: var(--dsw-alias-label-primary);
  opacity: 0.8;
}
.dsh-msg-nav-item:hover .dsh-msg-nav-preview {
  opacity: 1;
}
.dsh-msg-nav-toolbar {
  flex: none;
  display: flex;
  gap: 4px;
  padding: 6px;
  border-top: 1px solid var(--dsw-alias-border-l1);
}
.dsh-msg-nav-tool {
  flex: 1;
  height: 26px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-family: inherit;
  font-size: 11px;
  cursor: pointer;
  padding: 0 4px;
  white-space: nowrap;
}
.dsh-msg-nav-tool:hover {
  background: rgba(128, 128, 128, 0.1);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-msg-nav-tool:disabled {
  opacity: 0.45;
  cursor: default;
}
.dsh-msg-nav-status {
  flex: none;
  padding: 6px 12px;
  font-size: 11px;
  color: var(--dsw-alias-label-secondary);
  border-top: 1px solid var(--dsw-alias-border-l1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 26px;
}
.dsh-msg-nav-empty {
  padding: 20px 14px;
  text-align: center;
  color: var(--dsw-alias-label-secondary);
}
.dsh-msg-nav-pill {
  position: relative;
  display: flex;
  align-items: center;
  gap: 7px;
  height: 38px;
  padding: 0 14px;
  border-radius: 19px;
  background: var(--dsw-alias-bg-base);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 94%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--dsw-alias-border-l1);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
  animation: dsh-msg-nav-in 0.16s ease-out;
}
.dsh-msg-nav-pill:hover {
  color: var(--dsw-alias-label-primary);
  border-color: var(--dsw-alias-border-l2);
}
.dsh-msg-nav-pill-icon {
  flex: none;
  display: inline-flex;
}
.dsh-msg-nav-pill-label {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}
.dsh-msg-nav-pill-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--dsw-alias-brand-primary);
  color: #fff;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  border: 2px solid var(--dsw-alias-bg-base);
}
.dsh-msg-nav-flash {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
  border-radius: 12px;
  animation: dsh-msg-nav-flash-out 1.2s ease-out forwards;
}
`;

function IconChat({ className }) {
  return React.createElement('svg', {
    className: className !== undefined ? className : '',
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true
  }, React.createElement('path', { d: 'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z' }));
}

function previewOf(content) {
  const parts = [];
  if (Array.isArray(content)) {
    for (const block of content) {
      if (block === null || typeof block !== 'object') continue;
      if (block.type === 'text' && typeof block.text === 'string') parts.push(block.text);
      else if (typeof block.type === 'string') parts.push('[' + block.type + ']');
    }
  }
  let text = parts.join(' ').replace(/\s+/g, ' ').trim();
  if (text.length > 140) text = text.slice(0, 140) + '…';
  return text.length > 0 ? text : '(空消息)';
}

function fmtTime(t) {
  if (typeof t !== 'number' || !isFinite(t)) return '';
  const d = new Date(t);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return hh + ':' + mm;
}

function findPort(row) {
  const direct = row.closest('[data-conversation-scroll]');
  if (direct !== null) return direct;
  let el = row.parentElement;
  while (el !== null) {
    if (el.scrollHeight > el.clientHeight + 1) return el;
    el = el.parentElement;
  }
  return null;
}

function UserMessageNav({ sessions }) {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState([]);
  const [activeKey, setActiveKey] = React.useState(null);
  const [status, setStatus] = React.useState('');
  const [hasMore, setHasMore] = React.useState(false);
  const [loadingOlder, setLoadingOlder] = React.useState(false);
  const itemsRef = React.useRef([]);
  const activeKeyRef = React.useRef(null);
  const flashRef = React.useRef(null);
  const sigRef = React.useRef('');
  const listRef = React.useRef(null);
  const listStickRef = React.useRef(true);
  const sessionRef = React.useRef(null);
  const animRef = React.useRef(null);

  React.useEffect(() => {
    if (sessions === undefined) return;
    let sessionId = undefined;
    let unsubSession = undefined;

    const buildItems = () => {
      if (sessionId === undefined) return;
      const current = sessions.list.getSnapshot().current;
      if (current !== sessionId) return;
      const binding = sessions.binding(sessionId);
      if (binding === undefined) return;
      const snapshot = binding.session.getSnapshot();
      const chat = snapshot.chat;
      const out = [];
      let sig = '';
      if (chat !== undefined && chat.nodes !== undefined && chat.order !== undefined) {
        const order = chat.order;
        for (let i = 0; i < order.length; i++) {
          const node = chat.nodes.get(order[i]);
          if (node === undefined || node.data === undefined) continue;
          if (node.kind !== 'user' && node.kind !== 'steering') continue;
          const data = node.data;
          sig += node.key + ':' + data.seq + ';';
          out.push({ key: node.key, seq: data.seq, time: data.time, preview: previewOf(data.content) });
        }
      }
      if (sig !== sigRef.current) {
        sigRef.current = sig;
        itemsRef.current = out;
        setItems(out);
      }
      setHasMore(snapshot.hasMore === true);
      setLoadingOlder(snapshot.loadingOlder === true);
    };

    const attach = () => {
      const current = sessions.list.getSnapshot().current;
      if (current === sessionId && unsubSession !== undefined) return;
      if (unsubSession !== undefined) { unsubSession(); unsubSession = undefined; }
      if (sessionId !== current) {
        setActiveKey(null);
        activeKeyRef.current = null;
        setStatus('');
      }
      sessionId = current;
      if (sessionId === undefined) {
        sigRef.current = '';
        itemsRef.current = [];
        sessionRef.current = undefined;
        setItems([]);
        setHasMore(false);
        setLoadingOlder(false);
        return;
      }
      const binding = sessions.binding(sessionId);
      if (binding === undefined) return;
      sessionRef.current = binding.session;
      buildItems();
      unsubSession = binding.session.subscribe(buildItems);
    };

    attach();
    const unsubList = sessions.list.subscribe(attach);
    return () => {
      if (unsubList !== undefined) unsubList();
      if (unsubSession !== undefined) unsubSession();
      sessionRef.current = undefined;
      if (flashRef.current != null) {
        flashRef.current.classList.remove('dsh-msg-nav-flash');
        flashRef.current = undefined;
      }
    };
  }, [sessions]);

  React.useEffect(() => {
    const onScroll = (e) => {
      const port = e.target;
      if (port === null || typeof port.getAttribute !== 'function') return;
      if (port.getAttribute('data-conversation-scroll') === null) return;
      const current = itemsRef.current;
      if (current.length === 0) return;
      const keys = new Set();
      for (const item of current) keys.add(item.key);
      const rows = document.querySelectorAll('[data-chat-anchor-key]');
      if (rows.length === 0) return;
      const threshold = port.getBoundingClientRect().top + 120;
      let found = null;
      for (const row of rows) {
        if (row.getBoundingClientRect().top > threshold) break;
        const key = row.getAttribute('data-chat-anchor-key');
        if (key !== null && keys.has(key)) found = key;
      }
      if (found !== null && found !== activeKeyRef.current) {
        activeKeyRef.current = found;
        setActiveKey(found);
      }
    };
    document.addEventListener('scroll', onScroll, true);
    return () => document.removeEventListener('scroll', onScroll, true);
  }, []);

  React.useEffect(() => {
    const el = listRef.current;
    if (el !== null && open && listStickRef.current) el.scrollTop = el.scrollHeight;
  }, [items, open]);

  React.useEffect(() => {
    return () => {
      if (animRef.current !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(animRef.current);
      animRef.current = null;
    };
  }, []);

  const onListScroll = () => {
    const el = listRef.current;
    if (el === null) return;
    listStickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
  };

  const animateScroll = (port, targetTop) => {
    const start = port.scrollTop;
    const delta = targetTop - start;
    if (delta === 0) return;
    if (typeof requestAnimationFrame !== 'function' || typeof cancelAnimationFrame !== 'function') {
      port.scrollTop = targetTop;
      return;
    }
    if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    const duration = 420;
    const t0 = Date.now();
    const step = () => {
      const p = Math.min(1, (Date.now() - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      port.scrollTop = start + delta * eased;
      if (p < 1) animRef.current = requestAnimationFrame(step);
      else animRef.current = null;
    };
    animRef.current = requestAnimationFrame(step);
  };

  const jumpTo = (item, idx) => {
    try {
      let row = null;
      const rows = document.querySelectorAll('[data-chat-anchor-key]');
      for (const el of rows) {
        if (el.getAttribute('data-chat-anchor-key') === item.key) { row = el; break; }
      }
      if (row === null) {
        setStatus(hasMore ? '#' + (idx + 1) + ' 未加载，请先点「加载更早消息」' : '未找到 #' + (idx + 1) + ' 对应消息行');
        return;
      }
      setActiveKey(item.key);
      activeKeyRef.current = item.key;
      if (flashRef.current != null) flashRef.current.classList.remove('dsh-msg-nav-flash');
      flashRef.current = row;
      void row.offsetWidth;
      row.classList.add('dsh-msg-nav-flash');
      const port = findPort(row);
      if (port !== null) {
        const top = row.getBoundingClientRect().top - port.getBoundingClientRect().top;
        animateScroll(port, port.scrollTop + top - 96);
      } else {
        row.scrollIntoView({ block: 'start' });
      }
      setStatus('已定位到 #' + (idx + 1));
    } catch (err) {
      setStatus('跳转出错: ' + String(err && err.message !== undefined ? err.message : err));
    }
  };

  const loadOlder = async () => {
    const session = sessionRef.current;
    if (session === undefined || session === null) return;
    listStickRef.current = false;
    setStatus('正在加载更早消息…');
    try {
      await session.loadOlder();
      setStatus('已加载更早消息');
    } catch (err) {
      setStatus('加载失败: ' + String(err && err.message !== undefined ? err.message : err));
    }
  };

  const jumpPrev = () => {
    if (items.length === 0) return;
    let ref = items.length - 1;
    const ai = items.findIndex((it) => it.key === activeKey);
    if (ai !== -1) ref = ai;
    const target = ref - 1;
    if (target < 0) { setStatus('已是第一条消息'); return; }
    jumpTo(items[target], target);
  };

  const jumpNext = () => {
    if (items.length === 0) return;
    const ai = items.findIndex((it) => it.key === activeKey);
    if (ai === -1 || ai >= items.length - 1) { setStatus('已是最新消息'); return; }
    jumpTo(items[ai + 1], ai + 1);
  };

  const jumpLatest = () => {
    if (items.length === 0) return;
    jumpTo(items[items.length - 1], items.length - 1);
  };

  const pill = React.createElement('button', {
    type: 'button',
    className: 'dsh-msg-nav-pill',
    onClick: () => setOpen(true),
    title: '消息导航（悬停展开）',
    'aria-label': '消息导航，共 ' + items.length + ' 条用户消息，悬停展开',
    'aria-expanded': false
  },
    React.createElement('span', { className: 'dsh-msg-nav-pill-icon' }, React.createElement(IconChat, {})),
    React.createElement('span', { className: 'dsh-msg-nav-pill-label' }, '消息'),
    items.length > 0 ? React.createElement('span', { className: 'dsh-msg-nav-pill-badge' }, String(items.length)) : null
  );

  const panel = React.createElement('div', { className: 'dsh-msg-nav-panel' },
    React.createElement('div', { className: 'dsh-msg-nav-header' },
      React.createElement(IconChat, { className: 'dsh-msg-nav-header-icon' }),
      React.createElement('span', { className: 'dsh-msg-nav-title' }, '消息导航'),
      items.length > 0 ? React.createElement('span', { className: 'dsh-msg-nav-count' }, items.length + ' 条') : null
    ),
    items.length === 0
      ? React.createElement('div', { className: 'dsh-msg-nav-empty' }, '暂无用户消息')
      : React.createElement('div', {
          ref: listRef,
          className: 'dsh-msg-nav-list',
          onScroll: onListScroll
        },
          hasMore ? React.createElement('button', {
            type: 'button',
            className: 'dsh-msg-nav-more',
            onClick: loadOlder,
            disabled: loadingOlder,
            title: '加载会话中更早的消息'
          }, loadingOlder ? '正在加载更早消息…' : '加载更早消息') : null,
          items.map((item, idx) => {
            const active = item.key === activeKey;
            return React.createElement('button', {
              type: 'button',
              key: item.key,
              className: 'dsh-msg-nav-item' + (active ? ' dsh-msg-nav-active' : ''),
              onClick: () => jumpTo(item, idx),
              title: (idx + 1) + '. ' + item.preview
            },
              React.createElement('span', { className: 'dsh-msg-nav-index' }, String(idx + 1)),
              React.createElement('span', { className: 'dsh-msg-nav-body' },
                React.createElement('span', { className: 'dsh-msg-nav-time' }, fmtTime(item.time)),
                React.createElement('span', { className: 'dsh-msg-nav-preview' }, item.preview)
              )
            );
          })
        ),
    React.createElement('div', { className: 'dsh-msg-nav-toolbar' },
      React.createElement('button', {
        type: 'button',
        className: 'dsh-msg-nav-tool',
        onClick: jumpPrev,
        disabled: items.length === 0,
        title: '跳转到上一条用户消息'
      }, '上一条'),
      React.createElement('button', {
        type: 'button',
        className: 'dsh-msg-nav-tool',
        onClick: jumpNext,
        disabled: items.length === 0,
        title: '跳转到下一条用户消息'
      }, '下一条'),
      React.createElement('button', {
        type: 'button',
        className: 'dsh-msg-nav-tool',
        onClick: jumpLatest,
        disabled: items.length === 0,
        title: '跳转到最新一条用户消息'
      }, '最新')
    ),
    status !== '' || hasMore
      ? React.createElement('div', { className: 'dsh-msg-nav-status' }, status !== '' ? status : (hasMore ? '更早的消息尚未加载' : ''))
      : null
  );

  return React.createElement('div', {
    className: 'dsh-msg-nav-host',
    onMouseEnter: () => setOpen(true),
    onMouseLeave: () => setOpen(false)
  }, open ? panel : pill);
}

return {
  apply(ctx) {
    const slots = ctx.get('slots');
    if (slots === undefined) return;
    const sessions = ctx.get('sessions');
    styles.insert(NAV_CSS);
    slots.inject('shell.overlay', () => slots.register(
      { name: 'shell.overlay', id: 'user-msg-nav', order: 0 },
      (props) => React.createElement(UserMessageNav, { sessions })
    ));
  }
};
