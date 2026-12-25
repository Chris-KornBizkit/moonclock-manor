"use strict";

// Optional art build step. Run node tools/build-ui.cjs with sharp installed.
// Pages serves the generated WebPs directly. No Node dependency in the game.
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const assets = path.join(__dirname, "..", "assets");
const ui = path.join(assets, "ui");
const src = id => path.join(assets, id + ".webp");
const dest = id => path.join(ui, id + ".webp");

// Keep these rows in hillMap order. Each later wing has five numbered rooms.
const groups = [
  ["parlor","hall","post","saloon"],
  ["garden","tea","dock"],
  ["terrace","summit"],
  ["library","dome","oak"],
  ["villa","studio","theatre"],
  ["harbor","lightroom","wavepier"],
  ["keeper7","yard7","cabin7","reef7","wreck7","dome7","archive7","tunnel7"],
  ["shore8","grove8","scent8","hall8","tower8","loom8","port8","lookout8"],
  ["platform9","lodge9","ticket9","sorting9","shed9","signal9","diner9","terminus9"]
];
for (const name of fs.readdirSync(assets)) {
  const wing = name.match(/^(wing\d{2,})0\.webp$/);
  if (wing) groups.push(Array.from({length:5}, (_, i) => wing[1]+i));
}

// Later craft icons already ship at small sizes.
const icons = ["moon","berry","duck00","lakeside"];
for (const [id, drawer, levels] of [
  ["cloth","basket",3], ["gear","parts",4],
  ["wood","toolbox",4], ["type","mailbox",3],
  ["glass","glassbox",3], ["cedar","jig",4],
  ["score","punch",4], ["brass","former",4],
  ["vine","nursery",4], ["steel","railbox",4],
  ["carve","chisels",4], ["silk","costume",4],
  ["rope","reel6",4], ["optic","lenskit",4],
  ["seal","tool7",6], ["astro","starbox7",6],
  ["petal","kiln8",6], ["sail","spool8",6],
  ["parcel","letterpress9",6], ["steam","forge9",6]
]) {
  icons.push(drawer, ...Array.from({length:levels}, (_, i) => id+(i+1)));
}

async function buildStrip(group) {
  const width = 240, height = 144;
  const tiles = await Promise.all(group.map(async (id, i) => {
    const picture = sharp(src(id));
    const {width:w, height:h} = await picture.metadata();
    const sw = Math.min(w, Math.floor(h*width/height));
    const sh = Math.min(h, Math.floor(w*height/width));
    const top = Math.round((h-sh) * (id.startsWith("wing") ? 0.36 : 0.46));
    const input = await picture.extract({left:Math.floor((w-sw)/2), top, width:sw, height:sh})
      .resize(width, height).png().toBuffer();
    return {input, top:i*height, left:0};
  }));
  await sharp({create:{width, height:height*tiles.length, channels:3, background:"#452016"}})
    .composite(tiles).webp({quality:64}).toFile(dest("map-"+group[0]));
}

async function build() {
  for (const id of groups.flat().concat(icons)) fs.accessSync(src(id));
  fs.mkdirSync(ui, {recursive:true});
  for (const group of groups) await buildStrip(group);
  for (const id of icons) {
    const edge = id === "lakeside" ? 1280 : id === "moon" ? 220 : 160;
    await sharp(src(id)).resize(edge, edge, {fit:"inside", withoutEnlargement:true})
      .webp({quality:id === "lakeside" ? 76 : 80, alphaQuality:86}).toFile(dest(id));
  }
  console.log(groups.length, "map strips and", icons.length, "UI images built.");
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
