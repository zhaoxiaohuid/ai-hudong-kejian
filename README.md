# 智课工坊 · AI 交互式 HTML 课件

把 PPT 逐页改成能在教室里直接放映的离线 HTML。教师可以用翻页笔讲完整堂课，也可以随时拖动模型、调节参数或点选答案，再按翻页笔从当前画面继续。

**[下载项目一连续版（原稿第 9–79 页）](https://github.com/zhaoxiaohuid/ai-hudong-kejian/raw/refs/heads/main/shenduxuexi/项目一_第09-79页_交互课件.html)**　·　[下载 Codex Skill](https://github.com/zhaoxiaohuid/ai-hudong-kejian/raw/refs/heads/main/interactive-html-courseware.zip)　·　[阅读设计方案](./AI交互式HTML课件设计方案.md)

## 项目案例展示

以下画面来自《深度学习基础及应用》项目一。点击图片可以放大，下载对应的 HTML 后按 **O** 打开目录，按原稿页码进入演示。

### 01 · 把神经网络转过来看

**第 20 页**　隐藏层从两层变成四层，信号要多走几步？先用翻页笔逐层点亮网络，再拖动模型，从侧面数出隐藏层。旋转后继续按笔，讲解会从当前层接着走。

![三维神经网络突出显示第二个隐藏层，页脚显示下一步是隐藏层 3](./examples/network.png)

[下载第 9–24 页 · 三维神经网络](https://github.com/zhaoxiaohuid/ai-hudong-kejian/raw/refs/heads/main/shenduxuexi/项目一_第09-24页_交互课件.html)

### 02 · 10.1 毫米的工件合格吗？

**第 29 页**　先让学生判断边界值，再把外径从 10.0 毫米拖到 10.1 毫米，最后切换到 10.3 毫米。观察工件轮廓、读数和质检结果怎样同步变化。示例的合格区间包含两个端点。

![机器视觉质检实验中，滑块位于 10.0 毫米，系统显示合格](./examples/measurement.png)

### 03 · 一张街景图里，每个像素属于哪一类？

**第 30 页**　点选街景中的标记，区分道路、车辆、树木和车道线。再切换到三维道路模型，对照着色前后的轮廓，看看为什么形状不同的车会得到相同的颜色。

| 在照片上查像素类别 | 在三维场景中看同类区域 |
| --- | --- |
| ![街景图上的可选像素标签](./examples/pixels.png) | ![道路、车辆、树木和标线按类别分别着色](./examples/road.png) |

[下载第 25–37 页 · 视觉质检与图像分割](https://github.com/zhaoxiaohuid/ai-hudong-kejian/raw/refs/heads/main/shenduxuexi/项目一_第25-37页_交互课件.html)

### 04 · 第一次在 Notebook 里运行代码

**第 66 页**　按 **Shift + Enter**，观察输出出现的位置，以及蓝色选框移到了哪一个单元格。这是课堂操作模拟，演示预设的代码和输出。

![模拟 Jupyter Notebook 执行 Hello World 并选中下一个单元格](./examples/notebook.png)

[下载第 50–70 页 · Jupyter Notebook 操作](https://github.com/zhaoxiaohuid/ai-hudong-kejian/raw/refs/heads/main/shenduxuexi/项目一_第50-70页_交互课件.html)

## 打开课件

下载 HTML 后用 Edge 或 Chrome 打开，按 **F** 全屏。若 GitHub 显示源代码或大文件提示，请用页面上的 **Download raw file** 下载。也可以从仓库的 **Code → Download ZIP** 下载全部文件并解压。每份课件均可单独带走，主课内容可离线播放。

### 《深度学习基础及应用》项目一

| 原稿页码 | 内容 | 适用场景 |
| --- | --- | --- |
| [09–79](./shenduxuexi/项目一_第09-79页_交互课件.html) | 项目一连续版，共 71 页 | 从第 9 页连续讲到末页 |
| [09–24](./shenduxuexi/项目一_第09-24页_交互课件.html) | 人工智能、机器学习与深度学习 | 概念辨析与三维神经网络 |
| [25–37](./shenduxuexi/项目一_第25-37页_交互课件.html) | 深度学习应用领域 | 视觉质检、场景分割与语言任务 |
| [38–49](./shenduxuexi/项目一_第38-49页_交互课件.html) | 深度学习框架 | 计算流程与框架对比 |
| [50–70](./shenduxuexi/项目一_第50-70页_交互课件.html) | 开发环境与工具 | Anaconda 与 Jupyter Notebook 操作 |
| [71–79](./shenduxuexi/项目一_第71-79页_交互课件.html) | 项目实训与回顾 | 课堂任务、实训记录与作业 |
| [09–37](./shenduxuexi/项目一_第09-37页_交互课件.html) | 前两节连续版 | 连讲基础概念和应用案例 |

## 放映操作

| 操作 | 效果 |
| --- | --- |
| Page Down、右、下、空格 | 下一步，讲完本页再翻页 |
| Page Up、左、上 | 回退一步，在开场回到上一页最后一步 |
| Shift 加翻页键、底栏左右按钮 | 整页跳转 |
| F / O / I | 全屏、目录、讲解提示 |
| P / R / Esc | 暂停动画、复位本页、关闭面板 |

翻页笔应发送浏览器可识别的翻页键。建议上课前在教学电脑上试按一次前进和后退。课件中的模拟界面与教学示例用于演示，操作软件时请核对实际版本。

## 用 Codex 制作自己的课件

将 [interactive-html-courseware](./interactive-html-courseware/SKILL.md) 整个文件夹放入个人 Codex 技能目录（默认 `~/.codex/skills/`）。提供自己的 PPTX，在新会话中输入以下请求。

> 使用 $interactive-html-courseware，把我提供的 PPT 第 9–24 页逐页改造成离线 HTML 教学课件。保留原页码，翻页笔可以走完所有关键步骤，鼠标介入后继续讲解。

> 继续做第 25–37 页，保留旧版，导出本段和第 9–37 页连续版，检查第 24 页与第 25 页之间的双向翻页。

- [逐页分镜与教学案例](./interactive-html-courseware/references/teaching.md) 说明怎样选择动画、实验和三维展示。
- [提取与打包](./interactive-html-courseware/references/build.md) 介绍 Python 3.9+ 脚本、课程数据和页面组件。
- [放映与验收](./interactive-html-courseware/references/playback.md) 介绍翻页规则，以及使用 Node.js 和 Playwright 做离线测试的方法。

本仓库包含通用 Skill 与已制作的 HTML 成品。现有课件保留原稿编号，从第 9 页开始。原始教材 PPTX 未随仓库发布。
