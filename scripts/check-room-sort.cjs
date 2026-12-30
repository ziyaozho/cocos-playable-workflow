'use strict'
// Read only. Parse embedded JSON, never evaluate the editor or the ad.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const {isDeepStrictEqual: same} = require('node:util')
const [mode, ...args] = process.argv.slice(2)
const tap = /^direct([1-9]\d*)$/.exec(mode || '')
const paired = mode === 'pair' || mode === 'sprite'
if (!args.length || (paired ? args.length !== (mode === 'pair' ? 2 : 4)
    : !['unity','record','editor'].includes(mode) && !(tap && Number.isSafeInteger(+tap[1])))) {
  console.error('Usage: node check-room-sort.cjs unity|record|direct7|direct8|directN|editor file.html [...]\n' +
    '       node check-room-sort.cjs pair applovin.html unity.html\n' +
    '       node check-room-sort.cjs sprite level-name asset-path before.html after.html')
  process.exit(2)
}
const digest = value => createHash('sha256').update(value).digest('hex')
function read(path, editor = false) {
  const bytes = fs.readFileSync(path), html = bytes.toString('utf8')
  const id = editor ? 'data' : 'kitchen-data'
  const tag = new RegExp('<script\\b[^>]*?\\sid\\s*=\\s*["\']'+id+'["\'][^>]*>', 'i').exec(html)
  if (!tag) throw Error('expected script#'+id+' JSON in '+path)
  const start = tag.index + tag[0].length, end = html.indexOf('</script>', start)
  if (end < 0) throw Error('unclosed script#'+id)
  const data = JSON.parse(html.slice(start, end))
  if (editor && (!Array.isArray(data) || !data.length)) throw Error('expected nonempty editor scene array')
  return {data, source:html.slice(0,start)+html.slice(end), html, info:{path,bytes:bytes.length,sha256:digest(bytes)}}
}
function report(info, fail) {
  console.log(JSON.stringify({...info,mode,fail}))
  if (fail.length) process.exitCode = 1
}
function references(l) {
  return new Set([l.background, ...l.items.map(o=>o.asset), ...Object.values(l.ui||{})])
}
function scene({level:l,files}, fail, editor = false) {
  const ids = new Set(), counts = new Map(), assets = new Set()
  const reject = msg => fail.push((editor ? l.name+' ' : '')+msg)
  if (!l.items.length) reject('empty level')
  for (const o of l.items) {
    if (o.key == null || ids.has(o.key)) reject('invalid key '+o.key)
    ids.add(o.key)
    if (!o.asset || typeof o.asset !== 'string') reject('missing asset for '+o.key)
    if (![o.w,o.h].every(x=>Number.isFinite(x) && x>0)) reject('invalid size '+o.key)
    if (editor && ![o.px,o.py,o.angle].every(Number.isFinite)) reject('invalid pose '+o.key)
    if (!o.decorative) {
      assets.add(o.asset)
      counts.set(o.category,(counts.get(o.category)||0)+1)
    }
  }
  if (typeof l.background !== 'string' || !l.background) reject('missing background')
  for (const ref of references(l)) {
    if (typeof ref === 'string' && !ref.startsWith('data:') && !Object.hasOwn(files,ref)) reject('missing '+ref)
    else if (typeof ref === 'string' && !ref.startsWith('data:') && !files[ref]) reject('empty '+ref)
  }
  if (editor) for (const key of l.guideKeys||[]) if (!ids.has(key)) reject('unknown guide key '+key)
  if (mode === 'record') {
    if (l.endAfterOrders !== l.orders.length) reject('early order limit')
    for (const o of l.orders) {
      if (!Number.isInteger(o.target) || o.target<=0) reject('invalid target '+o.label)
      counts.set(o.category,(counts.get(o.category)||0)-o.target)
    }
    for (const [key,n] of counts) if (n!==0) reject('item/order mismatch '+key+' delta '+n)
  }
  return {name:l.name, items:ids.size, collectible:l.items.filter(o=>!o.decorative).length,
    assetRefs:assets.size, orders:l.orders.length, threshold:l.storeOnEligibleTap??null}
}
function single(path) {
  const fail=[], file=read(path,mode==='editor')
  if (mode==='editor') {
    const names=new Set()
    const levels=file.data.map(({j})=>{
      const stats=scene(j,fail,true)
      if (!stats.name || names.has(stats.name)) fail.push('invalid or duplicate level '+stats.name)
      names.add(stats.name)
      return stats
    })
    return report({...file.info,levels},fail)
  }
  const {source,html,data,info}=file, l=data.level, stats=scene(data,fail)
  const call=/\bmraid\s*\.\s*open\s*\(/.exec(html)
  if (mode==='record' && (/\b(?:mraid|window)\s*\.\s*open\s*\(/.test(source)||l.storeOnEligibleTap||l.storeUrl))
    fail.push('store entry in recording')
  if (tap && l.storeOnEligibleTap!==+tap[1]) fail.push('expected threshold '+tap[1])
  if (mode==='unity') {
    if (l.adChannel!=='unity') fail.push('wrong channel')
    if (info.bytes>=5000000) fail.push('size budget')
    if (!/\bmraid\.open\s*\(/.test(source)) fail.push('missing literal mraid.open call')
    if (/\bwindow\.open\s*\(/.test(source)) fail.push('browser fallback')
    if (/<script\b[^>]*\bsrc\s*=/i.test(source)) fail.push('external script')
    for (const m of source.matchAll(/\bmraid\.open\(\s*["']([^"']+)["']/g))
      if (l.storeUrl && m[1]!==l.storeUrl) fail.push('store URL mismatch')
  }
  report({...info,...stats,firstOpenByte:call?Buffer.byteLength(html.slice(0,call.index)):null,store:l.storeUrl},fail)
}
function pair() {
  const fail=[], [a,b]=args.map(p=>read(p)), x=a.data.level,y=b.data.level
  scene(a.data,fail)
  scene(b.data,fail)
  if (x.adChannel!=='applovin'||y.adChannel!=='unity') fail.push('expected AppLovin followed by Unity')
  for (const k of ['name','items','background','sourceH','pad','room','mapBounds','camera','cameraTour','guideKeys',
    'ui','hud','style','slots','orders','initialOrders','endAfterOrders','storeOnEligibleTap'])
    if (!same(x[k],y[k])) fail.push('level differs: '+k)
  for (const ref of references(x)) if (typeof ref==='string' && !ref.startsWith('data:') &&
    !same(a.data.files[ref],b.data.files[ref])) fail.push('resource differs: '+ref)
  report({files:[a.info,b.info],name:x.name},fail)
}
function sprite() {
  const [name,asset,before,after]=args, a=read(before,true), b=read(after,true)
  const locate = doc => {
    const matches=doc.data.filter(d=>d.j.level.name===name)
    if (matches.length!==1) throw Error('expected exactly one level named '+name)
    const {level,files}=matches[0].j, keys=level.items.filter(o=>o.asset===asset).map(o=>o.key)
    if (!keys.length || !Object.hasOwn(files,asset) || !/^data:image\/[^,]+;base64,.+/i.test(files[asset]))
      throw Error('expected a referenced embedded sprite '+asset)
    return {files,keys}
  }
  const old=locate(a), current=locate(b), fail=[]
  if (old.files[asset]===current.files[asset]) fail.push('sprite unchanged')
  // Undo the expected replacement in memory. Compare every scene, item order, template and storage code.
  old.files[asset]=current.files[asset]
  if (!same(a.data,b.data)) fail.push('additional editor data changed')
  if (a.source!==b.source) fail.push('editor code or markup changed')
  report({files:[a.info,b.info],name,asset,affectedKeys:current.keys},fail)
}
for (const path of paired ? [mode] : args) {
  try {
    if (mode==='pair') pair()
    else if (mode==='sprite') sprite()
    else single(path)
  } catch (err) {
    console.error(path,err.message.slice(0,220))
    process.exitCode=1
  }
}
