import {Spider} from "catvod";

const API = "https://api.juliang.live/api/provide/vod/";
const PAGE_SIZE = 20;
const CATEGORY_ORDER = ["4K电影","内地剧","香港剧","台湾剧","韩剧","日剧","欧美剧","电影","电视剧","动漫","综艺","短剧","体育赛事","AI制作","动作片","喜剧片","爱情片","科幻片","恐怖片","剧情片","悬疑片","惊悚片","犯罪片","奇幻片","冒险片","战争片","历史片","灾难片","纪录片","动画片","家庭片","音乐片","西部片","电视电影","伦理片","影视解说","预告片","其他电影","写真热舞","东南亚剧","其他剧集","纪录剧集","中国动漫","日本动漫","欧美动漫","韩国动漫","少儿动漫","动画电影","漫剧","其他动漫","大陆综艺","香港综艺","台湾综艺","韩国综艺","日本综艺","欧美综艺","演唱会","其他综艺","古装仙侠短剧","年代穿越短剧","脑洞悬疑短剧","现代都市短剧","女频恋爱短剧","反转爽剧","其他短剧","擦边短剧","足球","篮球","台球","其他赛事","网球","AI漫剧"];

function makeYears() {
  const years = [{n: "全部", v: ""}];
  const current = new Date().getFullYear();
  for (let year = current; year >= 1900; year--) {
    years.push({n: year + "年", v: String(year)});
  }
  return years;
}

function buildUrl(params) {
  const parts = [];
  for (const key of Object.keys(params)) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== "") {
      parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(String(value)));
    }
  }
  return API + "?" + parts.join("&");
}

function mapVod(v) {
  return {
    vod_id: String(v.vod_id || ""),
    vod_name: v.vod_name || "",
    vod_pic: v.vod_pic || "",
    vod_remarks: v.vod_remarks || "",
    type_name: v.type_name || "",
    vod_year: v.vod_year || "",
    vod_area: v.vod_area || "",
    vod_actor: v.vod_actor || "",
    vod_director: v.vod_director || "",
    vod_content: v.vod_blurb || v.vod_content || "",
    vod_play_from: v.vod_play_from || "",
    vod_play_url: v.vod_play_url || ""
  };
}

function mapClasses(classes) {
  if (!Array.isArray(classes)) return [];
  const result = classes.map(item => ({
    type_id: String(item.type_id || item.typeid || ""),
    type_name: item.type_name || item.typename || ""
  })).filter(item => item.type_id && item.type_name);
  const byName = {};
  for (const item of result) byName[item.type_name] = item;
  const ordered = [];
  for (const name of CATEGORY_ORDER) {
    if (byName[name]) ordered.push(byName[name]);
  }
  for (const item of result) {
    if (CATEGORY_ORDER.indexOf(item.type_name) < 0) ordered.push(item);
  }
  return ordered;
}

export default class JuliangYear extends Spider {
  async homeContent(filter) {
    const data = await this.net.json(buildUrl({ac: "list", pg: 1}));
    const classes = mapClasses(data.class);
    const filters = {};
    for (const item of classes) {
      filters[item.type_id] = [{
        key: "year",
        name: "年份",
        init: "",
        value: makeYears()
      }];
    }
    return {class: classes, filters};
  }

  async categoryContent(tid, pg, filter, extend) {
    const page = Math.max(1, parseInt(pg || "1", 10) || 1);
    const selectedYear = extend && extend.year ? String(extend.year) : "";
    const data = await this.net.json(buildUrl({
      ac: "list",
      t: String(tid),
      year: selectedYear,
      pg: page
    }));
    const list = Array.isArray(data.list) ? data.list.map(mapVod) : [];
    return {
      list,
      page: Number(data.page || page),
      pagecount: Number(data.pagecount || 1),
      limit: Number(data.limit || PAGE_SIZE),
      total: Number(data.total || list.length)
    };
  }

  async searchContent(key, quick) {
    const data = await this.net.json(buildUrl({ac: "list", wd: key, pg: 1}));
    return {list: Array.isArray(data.list) ? data.list.map(mapVod) : []};
  }

  async detailContent(ids) {
    const data = await this.net.json(buildUrl({ac: "detail", ids: ids.join(",")}));
    return {list: Array.isArray(data.list) ? data.list.map(mapVod) : []};
  }

  playerContent(flag, id, vipFlags) {
    return {parse: 1, url: id};
  }
}
