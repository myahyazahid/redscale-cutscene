# Redscale Cutscene runtime 0.4.0-rc.1

Extract this folder intact. Open a/index.html and b/index.html directly in Edge. Each game is a self-contained WebGL2 page using Three.js 0.180.0. Move left and right, start a clip, seek, skip twice and move again. A uses A/D with Indonesian captions. B uses arrows and English captions. Both use Indonesian voices. The production module core.js has no imports. Copy it to your own project without either fixture, serve as an ES module and use the adapter contract below.

## Minimal host contract

~~~js
import {mount} from './core.js'
import {migrate} from './manifest.js'
const spec=migrate({schema:2,id:'arrival',rate:30,seconds:5})
const ctl=mount({
 now:()=>performance.now()/1000, hidden:()=>document.hidden,
 capture:id=>game.lockAndSnapshot(id),
 restore:(ticket,commit)=>game.restoreOnce(ticket,commit),
 paint:()=>game.paint(), canHear:()=>false, unlock:()=>{},
 prepare:async ({id})=>{
  if(id!==spec.id)throw Error('unknown clip')
  const shot=await game.loadShot(id)
  return {duration:spec.seconds,rate:spec.rate,audio:[],buffers:{},
   prime:()=>shot.prewarm(), draw:t=>shot.renderAt(t), dispose:()=>shot.release()}
 }
})
document.addEventListener('visibilitychange',()=>ctl.visibility(document.hidden))
// In the host frame loop invoke ctl.tick(performance.now()/1000).
// From a user gesture invoke ctl.play({id:spec.id}).
~~~

Supply game from your host. lockAndSnapshot saves input, mission, outfit, camera and transform. restoreOnce restores controls and applies progress idempotently only if commit is true. Skip and end commit, cancel and archive do not. Use ctl.play({id,archive:true}) for replay. Paths, renderer, axis mapping, permissions, locale and camera belong to the host. The host must provide nonthrowing capture, restore and dispose hooks. Release only owned objects. Bound asynchronous work in prepare and unlock with a host timeout. Call ctl.cancel() on unmount. Pause, resume, seek(seconds) and repaint are explicit methods. Drive character, prop and camera from the supplied seconds, never apply an extra solver to baked tracks.

For optional audio add host.context as an AudioContext. Resume in unlock, return false from canHear during silent fallback, render captions from clip time and supply decoded buffers by asset key. Each cue uses asset, at, length, offset and gain in seconds and linear gain. Seek or resume reschedules remaining audio. On mute change call ctl.resync(). A missing cue buffer rejects the load. For video import hybrid from hybrid.js, pass {stage,capture,restore} and call play(url,{archive,timeout,muted}). Timeout is milliseconds. Use the same costume and camera at both sides of the boundary. A blocked or stalled clip returns to the host without commit. A user can retry muted.

## Offline checks and rollback

Run node verify.mjs from this folder on Node 24.13.1. Expect two hosts, 1800 frames, five restores and five disposals. The optional browser harness needs playwright-core 1.55.0 and installed browsers. In a disposable copy run npm install --no-save playwright-core@1.55.0 and node browser.mjs msedge. Other targets are chrome and Playwright firefox. Firefox needs its corresponding Playwright browser binary. For a slower timing pass append --perf. See evidence/ for outputs produced locally. Tests do not require a game repository or private model.

Schema 1 uses integer fps and frames. migrate returns a copy with schema 2, rate and seconds. Unknown schemas and ambiguous clocks are rejected. Keep the previous folder and manifest intact. Test a new sibling directory, switch the host import only on success, revert that pointer and use the original manifest to roll back. This does not reverse live mission writes.

If playback stays blank check WebGL2, driver and local file policy. On audio rejection retry from a gesture or use captions. Buffer failure should unlock the game. On ambiguous joints use inspection only until the adapter resolves unique bindings. Avoid high GPU load during assessment. No claimed real-device mobile or physical 60 Hz support.

Three.js MIT text in three.txt. Demo geometry and code were created for this project. Voices, effects and music are existing project Sound assets, including the edited R4 guard. No private continuation data. This package is for local evaluation. No new public license for project material.
