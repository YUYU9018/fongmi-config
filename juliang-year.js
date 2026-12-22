import {Spider} from "catvod";

const API = "https://api.juliang.live/api/provide/vod/";
const PAGE_SIZE = 20;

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
  return classes.map(item => ({
    type_id: String(item.type_id || item.typeid || ""),
    type_name: item.type_name || item.typename || ""
  })).filter(item => item.type_id && item.type_name);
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
