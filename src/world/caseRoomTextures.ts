import * as THREE from 'three';
import { cves, projects } from '../data/archiveData';

function makeCanvasTexture(
  logicalW: number,
  logicalH: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  scale = 0.75
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(scale, scale);
    draw(ctx, logicalW, logicalH);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 2;
  tex.needsUpdate = true;
  return tex;
}

export interface CaseRoomTextureSet {
  screenCve1: THREE.CanvasTexture;
  screenCve2: THREE.CanvasTexture;
  screenSca: THREE.CanvasTexture;
  boardCanvas: THREE.CanvasTexture;
  shelfLabel: THREE.CanvasTexture;
  certCanvas: THREE.CanvasTexture;
  dispose: () => void;
}

export function createCaseRoomTextures(): CaseRoomTextureSet {
  const cve1 = cves[0];
  const cve2 = cves[1];

  const screenCve1 = makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0c1d22';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#395a63';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#f5ac49';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(cve1.cveId, 28, 58);

    ctx.fillStyle = '#b8f244';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(cve1.rating, 28, 96);

    ctx.fillStyle = '#d7e3e0';
    ctx.font = '20px sans-serif';
    ctx.fillText('NLTK Downloader', 28, 152);
    ctx.fillText(cve1.weakness, 28, 186);
    ctx.fillStyle = '#9db4ba';
    ctx.font = '18px monospace';
    ctx.fillText(cve1.contribution, 28, 240);
  });

  const screenCve2 = makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0c1d22';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5ac49';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#f5ac49';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(cve2.cveId, 28, 58);

    ctx.fillStyle = '#b8f244';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(cve2.rating, 28, 96);

    ctx.fillStyle = '#d7e3e0';
    ctx.font = '20px sans-serif';
    ctx.fillText('XMLCorpusView Reader', 28, 152);
    ctx.fillText(cve2.weakness, 28, 186);
    ctx.fillStyle = '#9db4ba';
    ctx.font = '18px monospace';
    ctx.fillText(cve2.contribution, 28, 240);
  });

  const screenSca = makeCanvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0c1d22';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b8f244';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#b8f244';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('WAZUH SCA // ARCH LINUX', 28, 56);

    ctx.fillStyle = '#f5ac49';
    ctx.font = 'bold 46px monospace';
    ctx.fillText('26% -> 83%', 28, 128);

    ctx.fillStyle = '#d7e3e0';
    ctx.font = '20px monospace';
    ctx.fillText('55,445 feed records', 28, 194);
    ctx.fillText('45,024 unique indicators', 28, 232);
  });

  const boardCanvas = makeCanvasTexture(768, 420, (ctx, w, h) => {
    ctx.fillStyle = '#182b30';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#473123';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#f5ac49';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('PROJECTS // CASE BOARD (6)', 28, 46);

    // Subtle red thread links between project cards
    ctx.strokeStyle = '#c4453d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(140, 145);
    ctx.lineTo(385, 145);
    ctx.lineTo(625, 145);
    ctx.lineTo(140, 295);
    ctx.lineTo(385, 295);
    ctx.lineTo(625, 295);
    ctx.stroke();

    const shortTitles = [
      'Threat Intel Pipeline',
      'Linux Hardening',
      projects[2].title,
      projects[3].title,
      projects[4].title,
      projects[5].title,
    ];

    shortTitles.forEach((label, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 28 + col * 244;
      const y = 84 + row * 150;
      ctx.fillStyle = '#243c42';
      ctx.fillRect(x, y, 224, 114);
      ctx.strokeStyle = '#b8f244';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 224, 114);

      ctx.fillStyle = '#f5ac49';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`0${idx + 1}`, x + 14, y + 32);

      ctx.fillStyle = '#eef2ee';
      ctx.font = 'bold 18px sans-serif';
      const words = label.split(' ');
      if (words.length > 2) {
        ctx.fillText(words.slice(0, 2).join(' '), x + 14, y + 66);
        ctx.fillText(words.slice(2).join(' '), x + 14, y + 92);
      } else {
        ctx.fillText(label, x + 14, y + 72);
      }
    });
  });

  const shelfLabel = makeCanvasTexture(512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#182b30';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5ac49';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#f5ac49';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('DOSSIERS 01-07 // WRITEUPS', 28, 58);
  });

  const certCanvas = makeCanvasTexture(512, 340, (ctx, w, h) => {
    ctx.fillStyle = '#e8dcc3';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#473123';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = '#9a7038';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = '#1d2d30';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Certified SOC Analyst (CSA)', 46, 108);

    ctx.fillStyle = '#5a4035';
    ctx.font = '20px monospace';
    ctx.fillText('EC-Council · Apr 2026', 46, 152);
    ctx.fillText('Credential ECC3194250687', 46, 188);

    ctx.fillStyle = '#243f48';
    ctx.font = '18px sans-serif';
    ctx.fillText('Credentials & Timeline', 46, 260);
  });

  return {
    screenCve1,
    screenCve2,
    screenSca,
    boardCanvas,
    shelfLabel,
    certCanvas,
    dispose: () => {
      screenCve1.dispose();
      screenCve2.dispose();
      screenSca.dispose();
      boardCanvas.dispose();
      shelfLabel.dispose();
      certCanvas.dispose();
    },
  };
}
