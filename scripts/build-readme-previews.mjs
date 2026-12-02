import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// These contact sheets use existing exports; the dark background is for the
// README only. Downloadable logo artwork keeps its transparent background.
export async function buildReadmePreviews({ root, png }) {
  const kits = [
    {
      name: 'heritage', title: '海内集团 · 传承字标套件',
      samples: [
        ['横版中英组合', 'heritage/cinagroup-horizontal-white.png'],
        ['纯字标组合', 'heritage/cinagroup-wordmark-white.png'],
        ['竖版中英组合', 'heritage/cinagroup-stacked-white.png'],
        ['英文组合', 'heritage/cinagroup-english-white.png'],
      ],
    },
    {
      name: 'chinese', title: '海内集团 · 图标 + 中文套件',
      samples: [
        ['横版中文组合', 'heritage/cinagroup-chinese-white.png'],
        ['独立中文字标', 'heritage/cinagroup-wordmark-zh-white.png'],
        ['竖版中文组合', 'heritage/cinagroup-chinese-stacked-white.png'],
        ['独立全彩图标', 'icons/rounded/cinagroup-1024.png'],
      ],
    },
    ...[
      ['hainei', '海内 · 商品字标套件'],
      ['hainei-fangsong', '海内 · 仿宋商品字标套件'],
      ['hainei-songti', '海内 · 宋体商品字标套件'],
    ].map(([name, title]) => ({
      name, title,
      samples: [
        ['横版 · 图标 + 海内 ®', `${name}/${name}-horizontal-registered-white.png`],
        ['独立海内字标 ®', `${name}/${name}-wordmark-registered-white.png`],
        ['竖版 · 图标 + 海内 ®', `${name}/${name}-stacked-registered-white.png`],
        ['独立全彩图标 ®', `${name}/${name}-symbol-registered-white.png`],
      ],
    })),
  ];
  const folder = resolve(root, 'assets/readme');
  await mkdir(folder, { recursive: true });
  const label = (text, x, y, size = 24, color = '#b9cedb') =>
    `<text x="${x}" y="${y}" font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif" font-size="${size}" fill="${color}">${text}</text>`;
  for (const kit of kits) {
    let sheet = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1120" viewBox="0 0 1600 1120">';
    sheet += `<title>${kit.title} · 反白预览</title><rect width="1600" height="1120" fill="#123b56"/>`;
    sheet += label(`${kit.title} · 反白`, 48, 76, 38, '#ffffff');
    sheet += label(kit.name.startsWith('hainei') ? '白色文字 / 白色 ® · 全彩图标保持原色' : '白色文字 · 全彩图标保持原色', 48, 118, 22);
    for (const y of [150, 600, 1050]) sheet += `<path d="M32 ${y}H1568" stroke="#335b74"/>`;
    sheet += '<path d="M800 150V1050" stroke="#335b74"/>';
    for (const [i, [title, path]] of kit.samples.entries()) {
      const left = (i % 2) * 800;
      const top = Math.floor(i / 2) * 450;
      sheet += label(`${String(i + 1).padStart(2, '0')}  ${title}`, left + 48, top + 205);
      const bytes = await sharp(await readFile(resolve(root, 'assets', path)))
        .resize({ width: 656, height: 320, fit: 'inside', withoutEnlargement: true })
        .png(png).toBuffer();
      const { width, height } = await sharp(bytes).metadata();
      sheet += `<image x="${left + (800 - width) / 2}" y="${top + 240 + (320 - height) / 2}" width="${width}" height="${height}" href="data:image/png;base64,${bytes.toString('base64')}"/>`;
    }
    sheet += label('深色底仅供展示；下载素材为透明背景，使用时保留完整画布及留白。', 48, 1094, 22);
    sheet += '</svg>';
    await writeFile(resolve(folder, `${kit.name}-white.png`), await sharp(Buffer.from(sheet)).png(png).toBuffer());
  }
  return kits.length;
}
