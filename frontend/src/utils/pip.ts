/** PiP対応ブラウザチェック */
export const checkSupportPiP = () => {
  const pip = window.documentPictureInPicture;
  return !!pip;
};

/**
 * タスク用PiPを開く
 */
export const openTaskPiP = async () => {
  const pip = window.documentPictureInPicture;
  if (!pip) {
    throw Error("PiPウィンドウを開けませんでした");
  }
  const openedPipWindow = await pip.requestWindow({
    width: 240,
    height: 88,
    preferInitialWindowPlacement: true, // ユーザー操作に関わらず、必ず指定サイズで開き直す
  });

  // Styleコピー
  copyStylesToPip(openedPipWindow.document);

  return openedPipWindow;
};

/**
 * 小窓に親画面のstylesheetをheadにコピーする
 *
 * これをやらないと小窓側にレイアウトが適用されない
 */
const copyStylesToPip = (pipDocument: Document) => {
  const stylesheets = document.head.querySelectorAll(
    'style, link[rel="stylesheet"]',
  );

  for (const stylesheet of stylesheets) {
    pipDocument.head.append(stylesheet.cloneNode(true));
  }
};
