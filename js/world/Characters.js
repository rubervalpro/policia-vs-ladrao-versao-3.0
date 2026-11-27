// Personagens do jogo e o desenho 2D deles (feito só com formas do canvas).
// O mesmo desenho é usado na tela de escolha e dentro da partida.

export const CHARACTERS = [
  {
    id: 'police_royal',
    role: 'police',
    name: 'Policial Royal',
    skin: '#fcd5b0',
    body: '#2f6fed',
    bodyDark: '#1d4ed8',
    cap: '#1e3a8a',
    capDark: '#172554',
    accent: '#facc15',
    boots: '#0f172a'
  },
  {
    id: 'police_sky',
    role: 'police',
    name: 'Policial Celeste',
    skin: '#f1c27d',
    body: '#0ea5e9',
    bodyDark: '#0369a1',
    cap: '#075985',
    capDark: '#082f49',
    accent: '#e2e8f0',
    boots: '#0c1a2b'
  },
  {
    id: 'thief_red',
    role: 'thief',
    name: 'Ladrão Vermelho',
    skin: '#e8b98a',
    body: '#dc2626',
    bodyDark: '#7f1d1d',
    cap: '#1f2937',
    capDark: '#111827',
    accent: '#fca5a5',
    beard: '#3b2412',
    bag: '#a16207',
    boots: '#1c1917'
  },
  {
    id: 'thief_orange',
    role: 'thief',
    name: 'Ladrão Laranja',
    skin: '#d9a066',
    body: '#f97316',
    bodyDark: '#9a3412',
    cap: '#374151',
    capDark: '#1f2937',
    accent: '#fdba74',
    beard: '#5b3a1e',
    bag: '#15803d',
    boots: '#292524'
  },
  {
    // Personagem "Eu": barba cheia, camisa azul-marinho, jeans e cadeado azul.
    // style: 'hero' usa o desenho especial (drawHero) lá embaixo.
    // scale: quanto maior que os outros (1 = tamanho normal). Só muda o desenho,
    // não a colisão nem o tamanho da célula do mapa.
    // role: troque para 'thief' se quiser que ele jogue no time dos ladrões.
    id: 'hero_me',
    role: 'police',
    style: 'hero',
    scale: 1.3,
    name: 'Rubs',
    skin: '#b98258',
    body: '#1b2a4e',
    bodyDark: '#111c38',
    hair: '#17110d',
    beard: '#14100d',
    beardGray: '#9ca3af',
    pants: '#7fb2d9',
    logo: '#3b9dff',
    accent: '#3b9dff',
    boots: '#1f2937'
  }
];

const OUTLINE = '#0b1020';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function fillStroke(ctx, fill) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
}

// Cadeado azul (logo). cx/cy = centro da parte de cima do corpo do cadeado.
function drawLock(ctx, cx, cy, w, color, holeColor) {
  ctx.save();
  // argola
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.27, Math.PI, 0);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, w * 0.16);
  ctx.lineCap = 'butt';
  ctx.stroke();
  // corpo
  roundedRect(ctx, cx - w / 2, cy, w, w * 0.78, w * 0.12);
  ctx.fillStyle = color;
  ctx.fill();
  // buraco da chave
  ctx.beginPath();
  ctx.arc(cx, cy + w * 0.34, w * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = holeColor;
  ctx.fill();
  ctx.restore();
}

// Desenho do personagem "Eu". Já chega com o canvas transformado (escala 40x40).
function drawHero(ctx, ch, s) {
  const { fx, fy, facingUp, phase, bob } = s;
  const ox = fx * 2.2;
  const oy = fy > 0 ? 0.8 : fy < 0 ? -0.6 : 0;

  // sombra no chão
  ctx.beginPath();
  ctx.ellipse(20, 35.5, 11, 3.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fill();

  // pernas (jeans) e tênis, alternando ao andar
  const footL = 33.5 - Math.max(0, phase) * 2.4;
  const footR = 33.5 - Math.max(0, -phase) * 2.4;
  roundedRect(ctx, 12.2, 28, 7, footL - 28, 2.5);
  fillStroke(ctx, ch.pants);
  roundedRect(ctx, 20.8, 28, 7, footR - 28, 2.5);
  fillStroke(ctx, ch.pants);
  ctx.beginPath();
  ctx.ellipse(15.7, footL + 0.2, 4.8, 3.1, 0, 0, Math.PI * 2);
  fillStroke(ctx, ch.boots);
  ctx.beginPath();
  ctx.ellipse(24.3, footR + 0.2, 4.8, 3.1, 0, 0, Math.PI * 2);
  fillStroke(ctx, ch.boots);

  // tudo daqui pra cima balança junto
  ctx.translate(0, bob);

  // braços com manga comprida + mãos
  const handL = 26.5 + phase * 1.6;
  const handR = 26.5 - phase * 1.6;
  roundedRect(ctx, 5.4, 20.5, 5.6, handL - 20.5 + 1.5, 2.8);
  fillStroke(ctx, ch.body);
  roundedRect(ctx, 29, 20.5, 5.6, handR - 20.5 + 1.5, 2.8);
  fillStroke(ctx, ch.body);
  ctx.beginPath();
  ctx.arc(8.2, handL + 1.8, 2.9, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);
  ctx.beginPath();
  ctx.arc(31.8, handR + 1.8, 2.9, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);

  // camisa azul-marinho
  roundedRect(ctx, 11, 19.5, 18, 11.5, 4.5);
  fillStroke(ctx, ch.body);

  // logo: pequena no peito (de frente) ou grande com "Protec" (de costas)
  if (facingUp) {
    drawLock(ctx, 20, 22.6, 6.4, ch.logo, ch.body);
    ctx.fillStyle = ch.logo;
    ctx.font = 'bold 3.6px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Protec', 20, 29.3);
  } else {
    drawLock(ctx, 14.8, 26.4, 4.4, ch.logo, ch.body);
  }

  // orelhas
  ctx.beginPath();
  ctx.arc(9.4, 15.5, 2.1, 0, Math.PI * 2);
  ctx.arc(30.6, 15.5, 2.1, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);

  // cabeça
  ctx.beginPath();
  ctx.arc(20, 14.5, 11, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);

  if (!facingUp) {
    // sobrancelhas
    ctx.strokeStyle = ch.hair;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(13.6 + ox, 13.8 + oy * 0.5);
    ctx.lineTo(18.2 + ox, 13.1 + oy * 0.5);
    ctx.moveTo(21.8 + ox, 13.1 + oy * 0.5);
    ctx.lineTo(26.4 + ox, 13.8 + oy * 0.5);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;

    // olhos
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(16 + ox, 16.8 + oy, 1.8, 0, Math.PI * 2);
    ctx.arc(24 + ox, 16.8 + oy, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(16.5 + ox, 16.2 + oy, 0.55, 0, Math.PI * 2);
    ctx.arc(24.5 + ox, 16.2 + oy, 0.55, 0, Math.PI * 2);
    ctx.fill();

    // barba cheia
    ctx.beginPath();
    ctx.moveTo(10, 18.5);
    ctx.quadraticCurveTo(9.5, 27, 20, 28.2);
    ctx.quadraticCurveTo(30.5, 27, 30, 18.5);
    ctx.lineTo(27, 22.5);
    ctx.quadraticCurveTo(20, 24.5, 13, 22.5);
    ctx.closePath();
    fillStroke(ctx, ch.beard);

    // fios grisalhos
    ctx.strokeStyle = ch.beardGray;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    const strands = [
      [12.4, 22.4, 13.2, 24.4],
      [15.8, 24.2, 16.4, 26.2],
      [20, 25.4, 20, 27.4],
      [24.2, 24.2, 23.6, 26.2],
      [27.6, 22.4, 26.8, 24.4],
      [11.6, 19.8, 12, 21.4],
      [28.4, 19.8, 28, 21.4]
    ];
    for (const [x1, y1, x2, y2] of strands) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;

    // bigode
    ctx.beginPath();
    ctx.ellipse(20 + ox * 0.5, 21.8, 5.2, 1.7, 0, 0, Math.PI * 2);
    fillStroke(ctx, ch.beard);

    // costeletas ligando o cabelo à barba
    roundedRect(ctx, 9.2, 11.8, 2.6, 7, 1.2);
    fillStroke(ctx, ch.hair);
    roundedRect(ctx, 28.2, 11.8, 2.6, 7, 1.2);
    fillStroke(ctx, ch.hair);

    // cabelo no topo
    ctx.beginPath();
    ctx.arc(20, 11.8, 11.4, Math.PI, 0);
    ctx.closePath();
    fillStroke(ctx, ch.hair);
  } else {
    // de costas: o cabelo cobre a cabeça toda
    ctx.beginPath();
    ctx.arc(20, 14.2, 11.4, 0, Math.PI * 2);
    fillStroke(ctx, ch.hair);
  }

  // topete
  ctx.beginPath();
  ctx.ellipse(22 + fx * 1.2, 2.4, 4.2, 2.4, -0.35, 0, Math.PI * 2);
  fillStroke(ctx, ch.hair);
}

/**
 * Desenha um personagem numa área de `size` x `size` pixels, a partir de (x, y).
 * facing: { dx, dy } direção em que ele olha.
 * opts.moving: true para animar a caminhada. opts.time: relógio em ms.
 */
export function drawCharacter(ctx, x, y, size, ch, facing = { dx: 0, dy: 1 }, opts = {}) {
  const moving = !!opts.moving;
  const time = opts.time ?? 0;
  const fx = Math.sign(facing?.dx ?? 0);
  const fy = Math.sign(facing?.dy ?? 1);
  const facingUp = fy < 0 && fx === 0;

  const phase = moving ? Math.sin(time * 0.018) : 0;
  const bob = moving ? -Math.abs(Math.sin(time * 0.018)) * 1.6 : Math.sin(time * 0.004) * 0.6;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 40, size / 40);

  // personagens com `scale` crescem a partir dos pés (centro da base)
  const k = ch.scale ?? 1;
  if (k !== 1) {
    ctx.translate(20, 36);
    ctx.scale(k, k);
    ctx.translate(-20, -36);
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = OUTLINE;

  if (ch.style === 'hero') {
    drawHero(ctx, ch, { fx, fy, facingUp, phase, bob });
    ctx.restore();
    return;
  }

  // sombra no chão
  ctx.beginPath();
  ctx.ellipse(20, 35.5, 11, 3.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fill();

  // pés (alternam ao andar)
  const footL = 33.5 - Math.max(0, phase) * 2.4;
  const footR = 33.5 - Math.max(0, -phase) * 2.4;
  ctx.beginPath();
  ctx.ellipse(14.5, footL, 5.2, 3.4, 0, 0, Math.PI * 2);
  fillStroke(ctx, ch.boots);
  ctx.beginPath();
  ctx.ellipse(25.5, footR, 5.2, 3.4, 0, 0, Math.PI * 2);
  fillStroke(ctx, ch.boots);

  // tudo daqui pra cima balança junto
  ctx.translate(0, bob);

  // corpo
  roundedRect(ctx, 11, 19.5, 18, 13, 5);
  ctx.fillStyle = ch.body;
  ctx.fill();

  if (ch.role === 'thief') {
    // camisa listrada
    ctx.save();
    roundedRect(ctx, 11, 19.5, 18, 13, 5);
    ctx.clip();
    ctx.fillStyle = ch.bodyDark;
    ctx.fillRect(11, 23.2, 18, 2.3);
    ctx.fillRect(11, 28, 18, 2.3);
    ctx.restore();
  } else {
    // cinto
    ctx.fillStyle = '#111827';
    ctx.fillRect(11.8, 29.2, 16.4, 2.6);
    ctx.fillStyle = ch.accent;
    ctx.fillRect(18.4, 28.9, 3.2, 3.2);
  }
  roundedRect(ctx, 11, 19.5, 18, 13, 5);
  ctx.stroke();

  if (ch.role === 'police') {
    // botões
    ctx.fillStyle = ch.accent;
    ctx.beginPath();
    ctx.arc(20, 23.2, 1.2, 0, Math.PI * 2);
    ctx.arc(20, 26.4, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // mãos
  const handL = 26.5 + phase * 1.6;
  const handR = 26.5 - phase * 1.6;
  ctx.beginPath();
  ctx.arc(8.5, handL, 3.2, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);
  ctx.beginPath();
  ctx.arc(31.5, handR, 3.2, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);

  if (ch.role === 'thief') {
    // saquinho de dinheiro na mão esquerda
    ctx.beginPath();
    ctx.arc(6.5, handL + 3.2, 5.2, 0, Math.PI * 2);
    fillStroke(ctx, ch.bag);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 7px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 6.5, handL + 3.6);
  }

  // orelhas
  ctx.beginPath();
  ctx.arc(9.4, 15.5, 2.1, 0, Math.PI * 2);
  ctx.arc(30.6, 15.5, 2.1, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);

  // cabeça
  ctx.beginPath();
  ctx.arc(20, 14.5, 11, 0, Math.PI * 2);
  fillStroke(ctx, ch.skin);

  const ox = fx * 2.2;
  const oy = fy > 0 ? 0.8 : fy < 0 ? -0.6 : 0;

  if (ch.role === 'police') {
    // olhos
    if (!facingUp) {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(16 + ox, 17.4 + oy, 1.9, 0, Math.PI * 2);
      ctx.arc(24 + ox, 17.4 + oy, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(16.6 + ox, 16.8 + oy, 0.6, 0, Math.PI * 2);
      ctx.arc(24.6 + ox, 16.8 + oy, 0.6, 0, Math.PI * 2);
      ctx.fill();

      // bochechas e sorriso
      ctx.fillStyle = 'rgba(244, 114, 128, 0.35)';
      ctx.beginPath();
      ctx.arc(13.2 + ox * 0.6, 21 + oy, 2, 0, Math.PI * 2);
      ctx.arc(26.8 + ox * 0.6, 21 + oy, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(20 + ox * 0.8, 20.6 + oy, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.lineWidth = 1.6;
    }

    // quepe
    ctx.beginPath();
    ctx.arc(20, 13, 11.4, Math.PI, 0);
    ctx.closePath();
    fillStroke(ctx, ch.cap);
    roundedRect(ctx, 8.3 + fx * 1.2, 12.2, 23.4, 3.6, 1.8);
    fillStroke(ctx, ch.capDark);
    if (!facingUp) {
      ctx.beginPath();
      ctx.arc(20 + fx * 3.2, 8.3, 2.5, 0, Math.PI * 2);
      ctx.lineWidth = 1.2;
      fillStroke(ctx, ch.accent);
      ctx.lineWidth = 1.6;
    }
  } else {
    // máscara de ladrão
    roundedRect(ctx, 9.4, 15.8, 21.2, 6, 3);
    fillStroke(ctx, '#0f0f12');

    if (!facingUp) {
      // olhos brancos dentro da máscara
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(15.8 + ox, 18.8 + oy * 0.5, 2.3, 0, Math.PI * 2);
      ctx.arc(24.2 + ox, 18.8 + oy * 0.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(16.2 + ox * 1.25, 18.9 + oy * 0.5, 1.2, 0, Math.PI * 2);
      ctx.arc(24.6 + ox * 1.25, 18.9 + oy * 0.5, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // barba
      ctx.beginPath();
      ctx.moveTo(9.8, 19.8);
      ctx.quadraticCurveTo(10, 28.8, 20, 29.8);
      ctx.quadraticCurveTo(30, 28.8, 30.2, 19.8);
      ctx.lineTo(27, 23.2);
      ctx.quadraticCurveTo(20, 25, 13, 23.2);
      ctx.closePath();
      fillStroke(ctx, ch.beard);

      // bigode
      ctx.beginPath();
      ctx.ellipse(20 + ox * 0.5, 22.6, 5, 1.6, 0, 0, Math.PI * 2);
      fillStroke(ctx, ch.beard);
    }

    // gorro
    ctx.beginPath();
    ctx.arc(20, 12.5, 11.4, Math.PI, 0);
    ctx.closePath();
    fillStroke(ctx, ch.cap);
    roundedRect(ctx, 8.4, 11, 23.2, 4.4, 2.2);
    fillStroke(ctx, ch.capDark);
    ctx.beginPath();
    ctx.arc(20, 1.8, 2.6, 0, Math.PI * 2);
    fillStroke(ctx, ch.body);
  }

  ctx.restore();
}