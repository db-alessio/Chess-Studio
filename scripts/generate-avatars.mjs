import { mkdirSync, writeFileSync } from "node:fs";
import { createAvatar } from "@dicebear/core";
import { avataaars } from "@dicebear/collection";

// id|top|skin|hair|clothing|clothesColor|background|glasses|beard|mouth
const ROWS = `
amara|bun|ae5d29|2c1b18|shirtCrewNeck|ff5c5c|b6e3f4|||
diego|shortCurly|d08b5b|2c1b18|hoodie|25557c|ffdfbf|||
yuki|bob|ffdbb4|2c1b18|shirtCrewNeck|ffffff|c0aede|||
pino|shortWaved|edb98a|724133|graphicShirt|65c9ff|c9e4c5|||
priya|straight01|d08b5b|2c1b18|shirtScoopNeck|ff488e|ffd5dc|||
gino|theCaesarAndSidePart|edb98a|e8e1e1|collarAndSweater|929598|d1d4f9|round|moustacheFancy|
bea|curly|ffdbb4|b58143|overall|ff5c5c|ffdfbf|||
lucas|dreads01|ae5d29|2c1b18|shirtVNeck|a7ffc4|b6e3f4|||
fatima|hijab|d08b5b|2c1b18|shirtCrewNeck|5199e4|c9e4c5|||
nico|shaggy|edb98a|a55728|hoodie|262e33|ffd5dc||beardLight|twinkle
noah|shaggyMullet|ffdbb4|d6b370|shirtCrewNeck|ffffb1|b6e3f4|||
marta|curvy|edb98a|724133|shirtCrewNeck|65c9ff|ffd5dc|prescription02||
sara|straight02|ffdbb4|d6b370|blazerAndSweater|3c4f5c|d1d4f9|||
mei|straightAndStrand|ffdbb4|2c1b18|collarAndSweater|a7ffc4|ffdfbf|||
mateo|shortFlat|d08b5b|4a312c|shirtVNeck|b1e2ff|c0aede||beardLight|
dario|shortRound|edb98a|2c1b18|blazerAndShirt|25557c|c9e4c5||beardMedium|
thabo|shortFlat|614335|2c1b18|collarAndSweater|ffafb9|d1d4f9|prescription01||
leila|longButNotTooLong|d08b5b|2c1b18|blazerAndSweater|929598|ffd5dc|||
luca|shortWaved|edb98a|4a312c|blazerAndShirt|5199e4|b6e3f4|||
elena|bun|ffdbb4|a55728|blazerAndSweater|262e33|ffdfbf|prescription02||
minh|theCaesar|edb98a|2c1b18|shirtCrewNeck|3c4f5c|c9e4c5|round||
ilaria|miaWallace|ffdbb4|2c1b18|collarAndSweater|ff5c5c|c0aede|||
omar|shortCurly|ae5d29|2c1b18|blazerAndShirt|3c4f5c|ffdfbf||beardMedium|
teo|sides|ffdbb4|c93305|collarAndSweater|25557c|c9e4c5|prescription01|beardLight|
liam|frizzle|ffdbb4|b58143|hoodie|929598|b6e3f4||beardMajestic|
temur|shortRound|edb98a|2c1b18|blazerAndSweater|262e33|d1d4f9||beardLight|serious
viktor|shortFlat|ffdbb4|4a312c|blazerAndShirt|262e33|c9e4c5||beardMedium|serious
vera|bob|ffdbb4|e8e1e1|blazerAndShirt|262e33|ffd5dc|round||
ada|curvy|ae5d29|2c1b18|blazerAndSweater|5199e4|ffffb1|prescription01||
alien|sides|8fd46b|8fd46b|shirtVNeck|929598|3c3a6e|||twinkle
muro|winterHat02|edb98a|4a312c|collarAndSweater|929598|b8aea3||beardMedium|serious
kamikaze|shavedSides|d08b5b|c93305|graphicShirt|262e33|ff8a75|||grimace
cambista|theCaesarAndSidePart|edb98a|2c1b18|blazerAndShirt|25557c|a7e0b0|wayfarers||
babbo|winterHat1|ffdbb4|ffffff|blazerAndShirt|c0262c|1f6f4a|round|beardMajestic|
nebbia|bigHair|f2d3b1|b7bcc4|hoodie|929598|cfd6de|||serious
baro|shortWaved|edb98a|2c1b18|blazerAndShirt|5b2a86|f4d35e|sunglasses|moustacheFancy|twinkle
carlsen|shortWaved|edb98a|724133|blazerAndShirt|262e33|1f7a6e|||
kasparov|shortCurly|edb98a|2c1b18|blazerAndShirt|262e33|a63d2f|||
caruana|shortCurly|edb98a|4a312c|blazerAndShirt|262e33|2b5f9e|prescription02||
nakamura|shortFlat|edb98a|2c1b18|blazerAndShirt|262e33|6b7f23||beardLight|
fischer|theCaesarAndSidePart|ffdbb4|a55728|blazerAndShirt|262e33|7a3e8e|||
tal|sides|ffdbb4|2c1b18|blazerAndShirt|262e33|a33a63|||
`.trim().split("\n");

mkdirSync("public/avatars", { recursive: true });
for (const row of ROWS) {
  const [id, top, skin, hair, clothing, clothes, bg, glasses, beard, mouth] = row.split("|");
  let svg = createAvatar(avataaars, {
    seed: id,
    top: [top], topProbability: 100,
    skinColor: [skin], hairColor: [hair],
    clothing: [clothing], clothesColor: [clothes],
    hatColor: [id === "babbo" ? "c0262c" : "3c4f5c"],
    backgroundColor: [bg],
    eyes: ["default"], eyebrows: [mouth === "serious" ? "flatNatural" : "defaultNatural"],
    mouth: [mouth || "smile"],
    ...(glasses ? { accessories: [glasses] } : {}),
    accessoriesColor: ["262e33"],
    accessoriesProbability: glasses ? 100 : 0,
    ...(beard ? { facialHair: [beard], facialHairColor: [hair] } : {}),
    facialHairProbability: beard ? 100 : 0,
  }).toString();
  if (id === "alien") {
    svg = svg.replace("</svg>", '<g stroke="#8fd46b" stroke-width="6" fill="#d6ff5c"><path fill="none" d="M110 45L85 14M170 45l25-31"/><circle cx="85" cy="14" r="9"/><circle cx="195" cy="14" r="9"/></g></svg>');
  }
  writeFileSync(`public/avatars/${id}.svg`, svg);
}
console.log(`${ROWS.length} avatar creati`);
