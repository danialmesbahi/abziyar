import re, os
BASE='/work/dl/ph/package/assets'
NAMES = {
 # ui
 'back':'caret-right','forward':'caret-left','down':'caret-down','up':'caret-up','close':'x','check':'check','plus':'plus','minus':'minus',
 'more':'dots-three','edit':'pencil-simple','trash':'trash','search':'magnifying-glass','filter':'funnel','sort':'sort-ascending',
 'calendar':'calendar-blank','clock':'clock','camera':'camera','image':'image','bell':'bell','gear':'gear','user':'user','users':'users',
 'home':'house','list':'list-bullets','package':'package','chart':'chart-line-up','share':'share-network','download':'download-simple',
 'question':'question','chat':'chat-text','eye':'eye','note':'note-pencil','clipboard':'clipboard-text','sun':'sun','moon':'moon',
 'device':'device-mobile','undo':'arrow-u-up-left',
 # status
 'ok':'check-circle','warn':'warning','crit':'warning-octagon','info':'info','nodata':'minus-circle','lock':'lock-simple',
 'offline':'cloud-slash','sending':'cloud-arrow-up','retry':'arrows-clockwise','saved':'device-mobile-camera','verified':'seal-check',
 'conflict':'arrows-split','rejected':'x-circle',
 # domain
 'oxygen':'drop','temp':'thermometer-simple','aerator':'fan','feed':'grains','weight':'scales','pond':'waves','water':'drop-half-bottom',
 'advisor':'compass','forecast':'trend-up','down-trend':'trend-down','percent':'percent','harvest':'basket','stock':'package','lab':'flask','money':'hand-coins','receipt':'receipt',
}
def _load(n, fill=False):
    p = f"{BASE}/fill/{n}-fill.svg" if fill else f"{BASE}/regular/{n}.svg"
    s=open(p).read()
    return re.search(r'<svg[^>]*>(.*)</svg>', s, re.S).group(1)
def icon(key, size=24, fill=False, cls='az-icon', label=None):
    inner=_load(NAMES[key], fill)
    aria = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return f'<svg class="{cls}" width="{size}" height="{size}" viewBox="0 0 256 256" fill="currentColor" {aria}>{inner}</svg>'
