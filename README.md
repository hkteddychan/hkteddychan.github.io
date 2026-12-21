# hkteddychan.github.io

公開 GitHub Pages 站，一個 repo 三重身份，正本定義如下（2026-12-21 audit 定版，canonical 待 owner 最終確認）：

| 路徑 | 身份 | 正本說明 |
|---|---|---|
| `/` (index.html) | Teddy Games 根 portal | 入口頁，精選卡人手同步；遊戲平台正本係 teddy-games repo / game.spot.hk |
| `/canossia-school-adventure/` 等 5 個目錄 | 舊遊戲 URL redirect stub | 只做跳轉，唔放內容 |
| `/arcreel-demo/` | ArcReel demo + 證據頁 | 示例數據，唔係 ArcReel 本體（正本 hkteddychan/ArcReel） |

## 規則
- Secret 唔入 repo；第三方 script 要 SRI pin。
- 改動行 PR，CI（JS syntax / secret scan / 內部連結）pass 先 merge。
- 媒體大檔（WebM）將來搬 R2，repo 只留連結。
