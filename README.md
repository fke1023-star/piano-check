# 听琴对谱 · Piano check

**打开 / Open:** https://fke1023-star.github.io/piano-check/

弹一段钢琴，页面会认出是哪首曲子，再把标准谱和你弹的谱上下对齐，标出弹错、漏弹、多弹和节奏早晚。

Play the piano and the page works out which piece it is, lines up the standard score with what you played, and marks wrong, missed, extra, early and late notes.

## 安装成 APP / Install as an app

- **安卓 / Android:** [下载 APK / download the APK](https://github.com/fke1023-star/piano-check/releases/latest/download/piano-check.apk). 不需要联网 / works without internet.
- **iPhone:** 用 Safari 打开网页，点分享，选"添加到主屏幕" / open the site in Safari, tap Share, then "Add to Home Screen".

APK 由 GitHub Actions 自动编译，并在模拟器上测试后发布。若新版本装不上，请先卸载旧版（导入的曲谱会丢失）。The APK is built by GitHub Actions and tested on an emulator before release. If an update will not install, uninstall the old version first (imported scores are lost).

## 使用 / Use

用电脑或手机浏览器打开网页，允许麦克风，点"开始听"；也可以上传录音。麦克风需要 `https://` 地址。

Open the page in a browser, allow the microphone and press "Start listening", or upload a recording. The microphone needs an `https://` address.

本地运行 / Run locally: `python3 -m http.server`, then open `http://localhost:8000`.

- 曲库 632 首，可导入 MIDI / MusicXML。 632 pieces; MIDI and MusicXML can be imported.
- 录音只在本机分析，不上传。 Recordings are analysed on the device and are not uploaded.
- 级别为大致估计。 The levels are rough estimates.
- 踏板多或和弦密时可能误报。 Heavy pedal or dense chords can cause false marks.

## 文件 / Files

| File | Purpose |
|---|---|
| `index.html`, `app.js` | Page and interface |
| `listen.js`, `mic-worklet.js` | Audio to notes |
| `music.js` | Score import, recognition, comparison |
| `score.js` | Staff engraving |
| `library.json` | Scores, with editor and licence for each |

## 来源与许可 / Credits and licences

- `library.json`: adapted from the [Mutopia Project](https://www.mutopiaproject.org/) and the [Fryderyk Chopin Institute (NIFC)](https://chopinscores.org), whose Chopin scores are CC BY 4.0. Each entry lists its editor (`ed`), licence (`lic`) and source (`src`); the page footer shows them too. Shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- `model/`: [Basic Pitch](https://github.com/spotify/basic-pitch-ts) by Spotify, Apache-2.0.
- `piano/`: Salamander Grand Piano by Alexander Holm, CC BY. Trimmed and re-encoded.
- Music glyphs in `index.html`: subset of Bravura by Steinberg, SIL OFL 1.1.
- `vendor/tf.min.js`: TensorFlow.js, Apache-2.0.
