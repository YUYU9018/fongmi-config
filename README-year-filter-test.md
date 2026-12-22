# 巨量年份筛选独立测试

此分支仅用于 FongMi 5.9.8 + QuickJS 的年份筛选验证，不修改 main 正式配置。

## 文件
- `juliang-year-test.json`：只含一个测试站点的配置。
- `juliang-year.js`：QuickJS Spider，测试分类 ID 201（内地剧）与年份筛选。

## 测试方式
1. 在 FongMi 中确认 QuickJS 模块已启用。
2. 使用下面的测试配置 URL 导入配置：
   `https://raw.githubusercontent.com/YUYU9018/fongmi-config/test-juliang-year-filter/juliang-year-test.json`
3. 打开「巨量（年份筛选测试）」→「内地剧」，查看是否出现「年份」筛选项。
4. 选择 2025 年，确认列表记录的 `vod_year` 都是 2025。

## 当前验证边界
巨量 API 的 `ac=list&t=201&year=2025&pg=1` 已在此前人工测试中返回内地剧 2025 年记录。
本脚本的 FongMi 运行效果、详情及播放尚未在用户设备实测；若年份菜单或列表异常，先反馈截图，不要覆盖 main 正式配置。
