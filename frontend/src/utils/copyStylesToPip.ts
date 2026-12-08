/**
 * 小窓に親画面のstylesheetをheadにコピーする
 *
 * これをやらないと小窓側にレイアウトが適用されない
 */
export const copyStylesToPip = (pipDocument: Document) => {
  const stylesheets = document.head.querySelectorAll(
    'style, link[rel="stylesheet"]',
  );

  for (const stylesheet of stylesheets) {
    pipDocument.head.append(stylesheet.cloneNode(true));
  }
};
