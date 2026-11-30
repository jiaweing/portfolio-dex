import { P, round, screen, type Type } from "./canvas";

/* The signs and the small pictures: the name over the door, the two neons,
   the certificate, the chair's wordmark, the cup's number and the bed's Z. */

export function createSigns(type: Type) {
  const { display, body, hand } = type;

  /* The name over the door */
  const sign = screen(640, 160, (ctx) => {
    ctx.fillStyle = P.paper3;
    ctx.fillRect(0, 0, 640, 160);
    ctx.fillStyle = P.ink;
    ctx.font = display(96);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("JIA WEI", 320, 86);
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
  const bubble = screen(256, 256, (ctx) => {
    ctx.strokeStyle = P.pink;
    ctx.fillStyle = P.pink;
    ctx.shadowColor = P.pink;
    ctx.shadowBlur = 22;
    ctx.lineWidth = 13;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.roundRect(36, 40, 184, 132, 36);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(84, 172);
    ctx.lineTo(70, 216);
    ctx.lineTo(122, 172);
    ctx.stroke();
    for (const x of [88, 128, 168]) {
      ctx.beginPath();
      ctx.arc(x, 106, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  });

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
    ctx.beginPath();
    ctx.arc(328, 246, 28, 0, Math.PI * 2);
    ctx.fill();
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
    bubble,
    diploma,
    secretlab,
    secretlabInk,
    n71,
    zed,
  };
}
