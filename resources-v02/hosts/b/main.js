import {lab} from '../../test-scenes/lab.js'
import * as T from 'three'
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
const camera=new T.PerspectiveCamera(50,16/9,.05,80)
let tick
lab({id:'B',locale:'en',initial:'door',alt:true,renderer,camera,loop:fn=>tick=fn})
renderer.setAnimationLoop(t=>tick(t))
