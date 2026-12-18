# 开发索引（按任务读取）

| 任务 | 首读文件 | 相关文件 |
| --- | --- | --- |
| 安装、启动 | `manifest.json`, `index.js` | `index.html`, `ui/app.js`, `ui/shell.html` |
| UI 尺寸、主题、可拖动房屋入口 | `styles/base.css`, `ui/launcher.js` | `style.css`, `ui/icons.js`, `ui/shell.html` |
| 像素主题、图标和街景 | `styles/pixel.css`, `ui/icons.js` | `ui/street.js` |
| 开场与住宅搜寻 | `ui/pages/rooms.js`, `data/rooms.js` | `styles/rooms.css`, `core/actions.js` |
| 主页 | `ui/pages/home.js` | `styles/home.css`, `ui/components.js` |
| 像素避难所、天气与炉火动效 | `ui/shelter.js` | `styles/home.css`, `tests/shelter.test.js` |
| 饱腹、水分、精力与死亡 | `data/supplies.js`, `systems/survival.js` | `core/actions.js`, `ui/app.js` |
| 时间、四个行动时段 | `core/time.js` | `core/actions.js`, `data/balance.js` |
| 行动会话、结束和取消 | `core/actions.js` | `ui/pages/action.js`, `systems/actions/index.js` |
| 建造 | `systems/actions/build.js` | `ui/pages/action.js` |
| 用药、疾病、休养 | `systems/actions/treat.js`, `systems/health.js` | `data/medicine.js`, `ui/pages/health.js`, `tests/health.test.js` |
| 休息 | `systems/actions/rest.js` | `ui/pages/action.js` |
| 配乐与收音机调频 | `ui/music.js`, `audio/`, `systems/radio.js` | `data/radio.js`, `ui/pages/radio.js`, `styles/radio.css` |
| 三日天气、昼夜温差、收音机刷新 | `systems/weather.js`, `data/weather.js` | `core/actions.js`, `core/state.js` |
| 外出探索 | `systems/actions/explore.js` | `data/locations.js`, `ui/pages/map.js` |
| 第五天小狗、喂食和离开 | `systems/dog.js`, `data/dog.js` | `ui/pages/dog.js`, `tests/dog.test.js` |
| 第 1～15 天遭遇战 | `systems/actions/combat.js`, `data/combat.js` | `ui/pages/combat.js`, `tests/combat.test.js` |
| 手持装备与攻击力 | `systems/equipment.js`, `data/items.js` | `ui/equipment.js`, `core/actions.js` |
| 供暖、衣物、风险 | `systems/heating.js` | `core/actions.js`, `data/locations.js` |
| 加固安全屋 | `systems/actions/fortify.js` | `ui/pages/action.js` |
| 仓库、丢弃、拆衣、背包补丁与转移 | `systems/inventory.js` | `data/items.js`, `ui/pages/bag.js`, `data/balance.js`, `tests/pack.test.js` |
| 自定义像素形象 | `data/appearance.js`, `ui/portrait.js` | `ui/pages/appearance.js`, `styles/appearance.css` |
| 人物、改名、幸存者 | `ui/pages/person.js`, `ui/name.js` | `data/survivors.js`, `core/state.js` |
| 数值占位、初始状态 | `data/balance.js` | `core/state.js`, `data/items.js` |
| 五个存档位、删除、刷新、导入导出 | `storage/saves.js`, `storage/backup.js` | `core/state.js`, `core/actions.js`, `ui/pages/settings.js` |
| UI 事件和页面切换 | `ui/app.js` | `ui/pages/`, `ui/components.js` |
| 测试 | `tests/core.test.js` | `package.json` |

## 规则边界

- `index.js` 只启动，`ui/app.js` 只协调 UI；全部状态变更交给 `core/actions.js`。
- `systems/actions/` 各自负责一个大类，后续具体消耗、掉落和事件规则在其对应模块扩展。公共会话流程集中在核心层。
- `data/` 放静态定义和数值；`storage/` 专注持久化；`ui/pages/` 不修改状态。
- 四时段早晨→正午→傍晚→午夜→次日早晨。页面导航与子操作不扣时段；结束大类行动扣一个时段。暂时允许未记录子操作时主动取消。
- 存档 Key 独立，不会触碰《问道》存档。导入/重开需确认，损坏存档不会自动覆盖。
- 当前阶段是 UI 与流程原型，物资容量、初始属性、地图及职业仅作展示；正式规则另议。
