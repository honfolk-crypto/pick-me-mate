/**
 * The badges on graphics card fan hubs: which mark each fan of a line carries, drawn on the hub's disc. Checked against
 * the makers' pictures (docs/GPU_LOOKS.md). The ASUS, ROG and MSI dragon outlines are from Simple Icons (CC0); the
 * others are redrawn by eye. A hub that carries no mark on the real card, or that no picture shows, gets none here.
 *
 * Marks are drawn in a circle of radius 1 about the middle of the disc, x right and y down.
 */
import type { GpuLookId } from './gpuLookList';

type Ctx = CanvasRenderingContext2D;
type P = [number, number];
export type Draw = (g: Ctx, ink: string) => void;

export interface Badge {
  draw: Draw;
  /** Colour of the mark. */
  ink: string;
  /** Colour of the disc behind it where it differs from the look's hub. */
  disc?: string;
  /** The same on the white version of the card. */
  white?: string;
  /** Only the hub's metal finish: the real one has no name or logo. */
  plain?: 1;
  /** This colour on white cards too. */
  keep?: 1;
}

export const ASUS = 'M23.904 10.788V9.522h-4.656c-.972 0-1.41.6-1.482 1.182v.018-1.2h-1.368v1.266h1.362zm-6.144.456l-1.368-.078v1.458c0 .456-.228.594-1.02.594H14.28c-.654 0-.93-.186-.93-.594v-1.596l-1.386-.102v1.812h-.03c-.078-.528-.276-1.14-1.596-1.23L6 11.22c0 .666.474 1.062 1.218 1.14l3.024.306c.24.018.414.09.414.288 0 .216-.18.24-.456.24H5.946V11.22l-1.386-.09v3.348h5.646c1.26 0 1.662-.654 1.722-1.2h.03c.156.864.912 1.2 2.19 1.2h1.41c1.494 0 2.202-.456 2.202-1.524zm4.398.258l-4.338-.258c0 .666.438 1.11 1.182 1.17l3.09.24c.24.018.384.078.384.276 0 .186-.168.258-.516.258h-4.212v1.29h4.302c1.356 0 1.95-.474 1.95-1.554 0-.972-.534-1.338-1.842-1.422zm-10.194-1.98h1.386v1.266h-1.386zM3.798 11.07l-1.506-.15L0 14.478h1.686zm7.914-1.548h-4.23c-.984 0-1.416.612-1.518 1.2v-1.2H3.618c-.33 0-.486.102-.642.33l-.648.936h9.384Z';
export const ROG = 'M21.3906 5.5833c-1.3467.0115-3.4338.19541-5.9375.97657-1.6024.49851-3.916 2.74203-8.22459 6.90823-.56973.3204-2.67017-.8912-3.88085-1.461 0 0 1.9929 3.1699 2.70507 4.0957 1.06825 1.46 3.02735 2.3145 3.02735 2.3145-.17804-.1781-1.53019-1.6029-1.92188-2.4219-.24926-.3917.03418-.9624 1.95703-2.3867C10.86 12.3268 17.0569 7.09358 23.0391 5.66924c0 0-.601-.09488-1.6485-.08593V5.5833ZM24 7.7708c-2.0653.21366-4.06.81878-5.9473 1.70899C14.2783 11.2602 7.9043 15.8177 7.9043 15.8177c.28486.178.5706.3556.85546.498 3.06234 1.3531 7.58484 2.1716 8.43944 1.8867 2.3858-.7833 5.056-5.8026 5.875-8.1172 0 0-2.4933.9968-5.0215 2.1719-2.1009.9971-4.414 2.1368-4.414 2.1368l5.875-1.7813s-1.5676 3.7036-3.6328 4.1309c-2.0653.4273-5.6973-1.0332-5.6973-1.0332.2849-.2493 4.1302-3.0629 13.1035-6.73051.3917-.28487.6417-.74608.7129-1.20898V7.7708ZM0 11.2942c.35608.9615.8194 1.8525 1.35352 2.7071.64094.819 3.27477 1.4952 3.63086 1.5664C3.34638 14.4282 0 11.2942 0 11.2942Z';
export const DRAGON =
  'M16.362 10.042c-1.044.56-2.193 1.05-3.7 1.142a4.26 4.26 0 0 1-2.321-.556c-.155-.09-.51-.26-.503-.457.011-.242.582-.303.816-.306 5.262-.178 6.29-2.472 6.286-2.563 0-.083-.09.011-.09.011-1.38 1.777-4.937 1.973-4.937 1.973-.877.121-1.761-.08-2.215-.529a.794.794 0 0 1-.215-.39c-.102.122-.17.25-.291.379-.114.128-.458.499-.484.06-.019-.325.076-.393.2-.586a5.178 5.178 0 0 1 .193-.276c.374-.49.684-.997 1.123-1.402.037-.038.11-.075.09-.11a6.221 6.221 0 0 0-3.624 4.166 6.508 6.508 0 0 0-.23 1.72c0 .62.082 1.209.21 1.75.258 1.073.56 1.817 1.033 2.66.155-.211.219-.491.306-.752.098-.276.166-.642.302-.87.321-.528 2.079-.396 1.599-.763a3.613 3.613 0 0 1-.397-.359 7.083 7.083 0 0 1-.673-.831c-.412-.582-.756-1.285-.79-2.2.469 1.21 1.18 2.222 2.313 2.774.378.182.813.378 1.323.367-1.341-.253-2.162-1.285-2.717-2.374-.087-.17-.208-.332-.25-.476a.4.4 0 0 1-.011-.189c.076-.336.484-.17.726-.083a8.489 8.489 0 0 0 3.602.438 6.678 6.678 0 0 0 1.874-.476c.545-.227 1.04-.518 1.452-.896m-2.34 2.657a8.001 8.001 0 0 1-2.4-.189 3.969 3.969 0 0 1-1.754-.865c-.181-.166-.295-.469-.597-.397-.026.22.151.378.272.514a3.507 3.507 0 0 0 1.573.896c.835.257 2.003.283 2.906.038M11.35 10.22c-.178 0-.771-.098-.786.098-.012.121.245.212.381.25.53.136 1.255.086 1.784.037a8.515 8.515 0 0 0 2.098-.465c.99-.362 1.795-.88 2.457-1.55.181-.18.162-.234-.034-.067a6.365 6.365 0 0 1-1.769 1.032c-1.172.472-2.517.665-4.131.665m6.576-6.717c.136.034.299.027.37.068.133.08.133.273.224.431-.54.091-.718-.302-.972-.585.091.007.227.052.378.086M7.325 16.57c-.393-.613-2.39-3.19-.832-6.989 2.128-5.178 7.88-3.772 8.421-3.557.064-.434.257-.884.764-.994a1.712 1.712 0 0 1 .612 0c-.522.193-1.077.427-1.05.976.022.49.52.835.936.91 0 0 .33.072.567-.075a.019.019 0 0 0 .016-.012c.064-.037.12-.075.204-.105a.979.979 0 0 1 .529-.023c.049.011.143.09.227.087.052 0 .136-.076.211-.087.2-.038.397.072.582.147.125.053.465.099.488.273.011.12-.178.264-.28.34a1.765 1.765 0 0 1-.423.23c.56-.045 1.682-.48 1.512.246-.015.076-.057.14-.042.178.578-.197.76-.685.673-1.372-.076.022-.14.17-.2.215v-.004c0-.196.01-.491-.125-.612.068.359-.121.53-.382.654a6.176 6.176 0 0 0-.695-.975c-.027.113-.012.26-.046.37a.518.518 0 0 0-.438-.351c-.129-.02-.272.022-.427 0-.2-.034-.431-.174-.446-.325-.027-.25.423-.367.65-.428.049.163.117.295.17.45a1.693 1.693 0 0 1 .964-.43c.102 0 .329.037.363.113.079.162-.129.355-.19.427-.037.038-.098.08-.079.102.39-.102.567-.355.84-.544.143.189.196.59.173.858.31-.303.318-.824.291-1.376a1.761 1.761 0 0 1 .749.597 1.943 1.943 0 0 0-.68-.756c-.1-.064-.228-.094-.303-.166-.068-.068-.151-.303-.242-.322-.113-.022-.265.11-.397.118-.238.019-.367-.144-.416-.378-.578.158-.8-.197-.937-.632-.023-.075-.023-.18-.06-.264-.042-.106-.273-.212-.394-.257a1.092 1.092 0 0 0-.548-.068c-.17.026-.294.113-.491.12-.476.027-.971-.18-1.357-.37A8.289 8.289 0 0 1 12.896.113c-.03-.038-.053-.094-.11-.113.125.385.348.707.556 1.005.639.915 1.47 1.58 2.283 2.215a1.308 1.308 0 0 1-.805-.208 4.165 4.165 0 0 1-.65-.416c-.85.726-2.548.81-3.916 1.134.567-.019 1.417.163 1.916.246h-.015c-2.389.094-4.449.794-5.877 2.147.37-.136.706-.306 1.118-.405-.59.537-1.171 1.096-1.644 1.75-.468.647-.967 1.33-.986 2.404.287-.28.578-.642.979-.847a13.108 13.108 0 0 0-.85 2.268c-.197.718-.492 1.913-.02 2.582.03-.238.03-.51.19-.624.28.661.76 1.996 2.26 3.319m5.68-14.095c.114.102.333.273.465.265.208 0 .314-.189.458-.272-.719-.321-1.388-.786-2.034-1.168.098.151.227.28.355.435.239.272.477.506.756.74m-8.05 5.16c.075.155 0 .366.011.517.234-.635.688-1.134 1.119-1.572.023-.026.087-.08.049-.072-.227.11-.355.314-.665.34-.174-.196-.174-.793.06-.922.288.087.477-.162.446-.427-.056-.423-.578-.707-.816-.877.125.159.367.303.423.537.02.083.015.242-.075.268-.133.038-.208-.11-.34-.09-.114.018-.167.219-.19.359a2.76 2.76 0 0 0-.03.529c0 .087.034.219-.03.283-.08-.038-.098-.136-.132-.215-.125-.276-.34-.647-.254-1.013.057-.023.163.007.2-.03.02-.227-.143-.443-.29-.586a.983.983 0 0 0-.926-.227c.211.038.68.068.684.302 0 .087-.102.212-.129.28-.166.408.023.93.22 1.194.113.152.28.295.181.575-.128-.008-.246-.09-.363-.155-.166-.095-.34-.185-.423-.329-.083-.162-.09-.325-.204-.446-.284-.321-.896-.544-1.342-.272.378-.011.73.011.877.26a1.119 1.119 0 0 1 .12.454c.008.068-.01.16.023.208.057.098.235.083.34.144.14.08.227.298.382.435a1.02 1.02 0 0 0 .133.102c.242.143.816.196.937.446m3.046 10.057c-.578.306-.914.907-.986 1.67.113-.302.43-.46.767-.615.216-.099.601-.197.662-.397.053-.155.037-.405-.038-.507-.083-.113-.227-.147-.405-.15m1.406 2.683a1.708 1.708 0 0 0-.907 1.38c.117-.28.424-.398.734-.53.189-.076.517-.162.578-.317.045-.125.045-.326-.023-.416-.064-.095-.283-.167-.382-.121m1.701 1.625c-.321.287-.506.88-.476 1.444.08-.321.325-.446.605-.631.162-.102.491-.261.552-.42a.469.469 0 0 0-.118-.461c-.181-.151-.453-.026-.567.072m2.627.567c-.313.276-.415.831-.34 1.432.076-.302.238-.45.454-.635.128-.113.332-.264.374-.42.068-.256-.208-.51-.491-.377m.544-6.085c.174.022.34.113.476.158.011-.049-.05-.071-.08-.098-.385-.329-1.277-.196-1.473.208.034.072.155.076.173.162.016.091-.117.223-.185.295-.177.193-.344.303-.544.439-.098.068-.185.181-.302.17.06-.238.189-.333.29-.537.076-.136.25-.499.152-.646-.057-.095-.355-.046-.4-.151-.039-.087.03-.197.079-.25.14-.151.43-.234.687-.287-.393 0-1.103.132-1.27.457-.113.22-.015.53.231.556.095.306-.151.684-.333.824a.344.344 0 0 1-.15.083c-.303.038-.22-.31-.296-.53-.026-.075-.075-.139-.12-.2-.084.783.086 1.554.264 2.17-.019-.215.015-.43.151-.495.31-.151.726.075 1.089.098.378.019.597-.212.858-.22.136 0 .234.092.359.061.087-.022.159-.181.234-.28a1.017 1.017 0 0 1 .265-.256c.359-.208.73.075.967.208-.211-.39-.914-.688-1.451-.428-.113.053-.204.193-.336.265-.205.121-.48.087-.745.076-.09-.008-.189.019-.26-.042.067-.34.392-.351.634-.499.348-.208.68-.525.718-1.02 0-.068-.026-.163.027-.227.049-.068.174-.076.29-.06m3.138 5.204c-.136-.17-.446-.125-.488.087-.038.215.151.438.284.574a1.126 1.126 0 0 0 .514.36c.011 0 .019.018.022 0a1.01 1.01 0 0 1-.215-.477c-.038-.211-.026-.43-.12-.548m.585-9.343c.359.026.847.14.979.348-.087-.284-.631-1.867-3.156-1.758.503.151 1.077.321 1.512.597.132.08.325.204.302.405-.026.223-.446.434-.748.457-.325.023-.575-.128-.764-.227.321.409.847.715 1.591.635-.018-.094-.143-.204-.09-.347.038-.099.2-.125.374-.114m2.086 6.04c-.098.023-.219.163-.208.302.02.19.254.28.465.265a1.175 1.175 0 0 0 .718-.291c-.396.102-.672-.34-.975-.276m.34-.922c.235-.34.31-.896.393-1.414.042-.276.08-.529.16-.733.09-.22.241-.393.294-.616.05-.216-.038-.37-.113-.548-.174-.4-.348-.798-.673-1.002-.386-.245-.987-.177-1.535-.132a18.282 18.282 0 0 0-.767.076 5.216 5.216 0 0 1-.794.064c-1.096-.02-1.727-.548-1.848-1.542 0 0 0-.012-.011-.008-.151.99.408 1.576 1.21 1.75.064.136.21.257.162.446-.053.227-.424.234-.684.2a1.425 1.425 0 0 1-.658-.28 3.383 3.383 0 0 1-.854-1 2.699 2.699 0 0 0 2.721 1.836c.48-.034.919-.14 1.3-.287-.555 0-1.292.019-1.451-.367a.503.503 0 0 1 .06-.438c.47.056.889-.046 1.282-.068a2.744 2.744 0 0 1 .96.117 1.22 1.22 0 0 1 .642.438c.272.4.303.987.204 1.561a7.181 7.181 0 0 1-.453 1.41c-.37.922-1.111 2.317-1.697 2.835-.703.593-1.584.937-2.608 1.202a6.66 6.66 0 0 1-1.323.208c-1.054.045-1.901-.102-2.46-.598a2.445 2.445 0 0 1-.605-.914 6.474 6.474 0 0 1-.363-3.04c-.038-.007-.064.035-.083.046-.03.03-.057.065-.09.091-.371.333-1.146.813-1.834.488a.635.635 0 0 1-.314-.288c-.189-.363.095-.676.314-.846.162-.125.382-.284.654-.216.162.038.416.246.416.416 0 .098-.223.28-.394.28-.177 0-.29-.144-.377-.227-.016-.027-.046-.087-.087-.06-.19.83.986.8 1.39.404.348-.34.48-1.062.163-1.52-.189-.264-.54-.366-.93-.31-.347.053-.812.152-1.028.314-.302.235-.34.726-.46 1.111a3.651 3.651 0 0 1-.454.972c-.027.038-.072.064-.065.11.465.03.862.15 1.002.487a.907.907 0 0 1 .038.465c-.065.302-.238.555-.102.915.226.597 1.092.71 1.36 1.254.114.223.091.537.235.756.177.269.597.238.986.303.22.045.439.09.605.192.321.19.332.632.718.768.23.075.43-.038.624-.091.15-.042.31-.064.453-.09.337-.054.582.026.9.12a1.406 1.406 0 0 0 .895 0c.257-.098.443-.276.643-.438.408-.325.809-.631 1.353-.805.552-.174 1.21-.261 1.512-.643a2.124 2.124 0 0 0 .302-.839c.14-.631.344-1.202.639-1.652.151-.226.37-.4.525-.623m1.24-4.12c-.087.117-.28.132-.408.212-.027.46.476-.02.408-.216m.19 2.192c-.186.121-.553-.064-.711.095-.084.605.653.159.729-.068 0-.015 0-.03-.023-.027';

/** An outline from a 24 x 24 icon, scaled so the icon is `size` wide. */
export const icon = (path: string, size: number): Draw => (g, ink) => {
  g.save();
  g.scale(size / 24, size / 24);
  g.translate(-12, -12);
  g.fillStyle = ink;
  g.fill(new Path2D(path));
  g.restore();
};
const fill = (g: Ctx, ink: string, ...shapes: P[][]) => {
  g.fillStyle = ink;
  for (const s of shapes) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fill();
  }
};
const stroke = (g: Ctx, ink: string, w: number, ...runs: P[][]) => {
  g.strokeStyle = ink;
  g.lineWidth = w;
  g.lineJoin = 'miter';
  for (const s of runs) {
    g.beginPath();
    s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
};
const circle = (g: Ctx, ink: string, w: number, r: number, a0 = 0, a1 = Math.PI * 2) => {
  g.strokeStyle = ink;
  g.lineWidth = w;
  g.beginPath();
  g.arc(0, 0, r, a0, a1);
  g.stroke();
};
/** Words set to a width, at a height (canvas text is sized in whole pixels, so it is drawn large and scaled down). */
export const word = (text: string, width: number, y = 0, style = 'italic 800'): Draw => (g, ink) => {
  g.save();
  g.font = `${style} 100px "Arial Narrow", "Roboto Condensed", Arial, sans-serif`;
  const k = width / g.measureText(text).width;
  g.translate(0, y);
  g.scale(k, k);
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 0, 5);
  g.restore();
};
const all = (...d: Draw[]): Draw => (g, ink) => d.forEach((f) => f(g, ink));
const turn = (p: P[]): P[] => p.map(([x, y]) => [-x, -y]);

export const tuf: Draw = (g, ink) => {
  const at = (p: P[]): P[] => p.map(([x, y]) => [(x - 443) / 88, (y - 344) / 88]);
  fill(
    g,
    ink,
    at([[390, 302], [411, 309], [411, 361], [390, 354]]),
    at([[416, 311], [441, 321], [441, 391], [416, 379]]),
    at([[447, 321], [470, 311], [470, 379], [447, 391]]),
    at([[475, 307], [497, 299], [497, 319], [475, 328]]),
    at([[475, 334], [496, 326], [496, 347], [475, 357]]),
  );
};
/** The fine ring with ticks round the edge of TUF hubs. */
const notches: Draw = (g, ink) => {
  for (let i = 0; i < 4; i++) circle(g, ink, 0.035, 0.84, (i / 4) * Math.PI * 2 + 0.1, ((i + 1) / 4) * Math.PI * 2 - 0.1);
  for (let i = 0; i < 12; i++) {
    const [c, s] = [Math.cos((i / 12) * Math.PI * 2), Math.sin((i / 12) * Math.PI * 2)];
    stroke(g, ink, 0.03, [[c * 0.86, s * 0.86], [c * 0.95, s * 0.95]]);
  }
};
const dashRing = (n: number, gap: number, w = 0.05): Draw => (g, ink) => {
  for (let i = 0; i < n; i++) circle(g, ink, w, 0.9, (i / n) * Math.PI * 2 + gap, ((i + 1) / n) * Math.PI * 2 - gap);
};
export const pnyMark: Draw = (g, ink) =>
  stroke(
    g,
    ink,
    0.08,
    [[-0.78, -0.15], [-0.35, -0.15], [-0.3, -0.1], [-0.3, -0.01], [-0.35, 0.04], [-0.69, 0.04], [-0.74, 0.08], [-0.74, 0.19]],
    [[-0.19, 0.19], [-0.19, -0.14], [0.17, 0.14], [0.17, -0.19]],
    [[0.25, -0.17], [0.51, 0.05], [0.77, -0.17]],
    [[0.51, 0.03], [0.51, 0.19]],
  );
/** XFX's small X, off to one side of the hub. */
const xfx: Draw = (g, ink) => {
  const at = (...p: P[]): P[] => p.map(([x, y]) => [0.46 + x * 0.2, y * 0.2]);
  fill(g, ink, at([-1, -0.62], [-0.45, -0.62], [0.2, 0], [-0.45, 0.62], [-1, 0.62], [-0.3, 0]), at([0.5, -0.62], [1, -0.62], [0.42, -0.1], [0.15, -0.32]), at([0.42, 0.1], [1, 0.62], [0.5, 0.62], [0.15, 0.32]));
};
/** XFX's name as it is moulded on the edge: the arrow-like X at both ends, a leaning stroke and two bars between. */
export const xfxWord: Draw = (g, ink) => {
  const mark = (c: number) => (...p: P[]): P[] => p.map(([x, y]) => [c + (x - 200) * 0.00225, (y - 200) * 0.0026]);
  for (const c of [-0.7, 0.7]) {
    const at = mark(c);
    fill(g, ink, at([70, 133], [135, 133], [232, 201], [135, 268], [70, 268], [166, 201]), at([213, 169], [265, 133], [330, 133], [246, 191]), at([246, 210], [330, 268], [265, 268], [213, 233]));
  }
  fill(g, ink, [[-0.34, 0.175], [-0.1, -0.175], [0.02, -0.175], [-0.22, 0.175]], [[0.09, -0.12], [0.36, -0.12], [0.32, -0.045], [0.04, -0.045]], [[0, 0.03], [0.28, 0.03], [0.24, 0.105], [-0.05, 0.105]]);
};
/** CHALLENGER in its tall square letters, cut through like a stencil. Drawn 2 wide. */
export const challenger: Draw = (g, ink) => {
  const L: Record<string, P[][]> = {
    C: [[[1, 0.28], [1, 0], [0, 0], [0, 1], [1, 1], [1, 0.72]]],
    H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0.3, 0.5], [1, 0.5]]],
    A: [[[0, 1], [0, 0], [1, 0], [1, 1]], [[0.3, 0.6], [1, 0.6]]],
    L: [[[0, 0], [0, 1], [1, 1]]],
    E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0.3, 0.5], [0.85, 0.5]]],
    N: [[[0, 1], [0, 0], [1, 1], [1, 0]]],
    G: [[[1, 0.25], [1, 0], [0, 0], [0, 1], [1, 1], [1, 0.52], [0.6, 0.52]]],
    R: [[[0, 1], [0, 0], [1, 0], [1, 0.52], [0.3, 0.52]], [[0.6, 0.52], [1, 1]]],
  };
  g.save();
  g.lineCap = 'square';
  g.miterLimit = 1.5;
  [...'CHALLENGER'].forEach((c, i) => {
    const x = -0.965 + i * 0.2;
    stroke(g, ink, 0.05, ...L[c]!.map((l) => l.map(([a, b]): P => [x + a * 0.115, -0.125 + b * 0.25])));
  });
  g.restore();
};
/** The AORUS Master's hub: a bright rim round a fine ring, TUFO between them, and a faint globe or rays in the middle. */
const master = (mark: Draw, rays: boolean): Draw => (g, ink) => {
  circle(g, '#b9b6ae', 0.045, 0.965);
  circle(g, '#8d8b86', 0.018, 0.8);
  for (let i = 0; i < 9; i++) {
    g.save();
    g.rotate((i / 9) * Math.PI * 2);
    word('TUFO', 0.2, -0.875, '700')(g, '#8d8b86');
    g.restore();
  }
  if (rays)
    for (let i = 0; i < 90; i++) {
      const [c, s] = [Math.cos((i / 90) * Math.PI * 2), Math.sin((i / 90) * Math.PI * 2)];
      stroke(g, '#46525f', 0.018, [[c * 0.6, s * 0.6], [c * 0.77, s * 0.77]]);
    }
  else {
    circle(g, '#34363b', 0.02, 0.5);
    g.lineWidth = 0.02;
    for (const [rx, a] of [[0.18, 0.3], [0.36, 0.3], [0.18, 1.9], [0.36, 1.9]] as const) {
      g.beginPath();
      g.ellipse(0, 0, rx, 0.5, a, 0, Math.PI * 2);
      g.stroke();
    }
  }
  mark(g, ink);
};
const eagle: Draw = (g, ink) => {
  g.save();
  g.scale(0.85, 0.85);
  stroke(g, ink, 0.1, [[0.56, -0.62], [0.02, -0.22], [0, -0.42], [-0.44, 0.36], [-0.3, 0.66], [0.42, 0.24], [0.22, 0.12], [-0.12, 0.34], [-0.14, 0.2], [0.24, -0.16], [0.56, -0.62], [0.5, -0.56]]);
  g.restore();
};
export const taichi: Draw = (g, ink) => {
  // A tall hexagon in two halves, each closing on a bar down the middle.
  const half: P[] = [[0.08, -0.64], [-0.44, -0.34], [-0.44, 0.3], [-0.12, 0.48], [-0.12, -0.2], [-0.24, -0.13]];
  stroke(g, ink, 0.1, half, turn(half));
};
/** Steel Legend's mark as printed on the backplate: an outlined diamond with the S cut out of it. */
export const diamondS: Draw = (g, ink) => {
  const d = (r: number): P[] => [[0, -r], [r * 0.9, 0], [0, r], [-r * 0.9, 0]];
  fill(g, ink, d(1));
  fill(g, '#d3d6dc', d(0.88));
  fill(g, ink, d(0.78));
  stroke(g, '#d3d6dc', 0.13, [[0.4, -0.2], [-0.16, -0.2], [-0.34, -0.02], [0.34, 0.02], [0.16, 0.2], [-0.4, 0.2]]);
};
export const steelLegend: Draw = (g, ink) => {
  g.save();
  g.beginPath();
  g.arc(0, 0, 0.94, 0, Math.PI * 2);
  g.clip();
  fill(g, '#8d9299', [[-1, 0.25], [1, -0.45], [1, -0.05], [-1, 0.65]]);
  g.restore();
  const d = (r: number): P[] => [[0, -r], [r * 0.86, 0], [0, r], [-r * 0.86, 0]];
  fill(g, ink, d(0.8));
  fill(g, '#eceef1', d(0.7));
  fill(g, ink, d(0.6));
  stroke(g, '#eceef1', 0.13, [[0.24, -0.16], [0, -0.32], [-0.2, -0.13], [0.2, 0.13], [0, 0.32], [-0.24, 0.16]]);
};
/** A drawing shrunk about its middle. */
const scaled = (d: Draw, k: number): Draw => (g, ink) => {
  g.save();
  g.scale(k, k);
  d(g, ink);
  g.restore();
};
/** The bright rim and barbed cross behind the names on ASRock's Challenger hubs. */
const cross: Draw = (g) => {
  const grey = '#777b80';
  circle(g, '#dfe4e8', 0.075, 0.93, 0.27, Math.PI - 0.27);
  circle(g, '#dfe4e8', 0.075, 0.93, Math.PI + 0.27, Math.PI * 2 - 0.27);
  circle(g, grey, 0.03, 0.27, 0.6, Math.PI - 0.6);
  circle(g, grey, 0.03, 0.27, Math.PI + 0.6, Math.PI * 2 - 0.6);
  for (let i = 0; i < 4; i++) {
    const a = (i < 2 ? 0 : Math.PI) + (i % 2 ? -0.75 : 0.75);
    const [c, s] = [Math.cos(a), Math.sin(a)];
    stroke(g, grey, 0.07, [[c * 0.56, s * 0.56], [c * 0.8, s * 0.8]]);
    stroke(g, grey, 0.03, [[c * 0.36, s * 0.36], [c * 0.56, s * 0.56]], ...[0.4, 0.46, 0.52].map((r): P[] => [[c * r - s * 0.07, s * r + c * 0.07], [c * r + s * 0.07, s * r - c * 0.07]]));
  }
  fill(g, grey, [[-0.93, -0.12], [-0.78, 0], [-0.93, 0.12]], [[0.93, -0.12], [0.78, 0], [0.93, 0.12]]);
};
const G_CUTS: P[][] = [
  [[-0.56, -0.39], [-0.42, -0.51], [-0.35, -0.43], [0.64, -0.40], [0.64, -0.35], [0.54, -0.25], [-0.29, -0.25], [0.19, 0.26], [0.30, 0.26], [0.51, 0.52], [0.14, 0.53], [-0.55, -0.23]],
  [[-0.39, -0.52], [0.64, -0.51], [0.64, -0.42], [-0.32, -0.44]],
  [[-0.63, -0.35], [-0.58, -0.37], [-0.56, -0.21], [0.10, 0.49], [0.09, 0.53], [0.03, 0.52], [-0.64, -0.18], [-0.65, -0.30]],
  [[-0.63, 0.04], [-0.18, 0.51], [-0.48, 0.51], [-0.64, 0.37]],
  [[0.31, 0.06], [0.63, 0.05], [0.64, 0.38], [0.53, 0.49], [0.32, 0.25]],
];
/** The Gaming cards' G, cut from five slanted pieces. */
export const gigabyteG: Draw = (g, ink) => fill(g, ink, ...G_CUTS);
const msiTicks: Draw = (g) => {
  for (const a of [0.9, 2.2, 4.4]) circle(g, '#e0662f', 0.06, 0.86, a, a + 0.12);
};

/** Turned metal: light and dark wedges round the middle of the disc. */
const spun = (dark: string, light: string): Draw => (g) => {
  const c = g.createConicGradient(0.4, 0, 0);
  for (let i = 0; i <= 8; i++) c.addColorStop(i / 8, i % 2 ? light : dark);
  g.fillStyle = c;
  g.beginPath();
  g.arc(0, 0, 0.99, 0, Math.PI * 2);
  g.fill();
};
/** Words stretched sideways to `w`, at the height of plain ones about two thirds as wide. */
const wide = (text: string, w: number): Draw => (g, ink) => {
  g.save();
  g.scale(1.7, 1);
  word(text, w / 1.7, 0, '700')(g, ink);
  g.restore();
};
/** The dark turned disc on Prime hubs, with two bright arcs and rows of dashes. */
const PRIME_DISC: Draw = (g, ink) => {
  spun('#121315', '#3d4044')(g, ink);
  for (const a of [0, Math.PI]) {
    circle(g, ink, 0.05, 0.86, a - 1.3, a - 0.35);
    circle(g, ink, 0.025, 0.86, a + 0.75, a + 1.7);
    for (let i = 0; i < 4; i++) circle(g, ink, 0.09, 0.84, a + 0.2 + i * 0.11, a + 0.25 + i * 0.11);
  }
};
/** A dark metal disc turned with fine rings. */
const grooved = (dark: string, light: string, ring: string): Draw => (g, ink) => {
  spun(dark, light)(g, ink);
  for (let i = 0; i < 9; i++) circle(g, ring, 0.02, 0.18 + i * 0.09);
};
const silver = spun('#74787e', '#cdd0d4');
/** The Eagle's silver discs: EAGLE on a dark band over fine rings and dots, GIGABYTE in black inside two dial rings. */
const eagleDisc: Draw = (g, ink) => {
  spun('#74776f', '#b9bcb4')(g, ink);
  for (let i = 0; i < 12; i++) circle(g, '#5b5e59', 0.02, 0.14 + i * 0.07);
  g.fillStyle = '#34363a';
  for (let r = 0.21; r < 0.93; r += 0.09) {
    const n = Math.round(r * 40);
    // The dots cover all but the right hand side, where the rings show alone.
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      if (Math.cos(a) > 0.55) continue;
      g.beginPath();
      g.arc(Math.cos(a) * r, Math.sin(a) * r, 0.026, 0, Math.PI * 2);
      g.fill();
    }
  }
  circle(g, '#d0d2cc', 0.02, 0.66);
  g.fillStyle = '#26282a';
  g.fillRect(-0.98, -0.2, 1.96, 0.4);
  circle(g, '#3a3c3e', 0.07, 0.96);
  word('EAGLE', 1.6, 0, '700')(g, ink);
};
const eagleMaker: Draw = (g, ink) => {
  spun('#7b7e80', '#b4b7b9')(g, ink);
  circle(g, '#a9b0b8', 0.12, 0.83);
  circle(g, '#cfd2d4', 0.02, 0.6);
  circle(g, '#3a3c3e', 0.07, 0.96);
  word('GIGABYTE', 1.72, 0, '900')(g, ink);
};
const shift = (x: number, d: Draw): Draw => (g, ink) => {
  g.save();
  g.translate(x, 0);
  d(g, ink);
  g.restore();
};
/** Sapphire's PULSE, a heartbeat for its L, in a red ring. */
/** PULSE in its own square letters, the L a red heartbeat, one unit to each side of the middle. */
const pulseLetters = (size: number): Draw => (g, ink) => {
  g.save();
  g.scale(size, size);
  for (const p of [
    [[-0.96, 0.115], [-0.96, -0.08], [-0.72, -0.08], [-0.72, 0.02], [-0.9, 0.02]],
    [[-0.6, -0.115], [-0.6, 0.08], [-0.31, 0.08], [-0.31, -0.115]],
    [[0.66, -0.08], [0.31, -0.08], [0.31, 0], [0.62, 0], [0.62, 0.08], [0.27, 0.08]],
    [[1, -0.08], [0.73, -0.08], [0.73, 0.08], [1, 0.08]],
    [[0.73, 0], [0.98, 0]],
  ] as P[][]) stroke(g, ink, 0.072, p);
  stroke(g, '#dc3626', 0.07, [[-0.2, -0.115], [-0.2, 0.08], [-0.05, 0.08], [0.02, -0.1], [0.08, 0.24], [0.14, 0.09], [0.25, 0.09]]);
  shift(-0.6, word('SAPPHIRE', 0.72, -0.21, '600'))(g, ink);
  g.restore();
};
export const pulseWord = pulseLetters(1);
const pulse = all((g) => circle(g, '#e0461f', 0.07, 0.95), pulseLetters(0.82));
const pure: Draw = (g, ink) => {
  circle(g, '#8d9299', 0.05, 0.8);
  word('PURE', 1.05, 0.02, '900')(g, ink);
  shift(-0.26, word('SAPPHIRE', 0.5, -0.3, '700'))(g, ink);
};
export const both = (p: P[]): P[][] => [p, p.map(([x, y]) => [-x, y])];
/** The Nitro+ fox. */
export const fox: Draw = (g, ink) => {
  fill(
    g,
    ink,
    ...both([[-0.56, -0.57], [-0.34, -0.25], [-0.63, -0.37]]),
    [[-0.77, -0.37], [0, -0.09], [0.77, -0.37], [0.42, 0.2], [0, 0.36], [-0.42, 0.2]],
    ...both([[-0.73, -0.13], [-0.78, 0.17], [-0.34, 0.46], [-0.5, 0.1]]),
    [[-0.32, 0.32], [0, 0.46], [0.32, 0.32], [0.16, 0.6], [0, 0.78], [-0.16, 0.6]],
  );
  fill(g, '#b9bcc0', ...both([[-0.36, -0.07], [-0.08, 0.1], [-0.24, 0.12]]));
  stroke(g, '#b9bcc0', 0.035, [[-0.28, 0.46], [0, 0.6], [0.28, 0.46]]);
};
/** ZOTAC GAMING's horns. */
export const hornMark: Draw = (g, ink) =>
  fill(
    g,
    ink,
    ...both([[-0.36, -0.66], [-0.46, -0.32], [-0.54, -0.18], [-0.45, -0.14], [-0.54, 0.02], [-0.44, 0.2], [0, 0.68], [0, 0.42], [-0.22, 0.12], [-0.3, -0.16]]),
    ...both([[-0.54, 0.44], [-0.3, 0.48], [-0.1, 0.66], [-0.38, 0.58]]),
  );
export const falcon: Draw = (g, ink) => fill(g, ink, [[0.56, -0.62], [0.02, -0.22], [0, -0.42], [-0.44, 0.36], [-0.3, 0.66], [0.42, 0.24], [0.22, 0.12], [-0.12, 0.34], [-0.14, 0.2], [0.24, -0.16]]);

/** Marks printed on backplates and edges, about 2 wide. */
export const dragonMark = icon(DRAGON, 2);
/** The same in shiny foil, going from pink through yellow to green. */
export const dragonFoil: Draw = (g) => {
  const foil = g.createLinearGradient(0, 0, 0, 24);
  for (const [t, col] of [[0.05, '#ee86b6'], [0.35, '#f6bf9c'], [0.65, '#e6eea0'], [0.95, '#8fe3cf']] as const) foil.addColorStop(t, col);
  g.save();
  g.scale(1 / 12, 1 / 12);
  g.translate(-12, -12);
  g.fillStyle = foil;
  g.fill(new Path2D(DRAGON));
  g.restore();
};
/** Suprim's middle hub: its six-sided gem, scored on the silver. */
const gemHub: Draw = (g, ink) => {
  silver(g, ink);
  stroke(g, ink, 0.04, [[0, -0.72], [0.55, -0.38], [0.55, 0.38], [0, 0.72], [-0.55, 0.38], [-0.55, -0.38], [0, -0.72], [0, 0.72]], [[-0.55, -0.38], [0.55, 0.38]], [[0.55, -0.38], [-0.55, 0.38]], [[-0.55, 0], [0.55, 0]]);
};
/** Vanguard hubs: a gold dragon running off the disc, a thin gold ring and a red arc on it. */
const vanguard: Draw = (g, ink) => {
  g.save();
  g.beginPath();
  g.arc(0, 0, 0.96, 0, Math.PI * 2);
  g.clip();
  g.translate(0.02, 0.42);
  icon(DRAGON, 2.15)(g, ink);
  g.restore();
  circle(g, ink, 0.1, 0.92);
  circle(g, '#a8443a', 0.035, 0.92, -2.4, -0.5);
};
/** MSI's dragon in its shield. */
export const dragonShield: Draw = (g, ink) => {
  stroke(g, ink, 0.05, [[0, -1], [0.82, -0.68], [0.8, -0.2], [0.64, 0.3], [0.36, 0.7], [0, 0.98], [-0.36, 0.7], [-0.64, 0.3], [-0.8, -0.2], [-0.82, -0.68], [0, -1], [0.82, -0.68]]);
  g.save();
  g.translate(0, -0.12);
  icon(DRAGON, 1.22)(g, ink);
  g.restore();
};
/** The arrow in AMD's name. */
export const amdArrow: Draw = (g, ink) => fill(g, ink, [[-1, -1], [1, -1], [1, 1], [0.42, 0.42], [0.42, -0.42], [-0.42, -0.42]], [[-0.42, -0.2], [-0.42, 0.42], [0.2, 0.42], [-0.36, 1], [-1, 1], [-1, 0.38]]);

const PALE = '#e4e7eb';
const INK = '#1b1d22';
const asus: Badge = { draw: icon(ASUS, 1.3), ink: PALE };
const msi: Badge = { draw: word('msi', 1), ink: PALE };
const dragon = (ink: string, disc?: string): Badge => ({ draw: all(icon(DRAGON, 1.4), (g, col) => circle(g, col, 0.03, 0.88)), ink, disc });
const gigabyte: Badge = { draw: all(spun('#17181a', '#45474b'), word('GIGABYTE', 1.55, 0, '900')), ink: PALE };
const plainHub: Badge = { draw: silver, ink: INK, plain: 1 };

/** Badges fan by fan from the bracket; a shorter list repeats. Lines left out have plain hubs. */
export const BADGES: Partial<Record<GpuLookId, Badge[]>> = {
  fe: [{ draw: spun('#17181b', '#4c4f55'), ink: PALE, plain: 1 }],
  'asus-tuf': [{ draw: all(notches, tuf), ink: '#c3c7cd' }, { draw: all(notches, icon(ASUS, 1.2)), ink: '#c3c7cd' }],
  'asus-prime': [{ draw: all(PRIME_DISC, wide('PRIME', 1.35)), ink: '#c3c6cb' }, { draw: all(PRIME_DISC, icon(ASUS, 1.15)), ink: '#c3c6cb' }],
  'asus-dual': [{ ...asus, ink: '#8d929a' }],
  'asus-dual-silver': [{ draw: all(spun('#1c1d20', '#54575d'), dashRing(4, 0.3, 0.06), icon(ASUS, 1.15)), ink: '#b9bdc4' }],
  'rog-astral': [{ draw: icon(ROG, 1.6), ink: '#c9c4bd' }],
  'msi-gaming': [dragon('#d9e9df'), dragon(INK, '#dfe1e4'), dragon('#d9e9df')],
  'msi-ventus': [{ draw: all((g) => circle(g, '#5b5d62', 0.025, 0.86, 2.3, Math.PI * 2 + 0.85), (g) => stroke(g, '#5b5d62', 0.025, [[-0.5, 0.86], [-0.42, 0.52], [0.42, 0.52], [0.5, 0.86]]), word('msi', 1.15)), ink: INK, disc: '#d6d8da' }],
  'msi-shadow': [{ ...msi, draw: all(msiTicks, word('msi', 1)) }],
  'msi-suprim': [plainHub, { draw: gemHub, ink: '#77756f', plain: 1 }, plainHub],
  'msi-vanguard': [{ draw: vanguard, ink: '#938b7d', disc: '#141314' }],
  'sapphire-pulse': [{ draw: all(spun('#b4b7ba', '#f0f1f2'), pulse), ink: INK }],
  'sapphire-pulse-7': [{ draw: pulse, ink: PALE, disc: '#1d1b1c' }],
  'sapphire-pure': [{ draw: pure, ink: INK, disc: '#e4e6e9' }],
  'sapphire-nitro': [plainHub, { draw: all(silver, fox), ink: '#5b7787' }, plainHub],
  'sapphire-nitro-96': [plainHub, { draw: all(silver, fox), ink: '#5b7787' }, plainHub],
  'sapphire-nitro-7': [plainHub, { draw: all(silver, fox), ink: '#565b66' }, plainHub],
  'sapphire-nitro-79': [plainHub, { draw: all(silver, fox), ink: '#565b66' }, plainHub],
  'gb-windforce': [gigabyte],
  'gb-low': [{ draw: word('GIGABYTE', 1.95, 0, '900'), ink: PALE, disc: '#55565a' }],
  'gb-eagle': [{ draw: eagleDisc, ink: '#4fc4e4', keep: 1 }, { draw: eagleMaker, ink: '#141517', keep: 1 }],
  'gb-gaming': [{ draw: word('GIGABYTE', 1.6, 0, '900'), ink: '#c3c7cd', disc: '#20242a' }, { draw: gigabyteG, ink: '#c3c7cd', disc: '#20242a' }],
  aorus: [
    { draw: master(word('AORUS', 1.66, 0, 'italic 900'), false), ink: '#c9c4ba', disc: '#101114' },
    { draw: master(eagle, true), ink: '#a9a598', disc: '#101114' },
    { draw: master(word('AORUS', 1.66, 0, 'italic 900'), false), ink: '#c9c4ba', disc: '#101114' },
  ],
  'zotac-solid': [{ draw: all(spun('#9c8656', '#dfcd98'), hornMark), ink: '#ffffff' }],
  'zotac-amp': [{ draw: all(spun('#a07c55', '#e0bd95'), hornMark), ink: '#ffffff' }],
  'zotac-twin': [{ draw: hornMark, ink: '#ffffff', disc: '#8d9096', white: '#d3b95c' }],
  'aorus-elite': [{ draw: all(grooved('#2f3035', '#4d4f55', '#6a6c72'), word('AORUS', 1.45, 0, 'italic 900')), ink: PALE }, { draw: all(grooved('#2f3035', '#4d4f55', '#6a6c72'), falcon), ink: PALE }],
  'intel-le': [{ draw: spun('#1f2023', '#4a4c50'), ink: PALE, plain: 1 }],
  pny: [{ draw: pnyMark, ink: PALE }],
  'pny-slim': [{ draw: pnyMark, ink: '#0e0f12', disc: '#4a4d53' }],
  'pny-argb': [{ draw: pnyMark, ink: PALE }],
  'xfx-swift': [{ draw: xfx, ink: '#a4a7ab', disc: '#3b3c40', white: '#d3d5d9' }],
  'xfx-quicksilver': [{ draw: xfx, ink: '#a4a7ab', disc: '#3b3c40', white: '#d3d5d9' }],
  'xfx-mercury': [{ draw: xfx, ink: '#a4a7ab', disc: '#3b3c40', white: '#d3d5d9' }],
  'asrock-steel-legend': [
    { draw: steelLegend, ink: '#4a4e55', disc: '#d7dade' },
    { draw: word('ASRock', 1.4), ink: '#3a3d43', disc: '#b4b8be' },
  ],
  'asrock-challenger': [
    { draw: all(cross, word('ASRock', 1.4)), ink: '#8d9196' },
    { draw: all(cross, scaled(challenger, 0.72)), ink: '#8d9196' },
  ],
  'asrock-taichi': [
    { draw: all(dashRing(4, 0.32, 0.06), taichi), ink: '#d0a468', disc: '#101114' },
    { draw: all(dashRing(1, 0, 0.02), word('TAICHI', 1.3, 0, '700')), ink: '#d0a468', disc: '#101114' },
  ],
};

/** The badge on fan `i` of a card. */
export const badgeFor = (look: GpuLookId | null, i: number, fans = 0): Badge | null => {
  // PNY's three fan cards have grey centres, the one fan card dark grey, the two fan ones black.
  if (look === 'pny' && fans !== 2) return { draw: pnyMark, ink: '#ffffff', disc: fans > 2 ? '#4b4d51' : '#303134' };
  // The white middle dragon is on MSI's three fan cards only.
  if (look === 'msi-gaming' && fans < 3) i = 0;
  const list = look && BADGES[look];
  return list ? list[i % list.length]! : null;
};

/** The badge as a square see-through picture, the disc's rim at its edges. Null where there is no canvas (tests). */
export function badgeCanvas(b: Badge, ink = b.ink): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const g = cv.getContext?.('2d');
  if (!g?.fillText) return null;
  g.translate(128, 128);
  g.scale(128, 128);
  b.draw(g, ink);
  return cv;
}
