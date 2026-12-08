/** chuvisco: demoscene no terminal. Sem conteúdo, só clima. */
import { drawShader, type Frame, type Key, matchesShortcut, rgb, runApp, text } from "tui"

import { VERSION } from "./version.ts"

const HELP = `chuvisco — demoscene no terminal

uso:
  chuvisco              abre a cena
  chuvisco --version    mostra a versão
  chuvisco --help       mostra esta ajuda`

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(HELP)
  process.exit(0)
}

if (process.argv.includes("--version") || process.argv.includes("-v")) {
  console.log(`chuvisco ${VERSION}`)
  process.exit(0)
}

const SCENES = ["plasma", "túnel", "estrelas", "chuva"] as const

let scene = 0
let speed = 1
let width = 1
let height = 1

function hash(a: number, b: number): number {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return value - Math.floor(value)
}

function plasma(x: number, y: number, time: number): number {
  const u = x / height
  const v = y / height
  const value =
    Math.sin(u * 6 + time) +
    Math.sin((v * 5 - time) * 1.3) +
    Math.sin((u + v) * 4 + time * 0.7) +
    Math.sin(Math.hypot(u - 0.9 - Math.sin(time * 0.5), v - 0.5) * 9 - time * 2)
  return rgb(
    0.5 + 0.5 * Math.sin(value * Math.PI),
    0.5 + 0.5 * Math.sin(value * Math.PI + 2.1),
    0.5 + 0.5 * Math.sin(value * Math.PI + 4.2),
  )
}

function tunnel(x: number, y: number, time: number): number {
  const u = (x - width / 2) / height
  const v = (y - height / 2) / height
  const distance = Math.max(0.0001, Math.hypot(u, v))
  const depth = 0.3 / distance + time * 1.5
  const angle = Math.atan2(v, u) / Math.PI + time * 0.1
  const check = (Math.floor(depth * 4) + Math.floor(angle * 8)) & 1
  const light = Math.min(1, distance * 2.2)
  const stripe = 0.5 + 0.5 * Math.sin(depth * 2)
  return check
    ? rgb(light * 0.2, light * (0.5 + stripe * 0.4), light)
    : rgb(light * 0.9, light * 0.25 * stripe, light * 0.6)
}

function stars(x: number, y: number, time: number): number {
  const cell = 7
  const cellX = Math.floor(x / cell)
  const cellY = Math.floor(y / cell)
  const seed = hash(cellX, cellY)
  if (seed > 0.82) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * 2.4 + seed * 100)
    const bright = (0.4 + seed * 0.6) * twinkle
    return rgb(bright * 0.9, bright * 0.95, bright)
  }
  const drift = hash(x + Math.floor(time * 3), y)
  return rgb(0.01, 0.01, 0.03 + drift * 0.03)
}

function rain(x: number, y: number, time: number): number {
  const column = Math.floor(x / 2)
  const seed = hash(column, 1)
  const fall = 8 + seed * 14
  const head = (time * fall + seed * 100) % (height + 14)
  const distance = head - y
  if (distance >= 0 && distance < 1.2) return rgb(0.7, 1, 0.75)
  if (distance > 0 && distance < 14) {
    const fade = 1 - distance / 14
    return rgb(0.05 * fade, 0.75 * fade, 0.12 * fade)
  }
  return rgb(0, 0.015, 0)
}

function shadeFor(x: number, y: number, time: number): number {
  if (scene === 1) return tunnel(x, y, time)
  if (scene === 2) return stars(x, y, time)
  if (scene === 3) return rain(x, y, time)
  return plasma(x, y, time)
}

function view(frame: Frame): void {
  width = frame.rect.columns
  height = frame.rect.rows * 2
  const time = (frame.time / 1000) * speed

  drawShader(frame, frame.rect, shadeFor)

  text(frame, 1, 0, `chuvisco · ${SCENES[scene] ?? ""} · ${speed.toFixed(2)}×`, {
    fg: "#ffffff",
    bg: "#000000",
    bold: true,
  })
  text(frame, 1, frame.rect.rows - 1, "1-4 cena · ←→ velocidade · q sair", {
    fg: "#cfcfcf",
    bg: "#000000",
  })
}

function keys(key: Key): boolean {
  if (matchesShortcut(key, "q") || matchesShortcut(key, "ctrl+c")) {
    process.exit(0)
  }
  for (let index = 0; index < SCENES.length; index++) {
    if (matchesShortcut(key, String(index + 1))) {
      scene = index
      return true
    }
  }
  if (matchesShortcut(key, "right") || matchesShortcut(key, "plus")) {
    speed = Math.min(4, Math.round((speed + 0.25) * 100) / 100)
    return true
  }
  if (matchesShortcut(key, "left") || matchesShortcut(key, "minus")) {
    speed = Math.max(0.25, Math.round((speed - 0.25) * 100) / 100)
    return true
  }
  if (matchesShortcut(key, "space")) {
    scene = (scene + 1) % SCENES.length
    return true
  }
  return false
}

runApp({ fps: 30, view, keys })
