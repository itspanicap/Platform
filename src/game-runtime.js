import * as T from 'three'
import { controls } from './controls.js'
import { sound } from './sound.js'
import { platform } from './platform.js'
import './game.css'

const canvas = document.querySelector('#world canvas')
const world = document.querySelector('#world')
const speech = document.querySelector('#speech')
const audio = sound(canvas)
const sdk = platform(audio.enable)

const renderer = new T.WebGLRenderer({
  canvas,
  alpha: false,
  antialias: true,
  powerPreference: 'high-performance',
})
const input = controls(canvas)
export { canvas, world, speech, audio, sdk, renderer, input }
