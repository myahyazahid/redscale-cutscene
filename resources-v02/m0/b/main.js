import * as T from 'three'
import {start} from '../player.js'
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
const camera=new T.PerspectiveCamera(50,16/9,.05,80)
let update
start(renderer,camera,fn=>update=fn)
renderer.setAnimationLoop(t=>update(t))
