# 成品目录 · V1.0.1

这里是可直接安装的干净版本：对外发行标签 **V1.0.1**，包清单语义版本 `1.0.1`，整理自开发版 **v4.42.0**。新增 Google Gemini 原生聊天协议和中转站兼容；安装器依旧不预装歌曲、谱面、成绩或 API 配置。

**下载网址保持不变。** 为兼容已有链接，安装器、完整发行包仍沿用稳定文件名 `V1.0`，实际内容均为新的 V1.0.1；没有把旧文件留成 V1.0.0。

| 稳定下载路径（不变） | 字节数 | 用途 |
| --- | ---: | --- |
| [`jiqi-star-pet-V1.0-release.zip`](https://github.com/HKYukina/dsh-star-pet/raw/refs/heads/main/dist/jiqi-star-pet-V1.0-release.zip) | 15,608,869 | 完整发行压缩包，解压后含安装器、备用包和全部文档 |
| [`dsh-star-pet-V1.0.tgz`](https://github.com/HKYukina/dsh-star-pet/raw/refs/heads/main/dist/dsh-star-pet-V1.0.tgz) | 7,791,178 | 推荐：DSH「插件 → 添加插件」直接选择此 tgz |
| [`dsh-star-pet-V1.0.zip`](https://github.com/HKYukina/dsh-star-pet/raw/refs/heads/main/dist/dsh-star-pet-V1.0.zip) | 7,795,738 | 备用：解压到含 `package.json` 的目录后按目录安装 |
| [`安装说明.md`](https://github.com/HKYukina/dsh-star-pet/blob/main/dist/%E5%AE%89%E8%A3%85%E8%AF%B4%E6%98%8E.md) | 8,133 | 目标机安装、首次使用、排错与数据边界 |
| [`Agent写谱说明.md`](https://github.com/HKYukina/dsh-star-pet/blob/main/dist/Agent%E5%86%99%E8%B0%B1%E8%AF%B4%E6%98%8E.md) | 16,985 | `.jqmg` v2 写谱规范，含 Perfect 级开歌与慢开头预演字段 |
| [`RELEASE_NOTES.md`](https://github.com/HKYukina/dsh-star-pet/blob/main/dist/RELEASE_NOTES.md) | 6,344 | 版本、能力、修复及排除数据声明 |
| [`SHA256SUMS.txt`](https://github.com/HKYukina/dsh-star-pet/blob/main/dist/SHA256SUMS.txt) | 本目录校验清单 | 上列六个文件的 SHA-256 |

`dsh-star-pet-V1.0.tgz`（V1.0.1 内容）的校验值：

```text
6ec6792a0accd34a36f501cfc1814c9fd4a414b5380cecdfa6e54c622297c547
```

`dsh-star-pet-V1.0.zip`（V1.0.1 内容）的校验值：

```text
127353eb7d65060bfc7d0fa006728d88486a66d4ec4a664e96d4fcd55ab61b52
```

完整发行压缩包校验值：

```text
a404efd83aba46f1c9f5f52f760b40807a6d0d7a9013570cf0bb2fced33431f6
```

**主仓库不含任何 `.jqmg` 谱面、内嵌原曲、个人曲库或成绩。** 需要运行用的谱面 DLC 请到独立仓库 [HKYukina/jiqi-star-pet-charts-dlc](https://github.com/HKYukina/jiqi-star-pet-charts-dlc)；DLC 中的音乐、曲绘与谱面不适用 MIT。
