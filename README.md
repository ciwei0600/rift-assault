# 裂空突袭 · Rift Assault

一款本地单人小队撤离游戏，用 Three.js 渲染。五张地图、七名可选干员、两名 AI 队友、一支友军和两支敌对小队。另有靶场、武器改装、收藏仓库和模拟抽奖。所有金额都是本地游戏数值，没有真实支付。

## Windows 免安装版

**[下载《裂空突袭》v1.0.0 · Windows x64 ZIP（6.81 MB）](https://github.com/ciwei0600/rift-assault/releases/download/v1.0.0/Rift-Assault-Windows-x64.zip)**　[版本说明与校验值](https://github.com/ciwei0600/rift-assault/releases/tag/v1.0.0)

1. 右键点击下载的 ZIP，选择“全部解压”。
2. 打开解压后的文件夹，双击 **裂空突袭.exe** 即可离线游玩。请保留同目录下的 HTML 文件和 `windows` 子目录。

适用于 Windows 10 / 11 x64，需要支持 WebGL 的显卡、.NET Framework 4.6.2 或更新版本和 WebView2 Runtime。若电脑缺少运行时，可从 [微软官网](https://developer.microsoft.com/microsoft-edge/webview2/) 获取，或用支持 WebGL 的浏览器打开同目录下的 `裂空突袭.html`。启动器未做代码签名。

## 从源码运行与构建

下载仓库并解压，在支持 WebGL 的环境中打开 [游戏入口](./index.html)。请保留项目的相对目录结构，整个文件夹可以移动。

在 Windows x64 上可构建独立窗口版本。安装 Python 3、.NET Framework 和 WebView2 Runtime 后，在项目根目录用 PowerShell 运行以下命令。首次编译会从 NuGet 获取固定版本的 WebView2 SDK。

```powershell
python build.py
.\windows\build.ps1
.\裂空突袭.exe
```

公开版包含模型、游戏逻辑、实时渲染的专品展示与撤离动画。个人录屏、音乐和本机存档不随源码分发。没有录屏时，部署倒计时结束后直接进图，抽奖使用三维展示。可在游戏内选择本机撤离音频。网页和 Windows 版使用各自的本机存档。

## 第一局

1. 选择干员、武器与地图，在九秒集结阶段确认阵容。
2. 清完守卫即可激活密钥箱。敌对干员不计入门卡条件。队友会主动帮忙收集附近的掉落物与宝箱。
3. 在指挥部刷卡，引出三名具有 40% 减伤的首领。击败后搜取宝箱。
4. 在绿烟区落地停留五秒，三人一起登机。直升机飞回基地并停稳后结算。

| 按键 | 操作 |
| --- | --- |
| WASD、空格 | 移动、跳跃 |
| 鼠标左键、右键 | 开火、瞄准 |
| R、H、1、3 | 换弹、检视、主武器、刀 |
| T、长按 F2 | 切换三种人称、选择动作 |
| F、X | 搜箱取卡、刷门 |
| L | 派队友取卡、刷门或搜物，再按召回 |
| M、Tab、Esc | 地图、背包、暂停 |

商城内威龙、红狼、澜汐、夜隼各有独立的模拟专品池，每池 8 元，每次 1 元。前七次获得不同部件，第八次解锁套装与手套。可恢复常规外观。枪械抽奖有独立入口。

## 开发

用 Node.js 运行 `node windows/render-test.cjs` 检查地图导航、队友、战斗、抽奖进度、瞄准、登机和入库。测试使用内存存档。用 Blender 4.2 运行 `windows/operators.py` 可以重新生成基础干员模型和立绘，会覆盖相应的生成文件。

Three.js 随附 [MIT 许可声明](assets/three.LICENSE.txt)。
