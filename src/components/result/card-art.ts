import type { PlateArtwork } from "@/components/Plate";
import { tidyCredit } from "@/lib/credit";

export interface CardSaint {
  slug: string;
  name: string;
  feastDay: string | null;
  image: PlateArtwork;
}

async function portrait(art: PlateArtwork) {
  // Keep licensed works and their full attribution together on the website.
  if (!art.generated && !/public domain|CC0/i.test(art.license ?? "")) return null;
  const image = new Image();
  image.src = art.src;
  try {
    await image.decode();
    return image;
  } catch {
    return null;
  }
}

const display = '"Cormorant Garamond Variable", Georgia, serif';
const sans = '"Inter Variable", sans-serif';

function nameLines(ctx: CanvasRenderingContext2D, name: string) {
  ctx.font = "600 100px " + display;
  const width = (text: string) => ctx.measureText(text).width;
  const words = name.split(" ");
  if (width(name) <= 910 || words.length === 1) return [name];
  // Balance two lines, leaving enough space for the longest names in the directory.
  let best = [name];
  let longest = width(name);
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const size = Math.max(...pair.map(width));
    if (size < longest) {
      longest = size;
      best = pair;
    }
  }
  ctx.font = "600 " + Math.min(90, Math.floor(91000 / longest)) + "px " + display;
  return best;
}

export async function drawCard(canvas: HTMLCanvasElement, saint: CardSaint) {
  const [image] = await Promise.all([
    portrait(saint.image),
    document.fonts.load("600 100px " + display, saint.name).catch(() => []),
    document.fonts.load("500 34px " + sans).catch(() => []),
  ]);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const gold = "#b4823e";
  const wine = "#782f2c";
  const paper = "#fffaee";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = wine;
  ctx.fillRect(0, 1150, 1080, 200);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, 1020, 1290);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(41, 41, 998, 1268);
  ctx.font = "500 32px " + sans;
  ctx.fillText("M Y   S A I N T   M A T C H", 540, 120);

  ctx.save();
  ctx.translate(540, 505);
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 120; i++) {
    ctx.rotate(Math.PI / 60);
    ctx.moveTo(0, 269);
    ctx.lineTo(0, i % 2 ? 295 : i % 6 ? 317 : 341);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 253, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 242, 0, Math.PI * 2);
  ctx.clip();
  if (image) {
    const { naturalWidth: w, naturalHeight: h } = image;
    const side = Math.min(w, h);
    ctx.drawImage(image, (w - side) / 2, (h - side) * 0.2, side, side, -242, -242, 484, 484);
  } else {
    ctx.fillRect(-242, -242, 484, 484);
    ctx.fillStyle = "#f4d69d";
    ctx.fillRect(-18, -155, 36, 320);
    ctx.fillRect(-105, -70, 210, 36);
  }
  ctx.restore();

  const lines = nameLines(ctx, saint.name);
  lines.forEach((line, i) => ctx.fillText(line, 540, 947 + (lines.length === 2 ? i * 88 - 44 : 0), 915));
  ctx.font = "500 32px " + sans;
  ctx.fillStyle = "#614737";
  ctx.fillText(saint.feastDay ? "Feast day  ·  " + saint.feastDay : "Saint Discovery Quiz", 540, 1080);
  ctx.fillStyle = paper;
  ctx.font = "500 42px " + sans;
  ctx.fillText("saintdiscoveryquiz.com", 540, 1210);
  ctx.font = "500 22px " + sans;
  const credit = tidyCredit(saint.image.credit);
  const attribution = credit && credit.length < 68 ? credit + " · Public domain" : "Public domain artwork";
  ctx.fillText(!image ? "Cross by Saint Discovery" : saint.image.generated
    ? "AI-generated illustration by Saint Discovery" : attribution, 540, 1270, 910);

  return new Promise<File>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) return reject(new Error("Image unavailable"));
      resolve(new File([blob], saint.slug + "-saint-match.png", { type: "image/png" }));
    }, "image/png");
  });
}
