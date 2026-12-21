# 成品目录 · V1.0

这里是可以直接安装的干净版本：对外版本 **V1.0**，包清单语义版本 `1.0.0`，整理自开发版 **v4.41.9**。安装器不预装歌曲、谱面、成绩或 API 配置。

| 文件 | 字节数 | 用途 |
| --- | ---: | --- |
| `jiqi-star-pet-V1.0-release.zip` | 15,602,262 | 完整发行压缩包，解压后含安装器、备用包和全部文档 |
| `dsh-star-pet-V1.0.tgz` | 7,788,152 | 推荐：DSH「插件 → 添加插件」直接选择此 tgz |
| `dsh-star-pet-V1.0.zip` | 7,792,973 | 备用：解压到含 `package.json` 的目录后按目录安装 |
| `安装说明.md` | 8,019 | 目标机安装、首次使用、排错与数据边界 |
| `Agent写谱说明.md` | 16,985 | `.jqmg` v2 写谱规范，含 Perfect 级开歌与慢开头预演字段 |
| `RELEASE_NOTES.md` | 5,004 | 版本、能力、修复及排除数据声明 |
| `README.md` | 本说明 | 成品清单和校验入口 |

`SHA256SUMS.txt` 记录上表七个文件的 SHA-256；PowerShell 用 `Get-FileHash <文件> -Algorithm SHA256` 对照即可。安装器 tgz 的校验值：

```text
226068ec6bced54eab86bb1f309cf8093d335f3b33fb27eddcf8144b1f1aba45
```

**本仓库不含任何 `.jqmg` 谱面、内嵌原曲、个人曲库或成绩。** 需要运行用的谱面 DLC 请到独立仓库 [HKYukina/jiqi-star-pet-charts-dlc](https://github.com/HKYukina/jiqi-star-pet-charts-dlc)；DLC 中的音乐、曲绘与谱面不适用 MIT，详见该仓库的说明。
