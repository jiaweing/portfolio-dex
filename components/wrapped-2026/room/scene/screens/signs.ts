import { type Ctx, fillDisc, P, round, screen, type Type } from "./canvas";
import { FRAME_PHOTO } from "./photo";

/* The signs and the small pictures: the name over the door, the two neons,
   the certificate, the bedside photo, the chair's wordmark, the cup's
   number and the bed's Z. */

/** "hello" in one stroke, in a 512 by 220 frame less its margin: where
    the pen starts, then each curve as two handles and an end */
const HELLO = [
  48, 140, 80, 130, 128, 80, 128, 48, 128, 26, 106, 24, 102, 46, 99, 80, 96,
  120, 94, 150, 102, 112, 120, 96, 134, 98, 150, 100, 146, 130, 148, 142, 150,
  152, 162, 152, 172, 146, 190, 136, 210, 120, 206, 106, 203, 92, 180, 96, 178,
  118, 176, 142, 196, 156, 220, 140, 244, 124, 268, 76, 266, 46, 264, 24, 242,
  26, 242, 52, 242, 90, 238, 150, 262, 150, 272, 150, 280, 144, 286, 138, 304,
  118, 326, 76, 324, 46, 322, 24, 300, 26, 300, 52, 300, 90, 296, 150, 322, 150,
  334, 150, 344, 140, 350, 128, 356, 110, 372, 100, 386, 100, 404, 100, 410,
  128, 398, 146, 388, 160, 360, 156, 358, 136, 356, 116, 372, 102, 388, 104,
  402, 106, 422, 104, 444, 96,
];

function helloPath(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(HELLO[0], HELLO[1]);
  for (let i = 2; i < HELLO.length; i += 6) {
    ctx.bezierCurveTo(
      HELLO[i],
      HELLO[i + 1],
      HELLO[i + 2],
      HELLO[i + 3],
      HELLO[i + 4],
      HELLO[i + 5]
    );
  }
}

export function createSigns(type: Type, name = "JIA WEI") {
  const { display, body, hand } = type;

  /* The name over the door, brought down to fit when it is a long one */
  const sign = screen(640, 160, (ctx) => {
    ctx.fillStyle = P.paper3;
    ctx.fillRect(0, 0, 640, 160);
    ctx.fillStyle = P.ink;
    ctx.font = display(96);
    const wide = ctx.measureText(name).width;
    if (wide > 600) {
      ctx.font = display(Math.floor((96 * 600) / wide));
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 320, 86);
  });

  /* Two neon signs, drawn as glowing lines on nothing */
  const dream = screen(512, 220, (ctx) => {
    ctx.font = hand(170);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    // White neon: a soft cool edge so it still reads on the cream wall,
    // then the white tube and its glow
    ctx.strokeStyle = "oklch(0.78 0.02 250)";
    ctx.lineWidth = 16;
    ctx.strokeText("dream", 256, 104);
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 24;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 11;
    ctx.strokeText("dream", 256, 104);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.fillText("dream", 256, 104);
  });
  /* The "hello" over the bed: a pink neon speech bubble with one unbroken
     line of white script inside it, our own, bent the way a neon tube is.
     Each tube is lit like "dream": a deeper edge, the tube and its glow,
     then a crisp core. */
  const hello = screen(512, 300, (ctx) => {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const tube = (
      path: () => void,
      colour: string,
      glow: string,
      width: number,
      blur = 0
    ) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.shadowColor = glow;
      ctx.shadowBlur = blur;
      path();
      ctx.stroke();
    };
    // The bubble: a rounded box with its tail down to the left, in one line
    const bubble = () => {
      ctx.beginPath();
      ctx.moveTo(150, 236);
      ctx.lineTo(424, 236);
      ctx.arcTo(482, 236, 482, 178, 58);
      ctx.lineTo(482, 82);
      ctx.arcTo(482, 24, 424, 24, 58);
      ctx.lineTo(88, 24);
      ctx.arcTo(30, 24, 30, 82, 58);
      ctx.lineTo(30, 178);
      ctx.arcTo(30, 236, 88, 236, 58);
      ctx.lineTo(100, 236);
      ctx.lineTo(82, 278);
      ctx.closePath();
    };
    tube(bubble, "oklch(0.55 0.2 352)", P.pink, 16);
    tube(bubble, P.pink, P.pink, 11, 24);
    tube(bubble, "oklch(0.88 0.08 352)", P.pink, 5);
    // The script, centred in the box
    ctx.translate(10, 38);
    const script = () => helloPath(ctx);
    tube(script, "oklch(0.78 0.02 250)", "#ffffff", 16);
    tube(script, "#ffffff", "#ffffff", 11, 24);
    tube(script, "#ffffff", "#ffffff", 8);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  });

  /* The photo in the little frame by the bed: a cream mount, and Jia Wei at
     the sea inside it once the picture has loaded. Until then the window
     shows a warm sky. */
  let face: HTMLImageElement | null = null;
  const photo = screen(256, 320, (ctx) => {
    ctx.fillStyle = "oklch(0.95 0.02 85)";
    ctx.fillRect(0, 0, 256, 320);
    const [x, y, w, h] = [40, 44, 176, 220];
    if (face) {
      ctx.drawImage(face, x, y, w, h);
    } else {
      ctx.fillStyle = "oklch(0.78 0.09 235)";
      ctx.fillRect(x, y, w, h);
    }
    // The bevel of the window cut in the mount
    ctx.strokeStyle = "oklch(0.86 0.03 80)";
    ctx.lineWidth = 4;
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  });
  if (FRAME_PHOTO && typeof Image !== "undefined") {
    const img = new Image();
    img.onload = () => {
      face = img;
      photo.draw(1);
    };
    img.src = FRAME_PHOTO;
  }

  /* The certificate in the frame */
  const diploma = screen(420, 320, (ctx) => {
    ctx.fillStyle = P.paper3;
    ctx.fillRect(0, 0, 420, 320);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, 388, 288);
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 368, 268);
    ctx.fillStyle = P.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = body(21, 700);
    ctx.fillText("BSc (Hons) Computing Science", 210, 84);
    ctx.font = display(48);
    ctx.fillText("DISTINCTION", 210, 152);
    ctx.fillStyle = "oklch(0.6 0.02 62)";
    round(ctx, 96, 184, 228, 9, 4);
    ctx.fill();
    round(ctx, 130, 206, 160, 9, 4);
    ctx.fill();
    ctx.fillStyle = P.amber;
    fillDisc(ctx, 328, 246, 28);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4;
    ctx.stroke();
  });

  /* The maker's name on the two chairs: on their backrests and head pillows.
     Pale for a dark cushion, dark for the white backrest. */
  const wordmark = (colour: string) =>
    screen(320, 128, (ctx) => {
      ctx.fillStyle = colour;
      // A small pointed shield, then the name in two lines beside it
      ctx.beginPath();
      ctx.moveTo(14, 22);
      ctx.lineTo(96, 22);
      ctx.lineTo(96, 58);
      ctx.lineTo(55, 108);
      ctx.lineTo(14, 58);
      ctx.closePath();
      ctx.fill();
      ctx.font = body(48, 800);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.letterSpacing = "3px";
      ctx.fillText("SECRET", 112, 62);
      ctx.fillText("LAB", 112, 112);
    });
  const secretlab = wordmark("oklch(0.9 0.01 90)");
  const secretlabInk = wordmark("oklch(0.42 0.012 270)");

  /* The number on the cup */
  const n71 = screen(128, 128, (ctx) => {
    ctx.fillStyle = P.lime;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = P.ink;
    ctx.font = display(78);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("71", 64, 70);
  });

  /* A letter Z, for the bed */
  const zed = screen(128, 128, (ctx) => {
    ctx.fillStyle = P.paper3;
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 10;
    ctx.lineJoin = "round";
    ctx.font = display(100);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText("Z", 64, 70);
    ctx.fillText("Z", 64, 70);
  });

  return {
    sign,
    dream,
    hello,
    photo,
    diploma,
    secretlab,
    secretlabInk,
    n71,
    zed,
  };
}
