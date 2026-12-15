import katex from 'katex';

export function katexPlugin() {
  return {
    name: 'katex',
    inlineMath(node, ctx) {
      const html = katex.renderToString(node.value ?? '', {
        displayMode: false,
        throwOnError: false,
      });
      ctx.replaceNode(node, { type: 'html', value: html });
    },
    math(node, ctx) {
      const html = katex.renderToString(node.value ?? '', {
        displayMode: true,
        throwOnError: false,
      });
      ctx.replaceNode(node, { type: 'html', value: html });
    },
  };
}
