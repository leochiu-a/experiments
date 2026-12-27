// The two written pages of the register as one picture: node scripts/ledger.mjs <out.png>
// Set in a page of HTML with an OFL hand, so that the pen can be told what to write. scenes.py puts it on paper.
import { chromium } from "playwright";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const need = createRequire(import.meta.url);
const face = (name, file) =>
  `@font-face{font-family:${name};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(path.dirname(need.resolve(`${file}/package.json`)), `files/${file.split("/")[1]}-latin-400-normal.woff2`)).toString("base64")})}`;

// date, thing, from, to, remark
const left = [
  ["2 Feb", "ladder, six step", "35", "8", "gutters"],
  ["2 Feb", "same ladder", "8", "12", "“just quickly”"],
  ["9 Feb", "cake stand", "9", "2", "her mother coming"],
  ["11 Feb", "corkscrew", "20", "?", "still asking"],
  ["17 Feb", "sledge", "24", "24", "lent to each other"],
  ["20 Feb", "tartan flask", "5", "27", "tea in it"],
  ["1 Mar", "blue casserole", "31", "4", "plums"],
  ["3 Mar", "drum", "20", "18", "on purpose"],
  ["8 Mar", "drum", "18", "20", "at 6 in the morning"],
  ["12 Mar", "handbell", "40", "11", "rung"],
  ["19 Mar", "three books", "40", "22", "gas bill inside"],
  ["24 Mar", "umbrella, for two", "2", "16", "dry all week"],
  ["30 Mar", "flat iron", "?", "31", "door"],
];
const right = [
  ["2 Apr", "spade", "31", "35", "did not say"],
  ["4 Apr", "good hammer", "35", "14", "lent as hers"],
  ["4 Apr", "good hammer", "14", "16", "not hers"],
  ["9 Apr", "watering can", "27", "5a", "hole"],
  ["11 Apr", "cream jug", "11", "9", "half full"],
  ["18 Apr", "blue casserole", "22", "9", "only till Sunday"],
  ["21 Apr", "yellow kettle", "8", "2", "hot"],
  ["22 Apr", "wheelbarrow", "27", "14", ""],
  ["22 Apr", "wheelbarrow", "14", "16", ""],
  ["26 Apr", "wheelbarrow", "16", "35", "Dora not told"],
  ["29 Apr", "striped mug", "—", "—", "whose?"],
  ["1 May", "deck chairs, two", "5", "5a", "since 1961"],
  ["3 May", "chess, no pawn", "20", "17", "for the evening"],
];
let seed = 7;
const r = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
const row = (cells) =>
  `<tr>${cells.map((c, i) => `<td class="c${i}"><span style="transform:translate(${r(-4, 8)}px,${r(-5, 4)}px) rotate(${r(-1.1, 0.7)}deg);opacity:${r(0.78, 1)}">${c}</span></td>`).join("")}</tr>`;
const sheet = (rows, no) =>
  `<section><b>${no}</b><table><tr class="head"><td>Day</td><td>Thing</td><td>From</td><td>To</td><td>Remarks</td></tr>${rows.map(row).join("")}</table></section>`;
const html = `<style>${face("Hand", "@fontsource/la-belle-aurore")}
body{margin:0;width:2760px;height:2040px;display:flex;background:#eee3c6}
section{position:relative;width:1380px;box-sizing:border-box;padding:150px 60px 0 80px}section+section{padding:150px 80px 0 90px}
b{position:absolute;top:50px;right:90px;font:400 58px Hand;color:#2b3658}section:first-child b{right:auto;left:90px}
table{border-collapse:collapse;width:100%;table-layout:fixed}td{height:126px;border-bottom:2px solid #a9b7bd;border-left:3px solid #d08a80;padding:0 0 0 14px;font:400 56px/1 Hand;color:#26304f;white-space:nowrap}
td:first-child{border-left:0}.head td{height:70px;font:italic 30px Georgia;color:#8a5a4a;border-bottom:4px double #d08a80}
span{display:inline-block}.c0,.head td:nth-child(1){width:186px}.c1,.head td:nth-child(2){width:408px}.c2,.c3,.head td:nth-child(3),.head td:nth-child(4){width:88px}</style>${sheet(left, "212")}${sheet(right, "213")}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2760, height: 2040 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: process.argv[2] });
await browser.close();
