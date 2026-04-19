import packageJson from "../package.json" with { type: "json" };
import "./style.scss";
const STORAGE_KEY_PREFIX = `${packageJson.name}/`;

(() => {
  // サイドバー
  const sidebar = document.getElementById("navSide");
  const contentsHTMLCollection = sidebar?.children;
  if (sidebar == null || contentsHTMLCollection == null) {
    throw new Error("サイドバーが見つかりませんでした");
  }
  const contents = Array.from(contentsHTMLCollection);

  // 見出しと続く要素をdetails要素にまとめる
  const updatingContents: typeof contents = [];
  let nowDetails: Element | undefined = undefined;
  for (let i = 0; i < contents.length; i++) {
    const content = contents[i];
    if (content == null) continue;

    // 見出しを見つけたらdetails要素を作成し、見出しをsummary要素に入れる
    if (["H3", "H4", "H5"].includes(content.tagName)) {
      const summary = document.createElement("summary");
      summary.classList.add("ex-summary");
      summary.append(content);

      const details = document.createElement("details");
      details.classList.add("ex-details");
      details.append(summary);

      // 開閉状態をローカルストレージに永続化
      const storageKey = STORAGE_KEY_PREFIX + content.id;
      const isClose = Boolean(localStorage.getItem(storageKey));
      if (!isClose) details.setAttribute("open", "");
      details.addEventListener("toggle", () => {
        if (details.open) {
          localStorage.removeItem(storageKey);
          return;
        }
        localStorage.setItem(storageKey, "1");
      });

      updatingContents.push(details);
      nowDetails = details;
      continue;
    }
    // 見出し以下の要素をdetails要素に追加 まだdetails要素未作成なら何もしない
    if (nowDetails != null) {
      nowDetails.append(content);
      continue;
    }
    updatingContents.push(content);
  }

  // 見出しを並び替える
  const priority: ReadonlyMap<string, number> = new Map([
    ["アイテム&装備品", 0],
    ["サバイバー", 1],
    ["モンスター", 2],
    ["環境オブジェクト", 3],
    ["ステージ(環境)", 4],
    ["実績", 5],
  ]);
  const getPriority = (e: Element): number =>
    priority.get(e.children[0]?.children[0]?.textContent?.trim() ?? "") ?? Number.MAX_SAFE_INTEGER;

  updatingContents.sort((a, b) => getPriority(a) - getPriority(b));

  // 更新
  sidebar.replaceChildren(...updatingContents);

  // アイテム&装備品の頭に色アイコンを追加
  const linkPagePassages = document.getElementById("sidebar")?.getElementsByClassName("link_page_passage");
  if (linkPagePassages == null) {
    throw new Error("サイドバーにlink_page_passageクラスの要素が見つかりませんでした");
  }
  const itemSymbolMap: ReadonlyMap<string, string> = new Map([
    ["コモン(白)", "⬜"],
    ["アンコモン(緑)", "🟩"],
    ["レア(赤)", "🟥"],
    ["ボス(黄)", "🟨"],
    ["ルナ(青)", "🟦"],
    ["ボイド(紫)", "🟪"],
    ["食事(橙)", "🟧"],
    ["装備品", "🟧"],
    ["ルナ", "🟦"],
    ["エリート", "🟨"],
    ["ドローン", "🚁"],
    ["ルナコイン", "💿"],
  ]);

  for (const element of linkPagePassages) {
    const original = element.textContent ?? "";
    const entry = itemSymbolMap.get(original);
    if (entry != null) {
      element.textContent = `${entry}${original}`;
    }
  }
})();
