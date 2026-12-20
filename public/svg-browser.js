// <svg-browser src="page">: shows the SVG figures a page or folder listing links to, or those
// in a local folder the user picks, with labels and descriptions from markdown files of the
// same name. The local-only attribute hides the link for loading a site.
// Single file, no dependencies. See https://github.com/madsh/svg-browser for usage.
//
// Copyright (c) 2026 Mads Hjorth. Licensed under the EUPL 1.2.
// SPDX-License-Identifier: EUPL-1.2
(function(){
var CSS='\
:host{display:block;--bg:#fff;--ink:#1c1f24;--muted:#5b6370;--line:#d9dde3;--rule:#aab1ba;--accent:#1a5fb4;--panel:#f5f6f8;--shade:.45;--warn:#b45309;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}\
@media (prefers-color-scheme:dark){:host{--bg:#14171a;--ink:#e8eaed;--muted:#9aa3ad;--line:#2c3238;--rule:#4a525b;--accent:#7db3ff;--panel:#1d2126;--shade:.65;--warn:#f0a44b;color-scheme:dark}}\
*{box-sizing:border-box}\
.app{position:relative;display:flex;min-height:100vh}\
.app{--menu:clamp(140px,var(--menu-width,220px),40vw);--texts:clamp(200px,var(--text-width,320px),40vw)}\
aside{flex:0 0 var(--menu);min-width:0;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;border-right:1px solid var(--line);padding:12px 8px;transition:flex-basis .15s}\
aside.closed{flex-basis:0;padding:0;border:0}aside.closed>:not(.toggle){display:none}\
#text{flex-basis:var(--texts);padding:12px 0 0 16px;border-right:0;border-left:1px solid var(--line)}#text.closed{flex-basis:0;padding:0;border:0}\
.grip{position:absolute;top:0;bottom:0;right:-5px;width:9px;cursor:col-resize;touch-action:none}#text .grip{right:auto;left:-5px}\
.grip::after{content:"";position:absolute;top:0;bottom:0;left:3px;width:3px}.grip:hover::after,.grip:focus-visible::after,.drag .grip:active::after{background:var(--accent)}.grip:focus-visible{outline:none}\
.app.drag{cursor:col-resize;user-select:none;-webkit-user-select:none}.app.drag aside{transition:none}\
.grip.row{position:relative;flex:none;right:auto;width:auto;height:9px;margin:4px 0 -5px;cursor:row-resize}.grip.row::after{left:0;right:0;top:3px;bottom:auto;width:auto;height:3px}.app.drag.rows{cursor:row-resize}\
#aside.closed .toggle{position:absolute;left:8px;top:12px}\
#text.closed .toggle{position:absolute;right:96px;top:12px;margin:0}\
.toggle{display:flex;align-items:center;justify-content:center;flex:none;align-self:flex-end;width:32px;height:32px;padding:0;margin:0 0 8px}#text .toggle{align-self:flex-start}\
.toggle svg{width:18px;height:18px;transition:transform .15s}aside.closed .toggle svg{transform:rotate(180deg)}\
#source{flex:none;margin:8px 0 0;padding:10px 2px 0;border-top:1px solid var(--line);font-size:12px}\
#where{display:flex;margin:0 0 6px;color:var(--muted)}#where:empty{display:none}#where b{flex:none;max-width:100%;font-weight:400;overflow-wrap:anywhere}#where span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
#source .link{font-size:12px;color:var(--accent);border:0;border-radius:2px;padding:0;margin:0 12px 0 0}#source .link:hover{text-decoration:underline}\
#urlform{display:flex;gap:4px;margin:0 0 8px}#urlform[hidden]{display:none}#urlform button{font-size:12px}\
#url{flex:1;min-width:0;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--rule);border-radius:8px;padding:6px 8px}\
#files{flex:1;min-height:0;overflow:auto;list-style:none;margin:0;padding:0}\
#files button{display:block;width:100%;text-align:left;border:0;border-radius:6px;padding:6px 10px}\
#files button:hover{background:var(--panel)}#files button[aria-current="true"]{background:var(--panel);font-weight:600}\
main{flex:1;min-width:0;padding:52px 20px 12px}\
button{font:inherit;font-size:14px;color:var(--ink);background:transparent;border:1px solid var(--rule);border-radius:8px;padding:6px 10px;cursor:pointer}\
header{display:flex;align-items:center;min-height:32px;margin:0 0 12px}\
h1{font-size:20px;font-weight:600;margin:0}\
.lang{position:absolute;right:20px;top:12px}.lang[hidden]{display:none}\
#langbtn{display:flex;align-items:center;gap:6px;height:32px;padding:0 10px}#langbtn svg{width:18px;height:18px}\
#langmenu{position:absolute;right:0;top:calc(100% + 4px);min-width:170px;margin:0;padding:4px;list-style:none;background:var(--bg);border:1px solid var(--rule);border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.15);z-index:5}\
#langmenu[hidden]{display:none}\
#langmenu button{display:flex;justify-content:space-between;width:100%;border:0;border-radius:6px;text-align:left}\
#langmenu button:hover,#langmenu button:focus-visible{background:var(--panel)}#langmenu button[aria-checked="true"]{font-weight:600}\
#warnings{flex:none;margin:0;padding:10px 2px 0;max-height:clamp(52px,var(--warning-height,35vh),min(70vh,100vh - 220px));overflow-wrap:anywhere;overflow:auto;background:var(--bg);border-top:1px solid var(--line);font-size:12px;color:var(--muted)}#warnings[hidden]{display:none}\
#warnings ul{list-style:none;margin:0;padding:0}#warnings li{position:relative;padding-left:18px;white-space:pre-line}#warnings li+li{margin-top:2px}#warnings a{color:inherit;text-decoration-color:var(--rule)}#warnings a:hover,#warnings a:focus-visible{text-decoration-color:currentColor}\
#warnings li::before{content:"⚠\\FE0E" / "";position:absolute;left:0;color:var(--warn)}\
#fig svg{display:block;width:100%;height:auto;max-height:calc(100vh - 108px)}#fig svg g[id]{cursor:pointer}#fig svg rect{pointer-events:all}#fig svg [tabindex]{outline:none}\
@media (prefers-color-scheme:dark){#fig.paper>svg{background:#fff}}\
#fig svg .light{animation:light .25s}@keyframes light{from{opacity:0}}\
#desc{flex:1;min-height:0;overflow:auto;overflow-wrap:anywhere;padding:0 16px 12px 0}#desc[hidden]{display:none}\
#desc h2{font-size:16px;margin:0 0 2px}#desc p{margin:6px 0}.ends{font-size:12px;color:var(--muted)}#desc ul,#desc ol{margin:6px 0;padding-left:22px}code{font:.92em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}#desc a{color:var(--accent)}\
#desc .cite{font-size:12px;font-weight:400;color:var(--muted)}#desc .cite.named{font:inherit;color:inherit}#desc .cite a{color:inherit;text-decoration:none}#desc .cite a:hover,#desc .cite a:focus-visible{color:var(--accent);text-decoration:underline}\
#desc .sources{margin:12px 0 0;padding:8px 0 0;border-top:1px solid var(--line);font-size:12px;color:var(--muted)}#desc .sources div{margin:0 0 4px}#desc dt,#desc dd{display:inline;margin:0}\
#desc.steps p,#desc.steps li{cursor:pointer}#desc.steps.on p,#desc.steps.on li{color:var(--muted)}#desc.steps.on [aria-current]{color:var(--ink);font-weight:600}\
#tip{position:fixed;z-index:6;max-width:min(320px,calc(100vw - 16px));padding:8px 12px;background:var(--bg);border:1px solid var(--rule);border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.15);font-size:14px;overflow-wrap:anywhere;pointer-events:none}#tip[hidden]{display:none}\
#tip h2{font-size:14px;margin:0}#tip p,#tip ul,#tip ol{margin:4px 0 0}#tip ul,#tip ol{padding-left:20px}#tip a{color:inherit}\
@media (max-width:800px){#text:not(.closed){position:fixed;left:0;right:0;bottom:0;top:auto;height:45vh;background:var(--bg);border-left:0;border-top:1px solid var(--line)}#aside:not(.closed)~#text{left:var(--menu)}#text .grip{display:none}main{padding-bottom:45vh}}';
var HTML='<style>'+CSS+'</style>\
<div class="app" id="app">\
<aside id="aside">\
<button id="toggle" class="toggle" aria-label="Toggle menu" aria-expanded="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>\
<ul id="files"></ul>\
<div id="warninggrip" class="grip row" role="separator" aria-orientation="horizontal" aria-label="Height of the warnings" tabindex="0" hidden></div>\
<section id="warnings" aria-label="Warnings" aria-live="polite" hidden><ul></ul></section>\
<div id="source">\
<p id="where"></p>\
<form id="urlform" hidden><input id="url" type="url" required placeholder="https://…" aria-label="URL of a page that links to SVG files"><button>Load</button></form>\
<button id="pick" class="link">Load folder…</button><button id="site" class="link" aria-expanded="false" aria-controls="urlform">Load site…</button>\
<input id="dir" type="file" webkitdirectory hidden>\
</div>\
<div id="menugrip" class="grip" role="separator" aria-orientation="vertical" aria-label="Width of the menu" tabindex="0"></div>\
</aside>\
<main>\
<header>\
<h1 id="title"></h1>\
</header>\
<div id="fig"></div>\
</main>\
<div id="tip" aria-hidden="true" hidden></div>\
<aside id="text">\
<button id="texttoggle" class="toggle" aria-label="Toggle text" aria-expanded="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>\
<div id="desc" aria-live="polite" hidden></div>\
<div id="textgrip" class="grip" role="separator" aria-orientation="vertical" aria-label="Width of the text" tabindex="0"></div>\
</aside>\
<div class="lang" id="lang" hidden>\
<button id="langbtn" aria-haspopup="menu" aria-expanded="false" aria-controls="langmenu" aria-label="Language">\
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>\
<span id="langcode">EN</span>\
</button>\
<ul id="langmenu" role="menu" hidden></ul>\
</div>\
</div>';

function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
var REF=/^#[\p{L}\p{N}_-]+$/u; // a link to an element in the figure
function refs(lines){return (lines.join('\n').match(/\]\(#[\p{L}\p{N}_-]+\)/gu)||[]).map(function(m){return m.slice(3,-1)})}
var URL_START=/^(https?:\/\/|\/|\.|#)/;
// Citations are written as in Pandoc: [see @key, page 3; @other] or, in a sentence, @key [page 3].
// An address right after the brackets, [@key, page 3](url), is an addition of ours.
var KEY='[\\p{L}\\p{N}_]+(?:[:.#$%+?~/-][\\p{L}\\p{N}_]+)*';
var CITED=new RegExp('^(|.*?[^\\p{L}\\p{N}\\\\])(-?)@('+KEY+')(.*)$','u');
var SOURCE=new RegExp('^\\s*(?:[-*]\\s+)?\\[@('+KEY+')\\]:\\s*(.+)$','u');
var INLINE=new RegExp('<code>.*?</code>|\\\\@|(\\s*)\\[([^\\[\\]]*@[^\\[\\]]*)\\](?:\\(([^)\\s]+)\\))?|(^|[^\\p{L}\\p{N}\\\\@/.])(-?)@('+KEY+')(?:\\s+\\[([^\\[\\]@]*)\\](?!\\())?|\\[([^\\]]+)\\]\\(([^)\\s]+)\\)','gu');
// "see @a, page 3; -@b" as [{before, bare, key, after}], or null if it is not a citation.
function citedIn(s){
  var parts=[];
  s.split(';').forEach(function(t){ // not at the end of an &amp;
    var last=parts.length-1;
    if(last>=0&&(/&(amp|lt|gt|quot)$/.test(parts[last])||t.indexOf('@')<0))parts[last]+=';'+t;else parts.push(t);
  });
  var items=parts.map(function(t){var m=t.match(CITED);return m&&{before:m[1].replace(/^\s+/,''),bare:!!m[2],key:m[3],after:m[4].replace(/\s+$/,'')}});
  return items.every(Boolean)?items:null;
}
// Bold, italic, `code`, and \* for an ordinary *. Addresses are left as they are. With plain, only the text.
var STYLE=/`([^`]+)`|\\([*_`.)])|\]\([^)\s]*\)|https?:\/\/[^\s)]+|\*\*((?:[^*]|\*(?!\*))+)\*\*|\*(?![\s*])([^*]*[^\s*])\*(?!\*)|(^|[^\p{L}\p{N}_])_(?![\s_])([^_]*[^\s_])_(?![\p{L}\p{N}_])/gu;
function styled(s,plain){
  function tag(name,t){return plain?t:'<'+name+'>'+t+'</'+name+'>'}
  return s.replace(STYLE,function(m,code,escaped,bold,star,before,line){
    if(code)return tag('code',code);
    if(escaped)return escaped;
    if(bold)return tag('strong',styled(bold,plain));
    if(star)return tag('em',styled(star,plain));
    return line?before+tag('em',styled(line,plain)):m;
  });
}
// cite(items,url,named) gives the HTML for a citation, or null to show it as it is written.
// named: it is part of the sentence. bare: written -@key, to show only the part.
function inline(s,cite){
  s=styled(esc(s));
  function link(m,t,u){if(REF.test(u))return '<a href="'+u+'" data-ref="'+u.slice(1)+'">'+t+'</a>';return URL_START.test(u)?'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+'</a>':m}
  return s.replace(INLINE,function(m,space,group,url,lead,bare,key,part,t,u){
    if(m==='\\@')return '@';
    if(/^<code>/.test(m))return m;
    if(t)return link(m,t,u);
    var items=key?[{before:'',bare:!!bare,key:key,after:part?', '+part:''}]:citedIn(group),html=items&&cite?cite(items,url,!!key&&!bare):null;
    if(html===null)return url?space+link(m,group,url):m;
    return key?lead+html:(html&&space?' ':'')+html;
  });
}
// The sources cited in a text. sure: written so that it can't be a link or a name like @someone.
function citations(lines){
  var out=[];
  lines.forEach(function(l){inline(l,function(items,url,named){items.forEach(function(x){out.push({key:x.key,sure:!url&&!named})});return ''})});
  return out;
}
function render(lines,cite){
  var out=[],para=[],list=null;
  function fp(){if(para.length){var h='';para.forEach(function(l,i){var hard=/\\$/.test(l)||/ {2,}$/.test(l);var t=l.replace(/\\$/,'').replace(/\s+$/,'');h+=inline(t,cite)+(i<para.length-1?(hard?'<br>':' '):'')});out.push('<p>'+h+'</p>');para=[]}}
  function fl(){if(list){out.push('<'+list.tag+(list.start>1?' start="'+list.start+'"':'')+'>'+list.items.join('')+'</'+list.tag+'>');list=null}}
  // Blank lines may separate items. Inside a paragraph, a line like "2024. It" is not an item.
  lines.forEach(function(l){
    var m=l.match(/^\s*(?:[-*]|(\d{1,9})[.)])\s+(.*)$/),tag=m&&m[1]?'ol':'ul';
    if(m&&!(m[1]&&+m[1]!==1&&para.length)){
      fp();if(list&&list.tag!==tag)fl();
      (list=list||{tag:tag,start:+m[1],items:[]}).items.push('<li>'+inline(m[2],cite)+'</li>');
    }else if(/^\s*$/.test(l))fp();
    else{fl();para.push(l)}
  });
  fp();fl();return out.join('');
}
function attrs(s){var o={},r=/([\w-]+)=([\w-]+)/g,m;while((m=r.exec(s)))o[m[1]]=m[2];return o}
// The id of an element in a figure that has no ids of its own: "Data provider" is data-provider,
// and the relation "Data provider → Service Provider" is data-provider--service-provider.
var ARROW=/\s*(?:→|->)\s*/;
function slug(name){return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')}
function relationSlug(name){
  var ends=name.split(ARROW),to=ends[1].split(/:\s+/); // "A → B: label" when there are several from A to B
  return slug(ends[0])+'--'+slug(to[0])+(to[1]?'--'+slug(to[1]):'');
}
// The bounds of a drawn element in the coordinates of the figure, also if it is moved or scaled.
function boundsIn(svg,e){
  var b=e.getBBox(),m=svg.getScreenCTM().inverse().multiply(e.getScreenCTM());
  var c=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(function(q){return [m.a*q[0]+m.c*q[1]+m.e,m.b*q[0]+m.d*q[1]+m.f]});
  var xs=c.map(function(q){return q[0]}),ys=c.map(function(q){return q[1]});
  return {left:Math.min.apply(null,xs),top:Math.min.apply(null,ys),right:Math.max.apply(null,xs),bottom:Math.max.apply(null,ys),matrix:m};
}
// Figures exported from Archi have no ids and no groups, only shapes and texts in drawing order:
// for each box its filled body, outline, icon and name, and then for each relation its line,
// arrowhead and label. This finds them, and puts each in a group with an id made from its name.
// Nothing changes in how the figure looks. Returns {id: {name, texts, width, line, from, to}}.
function findElements(svg){
  var found=[],boxes=[],cur=null,out={};
  var parts=[].slice.call(svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text,image')).filter(function(e){return !e.closest('defs,clipPath,mask,marker,symbol,pattern')});
  // Take the parts out of their groups, which follow changes of colour and not the elements.
  parts.forEach(function(e){
    for(var p=e.parentNode;p!==svg;p=p.parentNode)[].forEach.call(p.attributes,function(a){
      if(a.name==='transform')e.setAttribute('transform',a.value+' '+(e.getAttribute('transform')||''));
      else if(a.name!=='class'&&!e.hasAttribute(a.name))e.setAttribute(a.name,a.value);
    });
  });
  parts.forEach(function(e){svg.appendChild(e)});
  function inside(b,box,slack){return b.left>=box.left-slack&&b.right<=box.right+slack&&b.top>=box.top-slack&&b.bottom<=box.bottom+slack}
  // The named box whose edge a line ends at; the smallest, if boxes lie inside each other.
  function boxAt(q){
    var best=null;
    boxes.forEach(function(x){
      if(!x.texts.length)return;
      var b=x.bounds,dx=Math.max(b.left-q.x,q.x-b.right),dy=Math.max(b.top-q.y,q.y-b.bottom),d=Math.abs(Math.max(dx,dy)),area=(b.right-b.left)*(b.bottom-b.top);
      if(d<=3&&(!best||d<best.d||(d===best.d&&area<best.area)))best={d:d,area:area,box:x};
    });
    return best&&best.box;
  }
  parts.forEach(function(e){
    var css=getComputedStyle(e),b=boundsIn(svg,e),w=b.right-b.left,h=b.bottom-b.top,isText=e.localName==='text';
    if(!isText&&css.fill!=='none'&&w>=15&&h>=15){ // the body of a box
      if(cur&&cur.bounds&&!cur.texts.length&&(inside(b,cur.bounds,2)||inside(cur.bounds,b,2))){
        var c=cur.bounds;cur.bounds={left:Math.min(c.left,b.left),top:Math.min(c.top,b.top),right:Math.max(c.right,b.right),bottom:Math.max(c.bottom,b.bottom)};
        cur.parts.push(e);return;
      }
      cur={bounds:b,parts:[e],texts:[]};boxes.push(cur);found.push(cur);return;
    }
    if(cur&&cur.bounds&&inside(b,cur.bounds,isText?12:2)){cur.parts.push(e);if(isText)cur.texts.push(e);return}
    if(e.getPointAtLength&&css.fill==='none'&&css.stroke!=='none'){
      var m=b.matrix,ends=[e.getPointAtLength(0),e.getPointAtLength(e.getTotalLength())].map(function(q){return q.matrixTransform(m)});
      var open=Math.abs(ends[0].x-ends[1].x)+Math.abs(ends[0].y-ends[1].y)>1,from=open&&boxAt(ends[0]),to=from&&boxAt(ends[1]);
      if(to){cur={line:e,from:from,to:to,parts:[e],texts:[]};found.push(cur);return}
    }
    if(cur&&cur.line){cur.parts.push(e);if(isText)cur.texts.push(e)}else cur=null;
  });
  found=found.filter(function(x){return x.line||x.texts.length});
  found.forEach(function(x){x.name=x.texts.map(function(t){return t.textContent.trim()}).join(' ').trim()});
  function add(x,id){
    var n=1,unique=id;while(out[unique])unique=id+'-'+(++n);
    var g=document.createElementNS(svg.namespaceURI,'g');
    x.id=g.id=unique;svg.insertBefore(g,x.parts[0]);x.parts.forEach(function(e){g.appendChild(e)});
    x.texts.forEach(function(t){t.removeAttribute('clip-path')}); // a translation may need more room
    out[unique]=x;
  }
  found.forEach(function(x){if(!x.line){x.width=x.bounds.right-x.bounds.left-32;add(x,slug(x.name))}});
  found.forEach(function(x){
    if(!x.line)return;
    var same=found.filter(function(y){return y.line&&y.from===x.from&&y.to===x.to});
    add(x,x.from.id+'--'+x.to.id+(same.length>1&&x.name?'--'+slug(x.name):''));
    // A wide invisible line, because a thin one is hard to hit with the mouse.
    var hit=x.line.cloneNode(false);hit.removeAttribute('clip-path');hit.setAttribute('class','hit');
    hit.style.cssText='fill:none;stroke:transparent;stroke-width:12;stroke-dasharray:none;pointer-events:stroke';
    x.parts[0].parentNode.insertBefore(hit,x.parts[0]);
  });
  return out;
}
function labelEl(g){return [].slice.call(g.querySelectorAll('text')).filter(function(t){return t.closest('[id]')===g})[0]}
function sanitize(root){
  // Figures can come from any URL, so only SVG elements without script are kept.
  [].slice.call(root.querySelectorAll('*')).forEach(function(n){
    if(n.namespaceURI!=='http://www.w3.org/2000/svg'||/^(script|foreignObject)$/i.test(n.localName)||/href$/i.test(n.getAttribute('attributeName')||''))n.remove();
  });
  [root].concat([].slice.call(root.querySelectorAll('*'))).forEach(function(n){[].slice.call(n.attributes).forEach(function(a){if(/^on/i.test(a.name)||(/href$/i.test(a.name)&&/^javascript:/i.test(a.value.replace(/[\x00-\x20]/g,''))))n.removeAttribute(a.name)})});
}
function languageName(c){try{return new Intl.DisplayNames(['en'],{type:'language'}).of(c)}catch(e){return c}}

var FRESH={cache:'no-cache'}; // always ask the server whether the file has changed
// A source is where figures are read from: {name, list() -> file names, read(file) -> text or null}.
// A page: the figures are the SVGs it links to, wherever they are. Links are not followed further.
// The markdown of a figure is looked for next to it.
function pageSource(page){
  var base=page,svgs={};
  return {
    name:page.href,
    list:function(){
      return fetch(page,FRESH).then(function(r){if(!r.ok)throw new Error(page.href);base=new URL(r.url||page);return r.text()}).then(function(txt){
        var doc=new DOMParser().parseFromString(txt,'text/html');
        svgs={};
        [].slice.call(doc.querySelectorAll('a[href]')).forEach(function(a){
          try{
            var u=new URL(a.getAttribute('href'),base),m=decodeURIComponent(u.pathname.split('/').pop()).match(/^(.+)\.svg$/i);
            if(m&&/^https?:$/.test(u.protocol)&&!svgs[m[1]+'.svg'])svgs[m[1]+'.svg']=u;
          }catch(e){}
        });
        return Object.keys(svgs);
      });
    },
    read:function(f){
      var u=svgs[f.replace(/\.md$/,'.svg')];
      if(!u)u=new URL(encodeURIComponent(f),base);
      else if(/\.md$/.test(f)){u=new URL(u);u.pathname=u.pathname.replace(/\.svg$/i,'.md')}
      return fetch(u,FRESH).then(function(r){return r.ok?r.text():null});
    }
  };
}
// Browsers tell the page a picked folder's name, but not where it is.
function folderName(name){return 'file://…/'+name+'/'}
// A folder on this computer. Its files are read in the browser and not sent anywhere.
// Only files directly in the folder count, not those in subfolders.
function folderSource(dir){
  return {
    name:folderName(dir.name),
    list:function(){var it=dir.keys(),out=[];return (function step(){return it.next().then(function(x){if(x.done)return out;out.push(x.value);return step()})})()},
    read:function(f){return dir.getFileHandle(f).then(function(h){return h.getFile()}).then(function(x){return x.text()})}
  };
}
// The same for browsers without showDirectoryPicker, from <input webkitdirectory>.
function filesSource(files){
  var map={},name='';
  [].forEach.call(files,function(f){var p=f.webkitRelativePath.split('/');name=p[0];if(p.length===2)map[f.name]=f});
  return {
    name:folderName(name),
    list:function(){return Promise.resolve(Object.keys(map))},
    read:function(f){return map[f]?map[f].text():Promise.resolve(null)}
  };
}

class SvgBrowser extends HTMLElement{
  connectedCallback(){
    if(this._init)return;this._init=true;
    var self=this,root=this.attachShadow({mode:'open'});root.innerHTML=HTML;
    var ui={};[].forEach.call(root.querySelectorAll('[id]'),function(e){ui[e.id]=e});
    var $=function(id){return ui[id]}; // not a lookup in the page: a figure may have an element called "text"
    var listing=new URL(this.getAttribute('src')||'index.html',document.baseURI);
    var S={name:null,els:{},db:{},titles:{},sources:{},error:'',main:'en',lang:'en',sel:null,found:{},names:{},hasMd:false,shown:false,step:0}; // step: 0 is the whole narrative, 1 its first step
    var source=null,loading=null,reads=0,lists=0,turn=0; // turn: lets a newer request cancel an older, slower one

    function parse(md){
      var out={},last=null,c=null,pre=[],seen=false,titles={},sources=Object.create(null),sourceLines=Object.create(null),lines=md.split('\n'),start=0,main='en';
      if(lines[0]==='---'){
        var k=lines.indexOf('---',1);
        if(k>0){
          var inT=false;
          // The language of everything that is not marked with another one.
          lines.slice(1,k).forEach(function(l){var t=l.match(/^lang:\s*["']?([A-Za-z][\w-]*)["']?\s*$/);if(t)main=t[1]});
          lines.slice(1,k).forEach(function(l){
            var t=l.match(/^title:\s*(.*)$/);
            if(t){inT=true;if(t[1])titles[main]=t[1].trim();return}
            var x=inT&&l.match(/^\s+([\w-]+):\s*(.+)$/);
            if(x){titles[x[1]]=x[2].trim()}else if(!/^\s*$/.test(l)){inT=false}
          });
          start=k+1;lines=lines.slice(start);
        }
      }
      // The numbers of the lines are for the links in the warnings.
      lines.forEach(function(l,n){
        // "- [@key]: source" belongs to the whole file, wherever it is.
        var source=l.match(SOURCE);
        if(source){sources[source[1]]=source[2].trim();sourceLines[source[1]]=start+n;return}
        var m=l.match(/^(#{1,2})\s+(.+?)(?:\s*\{(?:#([\p{L}\p{N}_-]+))?([^}]*)\})?\s*$/u);
        if(m){
          seen=true;var a=attrs(m[4]||''),relation=m[1].length===2&&ARROW.test(m[2]);
          // "A → B" tells which relation it is, and is not a new label for it.
          c={id:m[3]||(relation?relationSlug(m[2]):slug(m[2])),level:m[1].length,label:relation?null:m[2],lang:a.lang||main,target:a.target,at:start+n,lines:[]};
          if(c.lang===main){if(c.level===1)last=c.id;else c.source=last}
          if(c.lang===main&&c.id==='narrative')S.reserved=c.at;
          out[c.lang+':'+c.id]=c;
        }else if(c){c.lines.push(l)}else if(!seen){pre.push(l)}
      });
      out[main+':narrative']={id:'narrative',level:1,label:'Narrative',lang:main,lines:pre};
      // A heading above the list of sources is not an element.
      if(Object.keys(sources).length&&!hasText(out[main+':sources']))delete out[main+':sources'];
      S.main=main;S.top=start;S.titles=titles;S.sources=sources;S.sourceLines=sourceLines;
      return out;
    }
    function hasText(d){return !!d&&/\S/.test(d.lines.join(''))}
    // The text of an element or the narrative: in the chosen language, or else in the main one.
    function text(id){var d=S.db[S.lang+':'+id],main=S.db[S.main+':'+id];return hasText(d)?d.lines:hasText(main)?main.lines:[]}
    // A text with its citations, like "[EIF, page 9]", and the sources they refer to below it.
    // The key is the label, and the whole source is its tooltip. With plain, as at the mouse,
    // there is nothing to click, so only keys that are part of a sentence are shown.
    function cited(lines,plain){
      var used=[],html=render(lines,function(items,url,named){
        if(!items.some(function(x){return S.sources[x.key]}))return null;
        if(plain)return named?items[0].key:'';
        var shown=items.map(function(x,i){
          var source=S.sources[x.key];
          if(!source)return x.before+'@'+x.key+x.after;
          if(used.indexOf(x.key)<0)used.push(x.key);
          var own=source.match(/\]\(((?:https?:\/\/|\/|\.)[^)\s]+)\)/),to=i===items.length-1&&url&&URL_START.test(url)?url:own&&esc(own[1]);
          var part=x.after.replace(/^,\s*/,''),bare=x.bare&&part;
          var text=x.before+'<abbr title="'+esc(styled(source,true).replace(/\[([^\]]+)\]\([^)\s]+\)/g,'$1'))+'">'+(bare?part:x.key)+'</abbr>'+(bare||!part?'':named?' ['+part+']':x.after);
          return to?'<a href="'+to+'" target="_blank" rel="noopener noreferrer">'+text+'</a>':text;
        }).join('; ');
        return '<span class="cite'+(named?' named':'')+'">'+(named?shown:'['+shown+']')+'</span>';
      });
      return html+(used.length?'<dl class="sources" aria-label="Sources">'+Object.keys(S.sources).filter(function(key){return used.indexOf(key)>=0}).map(function(key){return '<div><dt>'+key+':</dt> <dd>'+inline(S.sources[key])+'</dd></div>'}).join('')+'</dl>':'');
    }
    function show(id){
      S.sel=id;highlight([]);$('desc').className='';
      var box=$('desc');
      if(!S.hasMd&&!id){box.hidden=true;return}
      box.hidden=false;
      if(!id){box.innerHTML=cited(text('narrative'));if(hasSteps()){box.className='steps';showStep()}return}
      // The heading is what tells the reader which element this is, so there always is one.
      box.innerHTML=headingOf(id)+cited(text(id));
    }
    // Shines a light on the elements with these ids: a shade over the figure with a soft hole at
    // each of them. The elements themselves are not changed. Styles are inline so that neither
    // the figure's own CSS nor the component's affects the shade.
    function highlight(ids){
      var svg=$('fig').querySelector('svg'),old=svg&&svg.querySelector('.light');
      if(old)old.remove();
      var on=ids.filter(function(id){return S.els[id]});
      if(!on.length)return;
      function add(parent,name,attrs,style){
        var n=document.createElementNS('http://www.w3.org/2000/svg',name);
        Object.keys(attrs).forEach(function(k){n.setAttribute(k,attrs[k])});
        if(style)n.style.cssText=style;
        return parent.appendChild(n);
      }
      var v=svg.viewBox.baseVal,area=v&&v.width?{x:v.x,y:v.y,width:v.width,height:v.height}:{x:0,y:0,width:svg.clientWidth,height:svg.clientHeight};
      var soft=12/svg.getScreenCTM().a; // soft: 12 screen pixels
      var plain='stroke:none!important;pointer-events:none!important;fill:';
      var g=add(svg,'g',{'class':'light','aria-hidden':'true'},'pointer-events:none');
      var blur=add(g,'filter',Object.assign({id:'svg-browser-blur',filterUnits:'userSpaceOnUse'},area));
      add(blur,'feGaussianBlur',{stdDeviation:soft/2});
      var mask=add(g,'mask',Object.assign({id:'svg-browser-mask',maskUnits:'userSpaceOnUse'},area));
      add(mask,'rect',area,plain+'#fff!important');
      var holes=add(mask,'g',{filter:'url(#svg-browser-blur)'});
      on.forEach(function(id){
        var hole=add(holes,'g',{'data-for':id}),x=S.found[id];
        function light(e){
          var b=boundsIn(svg,e);
          add(hole,'rect',{x:b.left-soft,y:b.top-soft,width:b.right-b.left+2*soft,height:b.bottom-b.top+2*soft,rx:soft},plain+'#000!important');
        }
        if(!x||!x.line){light(S.els[id]);return}
        // A relation can go around other elements, so the light follows its line.
        var m=boundsIn(svg,x.line).matrix,line=hole.appendChild(x.line.cloneNode(false));
        line.removeAttribute('clip-path');line.setAttribute('transform','matrix('+[m.a,m.b,m.c,m.d,m.e,m.f].join(' ')+')');
        line.style.cssText='fill:none!important;stroke:#000!important;stroke-dasharray:none!important;stroke-linejoin:round;stroke-width:'+2*soft/Math.abs(m.a||1)+'!important';
        [].forEach.call(S.els[id].querySelectorAll('text'),light);
      });
      add(g,'rect',Object.assign({mask:'url(#svg-browser-mask)'},area),plain+'#000!important;fill-opacity:var(--shade)!important');
    }
    // Each paragraph or list item is a step, if the narrative links to any element.
    function hasSteps(){return S.hasMd&&refs(text('narrative')).length>0}
    function steps(){return [].slice.call($('desc').querySelectorAll('p,li'))}
    function showStep(){
      var all=steps(),box=$('desc'),cur;
      S.step=Math.max(0,Math.min(S.step,all.length));cur=all[S.step-1];
      box.classList.toggle('on',!!cur);
      all.forEach(function(n){if(n===cur)n.setAttribute('aria-current','step');else n.removeAttribute('aria-current')});
      highlight(cur?[].map.call(cur.querySelectorAll('[data-ref]'),function(a){return a.dataset.ref}):[]);
      if(cur)cur.scrollIntoView({block:'nearest'});
    }
    function goTo(n){if(S.sel)show(null);S.step=n;showStep()}
    function wholeView(){if(root.activeElement)root.activeElement.blur();if(hasSteps())goTo(0);else show(null);refresh()}
    function focusElement(d){
      if(loading){loading.then(function(){focusElement(d)});return true}
      var ids=Object.keys(S.els),i=ids.indexOf(S.sel);
      if(!ids.length)return false;
      var id=ids[i<0?(d>0?0:ids.length-1):(i+d+ids.length)%ids.length];
      show(id);S.els[id].focus();refresh();return true;
    }
    function changeFigure(d){
      var all=[].slice.call($('files').querySelectorAll('button')),b=all[all.findIndex(function(x){return x.dataset.n===S.name})+d];
      if(b){b.scrollIntoView({block:'nearest'});load(b.dataset.n)}
    }
    // Left/right: steps. Up/down: figures. Tab: elements. Space: whole view.
    // Plus/minus: open and close the menu. While a button or
    // link has the focus, Tab and Space work as usual; Escape moves between the two modes.
    document.addEventListener('keydown',function(ev){
      var t=ev.composedPath()[0],key=ev.key,outside=document.activeElement;
      var step={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[key],figure={ArrowDown:1,ArrowUp:-1}[key];
      if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey||(ev.shiftKey&&key!=='Tab'&&key!=='+')||!$('langmenu').hidden)return;
      if(outside&&outside!==document.body&&outside!==self)return; // the focus is elsewhere on the page
      if(t.isContentEditable||/^(input|textarea|select)$/i.test(t.localName||''))return;
      var onControl=root.activeElement&&!$('fig').contains(root.activeElement);
      if(step){if(!hasSteps())return;goTo(S.step+step)}
      else if(figure)changeFigure(figure);
      else if(key==='+'||key==='-')showMenu(key==='+');
      else if(key==='Tab'){if(onControl||!focusElement(ev.shiftKey?-1:1))return}
      else if(key===' '){if(onControl)return;wholeView()}
      else if(key==='Escape'){if(!onControl&&!S.sel&&!S.step)$('toggle').focus();else wholeView()}
      else return;
      ev.preventDefault();
    });
    // After a mouse click on a button or link, the keys should work on the figure again.
    root.addEventListener('click',function(ev){var b=ev.target.closest('button,a');if(b&&ev.detail>0&&root.activeElement===b)b.blur()});
    $('desc').onclick=function(ev){
      var a=ev.target.closest('a'),ref=a&&a.dataset.ref;
      if(a&&!ref)return;
      if(ref)ev.preventDefault();
      refresh();
      if(S.sel||!hasSteps()){if(S.els[ref])show(ref);return}
      var i=steps().indexOf(ev.target.closest('p,li'));if(i>=0)goTo(i+1);
    };
    // The heading in the text pane is what tells elements apart, so names should be unique.
    function labelOf(id){
      var own=S.hasMd&&S.db[S.lang+':'+id],main=S.hasMd&&S.db[S.main+':'+id];
      return (own&&own.label)||(main&&main.label)||S.names[id]||'';
    }
    function setLabel(id,label){
      var e=S.els[id],x=S.found[id],t=labelEl(e);
      if(!x){if(t)t.textContent=label;return}
      if(!x.texts.length)return;
      [].slice.call(e.children).forEach(function(n){if(n.localName==='text')n.remove()});
      if(label===x.name){x.texts.forEach(function(n){e.appendChild(n)});return}
      // A new label is centred where the old one was. In a box it is wrapped, made smaller if a word
      // is too long, and moved a little to the left, because Archi has an icon in the right corner.
      x.texts.forEach(function(n){e.appendChild(n)});
      var b=x.texts.map(function(n){return n.getBBox()}),left=Math.min.apply(null,b.map(function(q){return q.x})),right=Math.max.apply(null,b.map(function(q){return q.x+q.width}));
      var first=x.texts[0],y=+first.getAttribute('y')||0,step=x.texts[1]?x.texts[1].getAttribute('y')-y:b[0].height;
      x.texts.forEach(function(n){n.remove()});
      function line(text){
        var n=first.cloneNode(false);n.textContent=text;
        n.setAttribute('x',(left+right)/2-(x.width?9:0));n.setAttribute('y',y);n.setAttribute('text-anchor','middle');
        y+=step;return e.appendChild(n);
      }
      var last=null;
      label.split(/\s+/).forEach(function(word){
        if(last){
          var before=last.textContent;last.textContent=before+' '+word;
          if(!x.width||last.getComputedTextLength()<=x.width)return;
          last.textContent=before;
        }
        last=line(word);
      });
      if(x.width)[].forEach.call(e.querySelectorAll('text'),function(n){
        var length=n.getComputedTextLength();
        if(length>x.width)n.style.fontSize=parseFloat(getComputedStyle(n).fontSize)*x.width/length+'px';
      });
    }
    // "From → to" for a relation, in the chosen language.
    function endsOf(id){var x=S.found[id];return x&&x.line?labelOf(x.from.id)+' → '+labelOf(x.to.id):''}
    function headingOf(id){
      var label=labelOf(id),ends=endsOf(id);
      return '<h2>'+esc(label||ends||id)+'</h2>'+(label&&ends?'<div class="ends">'+esc(ends)+'</div>':'');
    }
    // A name in a warning, with the place it is about: the number of a line in the markdown, and the
    // part of that line if not all of it. Without a place, it links to the top of the file.
    function named(name,at,part){return {name:name,at:at,part:part}}
    function headingAt(id,lang){var e=S.db[lang+':'+id];return e&&e.at}
    function sharedNames(){
      var ids={};
      Object.keys(S.els).forEach(function(id){
        if(S.found[id]&&S.found[id].line)return; // known by the boxes it connects
        var name=labelOf(id).trim();
        if(name)(ids['$'+name]=ids['$'+name]||[]).push(id);
      });
      return Object.keys(ids).filter(function(k){return ids[k].length>1}).map(function(k){return warning('The name "'+k.slice(1)+'" is used more than once',ids[k].map(function(id){
        var own=headingAt(id,S.lang);
        return named(id,own===undefined?headingAt(id,S.main):own);
      }))});
    }
    // A warning is a list of texts and names.
    function warning(text,names){return [text+': '].concat(commas(names))}
    function commas(names){return [].concat.apply([],names.map(function(n,i){return i?[', ',n]:[n]}))}
    // Where the entries of a language have something: find(line) gives [name, part of the line] for each.
    function places(entries,find){
      var out=[],seen=[],lines=(S.md||'').split('\n');
      entries.forEach(function(e){
        // The narrative is the text before the first heading, and its lines start after the front matter.
        var from=e.at===undefined?S.top:e.at+1;
        for(var i=0,n=from;i<e.lines.length;n++){
          if(lines[n]!==e.lines[i])continue; // a source, which is not part of the text
          find(lines[n]).forEach(function(x){if(seen.indexOf(x[0])<0){seen.push(x[0]);out.push(named(x[0],n,x[1]))}});
          i++;
        }
      });
      return out;
    }
    // Everything wrong with this figure in the chosen language.
    function warnings(){
      var out=[],lang=S.lang,main=function(id){return S.db[S.main+':'+id]},list=function(text,names){if(names.length)out.push(warning(text,names))};
      if(!Object.keys(S.els).length)out.push(['No named elements in the SVG. When exporting from Archi, turn off "Render text as shapes"']);
      if(!S.hasMd)return out.concat([['No markdown file: '+S.name+'.md']],sharedNames());
      var entries=Object.keys(S.db).map(function(k){return S.db[k]}).filter(function(e){return e.lang===lang});
      var own=entries.filter(function(e){return e.id!=='narrative'});
      var pick=function(test){return own.filter(test).map(function(e){return named(e.id,e.at)})};
      if(lang===S.main&&S.reserved!==null)list('Reserved id used in '+languageName(S.main),[named('narrative',S.reserved)]);
      list('Id not found in the SVG',pick(function(e){return !S.els[e.id]}));
      if(lang===S.main)list('Target is not a box',own.filter(function(e){return e.level===2&&!S.found[e.id]&&!(main(e.target)&&main(e.target).level===1)}).map(function(e){return named(e.id+' → '+(e.target||'none'),e.at)}));
      else{
        list('No '+languageName(S.main)+' entry',pick(function(e){return !main(e.id)}));
        list('Wrong heading level',pick(function(e){return main(e.id)&&main(e.id).level!==e.level}));
      }
      list('Link to unknown id',places(entries,function(l){
        return (l.match(/\[[^\]]+\]\(#[\p{L}\p{N}_-]+\)/gu)||[]).map(function(m){return [m.slice(m.lastIndexOf('#')+1,-1),m]}).filter(function(x){return !S.els[x[0]]});
      }));
      var listed=Object.keys(S.sources).length>0;
      list('No source for the citation',places(entries,function(l){
        return citations([l]).filter(function(c){return !S.sources[c.key]&&(c.sure||listed)}).map(function(c){
          // The whole [citation], or only the key in a sentence.
          var i=l.search(new RegExp('@'+c.key.replace(/[.+?$]/g,'\\$&')+'(?![\\p{L}\\p{N}_])','u')),from=l.lastIndexOf('[',i),to=l.indexOf(']',i);
          return [c.key,i<0?undefined:from>=0&&to>0&&l.slice(from,i).indexOf(']')<0?l.slice(from,to+1):'@'+c.key];
        });
      }));
      if(lang===S.main){
        var used=[];Object.keys(S.db).forEach(function(k){citations(S.db[k].lines).forEach(function(c){used.push(c.key)})});
        list('Source is never cited',Object.keys(S.sources).filter(function(key){return used.indexOf(key)<0}).map(function(key){return named(key,S.sourceLines[key])}));
      }
      // In a figure without ids, the names are shown the way they are written as headings.
      var heading=function(id){var x=S.found[id];return !x?id:x.line?x.from.name+' → '+x.to.name+(/--.*--/.test(id)?': '+x.name:''):x.name};
      // A short list gives the ids. A long one is counted, with the names below: boxes, then relations.
      var missing=function(text,ids,write){
        var place=function(id,name){return named(name,headingAt(id,S.main))};
        if(ids.length<6)return list(text,ids.map(function(id){return place(id,write(id))}));
        var other=[],boxes=[],relations=[];
        ids.forEach(function(id){
          if(!S.els[id])return other.push(place(id,id));
          var x=S.found[id],relation=x?x.line:main(id)&&main(id).level===2;
          (relation?relations:boxes).push(place(id,x&&x.line?heading(id):labelOf(id)||id));
        });
        var count=function(all,one,many){return all.length?[all.length+' '+(all.length===1?one:many)]:[]};
        var w=warning(text,other.concat(count(boxes,'box','boxes'),count(relations,'relation','relations')));
        [boxes,relations].forEach(function(group){group.forEach(function(n,i){w.push((i?'\n':'\n\n')+'– ',n)})});
        out.push(w);
      };
      if(lang===S.main)missing('No description',['narrative'].concat(Object.keys(S.els)).filter(function(id){return !hasText(main(id))}),heading);
      else missing('No translation',(S.titles[S.main]&&!S.titles[lang]?['title']:[]).concat(['narrative'],Object.keys(S.db).filter(function(k){return k.indexOf(S.main+':')===0&&k!==S.main+':narrative'}).map(function(k){return k.slice(S.main.length+1)})).filter(function(id){return id==='title'||(hasText(main(id))&&!hasText(S.db[lang+':'+id]))}),String);
      return out.concat(sharedNames());
    }
    // An address that shows the markdown as last read. Not the address of the file itself: browsers
    // download .md files instead of showing them, and files in a local folder have no address.
    var copy=null;
    function markdownUrl(){
      if(copy)URL.revokeObjectURL(copy);
      return copy=S.md?URL.createObjectURL(new Blob([S.md],{type:'text/plain;charset=utf-8'})):null;
    }
    // Browsers scroll to the text after "#:~:text=" and highlight it. They take the first place that
    // has it, so if that is another one, the lines around it are added.
    function passage(n){
      var lines=S.md.split('\n'),text=(n.part||lines[n.at]).trim(),at=lines.slice(0,n.at).join('\n').length;
      var code=function(s){return encodeURIComponent(s.trim()).replace(/-/g,'%2D')};
      var near=function(d){for(var i=n.at+d;lines[i]!==undefined;i+=d)if(lines[i].trim())return lines[i].trim()};
      if(!text)return '';
      var first=S.md.toLowerCase().indexOf(text.toLowerCase())>=at,before=first||n.part?'':near(-1),after=first||n.part?'':near(1);
      return '#:~:text='+(before?code(before.split(' ').slice(-4).join(' '))+'-,':'')+code(text)+(after?',-'+code(after.split(' ').slice(0,4).join(' ')):'');
    }
    function showWarnings(){
      if(S.error)showMenu(true); // an error must be seen
      var found=S.shown?warnings():[],box=$('warnings'),url=found.length?markdownUrl():null;
      box.hidden=$('warninggrip').hidden=!S.error&&!found.length;
      box.querySelector('ul').innerHTML=(S.error?'<li>'+esc(S.error)+'</li>':'')+found.map(function(w){
        return '<li>'+w.map(function(x){
          if(!x.name)return esc(x);
          return url?'<a href="'+esc(url+(x.at===undefined?'':passage(x)))+'" target="_blank" rel="noopener noreferrer" title="Show in the markdown file">'+esc(x.name)+'</a>':esc(x.name);
        }).join('')+'</li>';
      }).join('');
      // The warnings take room from the list, so keep the current figure in view.
      var b=$('files').querySelector('[aria-current="true"]');if(b)b.scrollIntoView({block:'nearest'});
    }
    // The description of the element under the mouse, next to the mouse. Nothing is shown for an
    // element without a description. Screen readers get the same text from the text pane.
    var tipId=null;
    function hideTip(){tipId=null;$('tip').hidden=true}
    $('fig').onpointermove=function(ev){
      var e=ev.target.closest('svg [id]'),id=e&&S.els[e.id]?e.id:null,tip=$('tip');
      if(ev.pointerType!=='mouse'||!id||!text(id).length){hideTip();return}
      if(id!==tipId){tipId=id;tip.innerHTML=headingOf(id)+cited(text(id),true);tip.hidden=false}
      // Below and to the right of the mouse, or on the other side where there is no room.
      var x=ev.clientX+14,y=ev.clientY+18,w=tip.offsetWidth,h=tip.offsetHeight;
      if(x+w>innerWidth-8)x=Math.max(8,ev.clientX-14-w);
      if(y+h>innerHeight-8)y=Math.max(8,ev.clientY-14-h);
      tip.style.left=x+'px';tip.style.top=y+'px';
    };
    $('fig').onpointerleave=hideTip;
    $('fig').onpointerdown=hideTip; // a click shows the text in the text pane
    document.addEventListener('keydown',hideTip);
    document.addEventListener('scroll',hideTip,true);
    function setLang(l){
      hideTip();
      S.lang=l;
      [].forEach.call($('langmenu').querySelectorAll('button'),function(b){b.setAttribute('aria-checked',b.dataset.l===l)});
      $('langcode').textContent=l.toUpperCase();
      Object.keys(S.els).forEach(function(id){setLabel(id,labelOf(id))});
      var tt=(S.hasMd&&(S.titles[l]||S.titles[S.main]))||S.name;
      $('title').textContent=tt;document.title=tt;
      showWarnings();
      show(S.sel);
    }
    function buildLangMenu(){
      var codes=[];
      Object.keys(S.db).concat(Object.keys(S.titles).map(function(l){return l+':'})).forEach(function(k){var l=k.split(':')[0];if(l!==S.main&&codes.indexOf(l)<0)codes.push(l)});
      codes.sort();codes.unshift(S.main);
      var menu=$('langmenu');menu.innerHTML='';
      codes.forEach(function(c){
        var li=document.createElement('li');li.setAttribute('role','none');
        var b=document.createElement('button');b.setAttribute('role','menuitemradio');b.dataset.l=c;
        b.innerHTML='<span>'+esc(languageName(c))+'</span><span style="color:var(--muted)">'+c+'</span>';
        b.onclick=function(){setLang(c);closeMenu()};
        li.appendChild(b);menu.appendChild(li);
      });
      $('lang').hidden=!S.hasMd;
    }
    function openMenu(){var m=$('langmenu');m.hidden=false;$('langbtn').setAttribute('aria-expanded','true');var f=m.querySelector('[aria-checked="true"]')||m.querySelector('button');if(f)f.focus()}
    function closeMenu(){$('langmenu').hidden=true;$('langbtn').setAttribute('aria-expanded','false')}
    $('langbtn').onclick=function(ev){ev.stopPropagation();$('langmenu').hidden?openMenu():closeMenu()};
    document.addEventListener('click',function(ev){var m=$('langmenu');if(!m.hidden&&ev.composedPath().indexOf(m)<0)closeMenu()});
    root.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&!$('langmenu').hidden){ev.preventDefault();closeMenu();$('langbtn').focus()}});
    function showText(on){$('text').classList.toggle('closed',!on);$('texttoggle').setAttribute('aria-expanded',on)}
    $('texttoggle').onclick=function(){showText($('text').classList.contains('closed'))};
    // Drag the edge of a pane, or use the arrow keys on it. The CSS keeps the size within limits.
    // side: 1 if the pane grows to the right, -1 to the left or, with rows, up.
    // The warnings are never higher than their text, so there the size is the most they may take.
    function resizable(grip,pane,name,side,rows){
      function size(){return rows?pane.offsetHeight:pane.offsetWidth}
      function most(){return rows?parseFloat(getComputedStyle(pane).maxHeight):0}
      function set(w,before){if(rows&&w>pane.scrollHeight)w=Math.max(w,before);$('app').style.setProperty(name,w+'px');grip.setAttribute('aria-valuenow',size())}
      grip.onmousedown=function(ev){ev.preventDefault()}; // keeps the focus, and so the keys, on the figure
      grip.onpointerdown=function(ev){
        if(ev.button)return;
        var at=rows?'clientY':'clientX',x=ev[at],w=size(),before=most();
        grip.setPointerCapture(ev.pointerId);$('app').classList.add('drag');$('app').classList.toggle('rows',!!rows);
        grip.onpointermove=function(e){set(w+side*(e[at]-x),before)};
        grip.onlostpointercapture=function(){grip.onpointermove=null;$('app').classList.remove('drag')};
      };
      grip.onkeydown=function(ev){
        var d=(rows?{ArrowDown:1,ArrowUp:-1}:{ArrowRight:1,ArrowLeft:-1})[ev.key];
        if(d){ev.preventDefault();set(size()+d*side*20,most())}
      };
    }
    resizable($('menugrip'),$('aside'),'--menu-width',1);
    resizable($('textgrip'),$('text'),'--text-width',-1);
    resizable($('warninggrip'),$('warnings'),'--warning-height',-1,true);
    // "https://site.example/folder/page.html" as "site.example/fol…", with all of it as tooltip.
    function showSource(name){
      var m=name.match(/^(?:\w+:\/\/)?([^\/]*)(.*)$/),where=$('where');
      where.title=name;where.innerHTML='<b>'+esc(m[1])+'</b><span>'+esc(m[2])+'</span>';
    }
    function showMenu(on){
      if(on&&$('aside').classList.contains('closed'))refreshList();
      $('aside').classList.toggle('closed',!on);$('toggle').setAttribute('aria-expanded',on);
    }
    $('toggle').onclick=function(){showMenu($('aside').classList.contains('closed'))};

    function useMarkdown(md){
      S.md=md;S.hasMd=!!md;S.titles={};S.sources={};S.reserved=null;S.main='en';S.db=md?parse(md):{};
      buildLangMenu();
    }
    // Reads the markdown again, so that edits show without reloading the page. The language,
    // step and element stay as they are. If the file can't be read, the current texts stay.
    function refresh(){
      if(loading||!S.shown)return;
      var my=turn,mine=++reads;
      source.read(S.name+'.md').then(function(md){
        if(my!==turn||mine!==reads||md===S.md)return;
        useMarkdown(md);
        setLang($('langmenu').querySelector('[data-l="'+S.lang+'"]')?S.lang:S.main);
      }).catch(function(){});
    }
    function load(name){
      var my=++turn;
      hideTip();
      S.name=name;S.sel=null;S.found={};S.names={};S.step=0;S.els={};S.db={};S.titles={};S.error='';S.reserved=null;S.hasMd=false;S.shown=false;
      history.replaceState(null,'','#'+encodeURIComponent(name));
      [].forEach.call($('files').querySelectorAll('button'),function(b){b.setAttribute('aria-current',b.dataset.n===name)});
      var from=source;
      var done=function(){if(my===turn)loading=null};
      loading=from.read(name+'.svg').catch(function(){return null}).then(function(txt){
        if(my!==turn)return;
        if(txt===null)throw new Error(name+'.svg');
        var doc=new DOMParser().parseFromString(txt,'image/svg+xml'),rootEl=doc.documentElement;
        if(rootEl.nodeName!=='svg')throw new Error('invalid SVG: '+name);
        sanitize(rootEl);
        var svg=document.importNode(rootEl,true);
        svg.removeAttribute('width');svg.removeAttribute('height');
        $('fig').innerHTML='';$('fig').appendChild(svg);
        var own=function(){return [].slice.call(svg.querySelectorAll('[id]')).filter(function(e){return !e.closest('defs')})};
        S.found=own().length?{}:findElements(svg);
        // Archi draws in black, so its figures keep a white background in dark mode.
        $('fig').classList.toggle('paper',Object.keys(S.found).length>0);
        own().forEach(function(e){S.els[e.id]=e;e.setAttribute('tabindex','-1')});
        Object.keys(S.els).forEach(function(id){var t=labelEl(S.els[id]);S.names[id]=S.found[id]?S.found[id].name:t?t.textContent.trim():''});
        svg.addEventListener('click',function(ev){var g=ev.target.closest('[id]');show(g&&g!==svg&&S.els[g.id]?g.id:null);refresh()});
        return from.read(name+'.md').catch(function(){return null});
      }).then(function(md){
        if(my!==turn)return;
        S.shown=true;useMarkdown(md);setLang(S.main);
      }).catch(function(e){
        if(my!==turn)return;
        $('fig').innerHTML='';$('desc').hidden=true;$('title').textContent=name;
        S.error='Could not load '+e.message;showWarnings();
      }).then(done);
      return loading;
    }
    function ghApi(){
      var h=location.hostname,m=h.match(/^(.+)\.github\.io$/);if(!m)return null;
      var parts=location.pathname.split('/').filter(Boolean),repo=parts[0]&&!/\.\w+$/.test(parts[0])?parts[0]:m[1]+'.github.io';
      var dir=parts.slice(repo===parts[0]?1:0,-1).join('/');
      return 'https://api.github.com/repos/'+m[1]+'/'+repo+'/contents/'+dir;
    }
    // The source given by the src attribute.
    function startSource(src){
      var s=pageSource(listing),api=src==='index.html'?ghApi():null,fromPage=s.list;
      if(api)s.list=function(){return fetch(api,FRESH).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return j.map(function(x){return x.name})}).catch(fromPage)};
      return s;
    }
    function figureNames(files){
      var names=[];
      files.forEach(function(f){var m=f.match(/^(.+)\.svg$/i);if(m&&names.indexOf(m[1])<0)names.push(m[1])});
      return names.sort(function(a,b){return a.localeCompare(b,'en',{numeric:true})}); // 2 before 10
    }
    function fillList(names){
      var ul=$('files');ul.innerHTML='';
      names.forEach(function(n){var li=document.createElement('li'),b=document.createElement('button');b.textContent=n;b.dataset.n=n;b.setAttribute('aria-current',n===S.name);b.onclick=function(){load(n)};li.appendChild(b);ul.appendChild(li)});
    }
    // Reads the list of figures again. The figure being shown stays. If the list can't be read,
    // or is empty, the current list stays.
    function refreshList(){
      var from=source,mine=++lists;
      if(from)from.list().then(function(files){
        var names=figureNames(files);
        if(from===source&&mine===lists&&names.length)fillList(names);
      }).catch(function(){});
    }
    // Shows the figures of a source. If it has none or can't be read, the current one stays.
    function open(next,failed){
      var my=++turn;
      return next.list().then(function(files){
        if(my!==turn)return;
        var names=figureNames(files);
        if(!names.length){S.error='No SVG files in '+next.name;showWarnings();return}
        source=next;showUrl(false);showSource(next.name);
        fillList(names);
        var start='';try{start=decodeURIComponent(location.hash.slice(1))}catch(e){}
        return load(names.indexOf(start)>=0?start:names[0]);
      }).catch(function(){if(my===turn){S.error='Could not load '+next.name+(failed||'');showWarnings()}});
    }
    $('pick').onclick=function(){
      if(!window.showDirectoryPicker){$('dir').click();return}
      window.showDirectoryPicker().then(function(d){return open(folderSource(d))},function(e){if(e.name!=='AbortError')$('dir').click()});
    };
    $('dir').onchange=function(){if(this.files.length)open(filesSource(this.files));this.value=''};
    function showUrl(on){$('urlform').hidden=!on;$('site').setAttribute('aria-expanded',on);if(on)$('url').focus()}
    $('site').hidden=this.hasAttribute('local-only');
    $('site').onclick=function(){showUrl($('urlform').hidden)};
    $('urlform').onkeydown=function(ev){if(ev.key==='Escape'){ev.preventDefault();showUrl(false);$('site').focus()}};
    $('urlform').onsubmit=function(ev){
      ev.preventDefault();
      open(pageSource(new URL($('url').value)),'. The server may not allow it (CORS), or this page\'s security policy blocks the address.');
    };
    // A page opened as a file may not read the files next to it, so the user must pick the folder.
    if(listing.protocol==='file:')$('title').textContent='Load a folder to see its figures';
    else{
      if(matchMedia('(max-width:600px)').matches)showMenu(false); // leave room for the figure
      open(startSource(this.getAttribute('src')||'index.html'));
    }
  }
}
customElements.define('svg-browser',SvgBrowser);
})();
