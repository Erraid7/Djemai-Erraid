/*
 * Scripts written into the page's HTML. They have to work before React does:
 * on a slow connection its code can be the last thing to arrive.
 */

/** Marks each photo as arrived, or failed, and tells whether its cover was seen. */
export const WATCH_PHOTOS = `["load","error"].forEach(function(type){document.addEventListener(type,function(e){
var photo=e.target.tagName==="IMG"&&e.target.closest("[data-photo]");if(!photo)return;
var cover=photo.querySelector(".photo-wait");
photo.dataset.photo=type==="load"&&cover&&+getComputedStyle(cover).opacity?"arrived":"ready"},true)});`;

/** How long, in ms, the page may take before the loading screen shows. */
const PATIENCE = 250;
/** Once shown, it stays long enough to be read, and never longer than this. */
const SHORTEST = 600;
const LONGEST = 3600;

/** Told to the page once the loading screen starts to open. */
export const LOADED_EVENT = "page:loaded";

/**
 * Follows the fonts and the photos of the first screen, then opens the loading
 * screen. If time runs out it opens anyway, and says that only a part came.
 */
export const RUN_LOADING_SCREEN = `(function(){
var root=document.documentElement,box=document.getElementById("loading-screen"),start=performance.now(),best=0,fonts=0,photos=[],over=false,timer;
var find=function(name){return box.querySelector("[data-"+name+"]")};
var families=["bricolage","inter","jetbrains-mono"].map(function(name){return getComputedStyle(root).getPropertyValue("--font-"+name).split(",")[0]});
var arrived=function(){fonts++};
families.forEach(function(family){try{document.fonts.load("16px "+family).then(arrived,arrived)}catch(e){fonts++}});
function finish(){root.classList.remove("loading","loading-open")}
function stop(){over=true;clearInterval(timer);removeEventListener("keydown",skip)}
function open(answer){
if(over)return;stop();
if(answer)find("percent").textContent=answer;
setTimeout(function(){root.classList.add("loading-open");root.classList.remove("loading");dispatchEvent(new Event("${LOADED_EVENT}"));setTimeout(finish,900)},answer?350:0)}
function skip(){open("")}
function check(){
if(over)return;
var time=performance.now()-start,parsed=document.readyState!=="loading";
photos=[].filter.call(document.images,function(img){var r=img.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight});
var came=photos.filter(function(img){return img.complete}).length,all=families.length+photos.length;
var ready=parsed&&fonts===families.length&&came===photos.length;
if(ready&&time<${PATIENCE}){stop();finish();dispatchEvent(new Event("${LOADED_EVENT}"));return}
best=Math.max(best,ready?100:Math.min(95,Math.round((fonts+came)/all*100)));
box.style.setProperty("--done",best/100);
find("percent").textContent=best+"%";find("fonts").textContent=fonts+"/"+families.length;find("photos").textContent=came+"/"+photos.length;
if(ready&&time>${PATIENCE + SHORTEST})open("200 OK");else if(time>${PATIENCE + LONGEST})open(ready?"200 OK":"206 Partial")}
timer=setInterval(check,60);
document.addEventListener("DOMContentLoaded",check);
box.addEventListener("pointerdown",skip);addEventListener("keydown",skip);
})()`;

/** Resolves once the loading screen isn't covering the page. */
export function pageUncovered() {
  if (!document.documentElement.classList.contains("loading")) return Promise.resolve();
  return new Promise<void>((resolve) => window.addEventListener(LOADED_EVENT, () => resolve(), { once: true }));
}
