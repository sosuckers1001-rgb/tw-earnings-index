'use strict';
const $=x=>document.getElementById(x), normalize=x=>x.normalize('NFKC').trim().toUpperCase();
let source, seq=0, found=[],offset=0;
function load(){return source??=(fetch('./archive.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('資料索引無法讀取');return r.json();}).catch(e=>{source=null;throw e;}));}
function node(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}
function link(href,text){const a=node('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;}
function formalQuotes(m,c,day){const qp=new URLSearchParams(m==='TWSE'?{stockNo:c,date:day.replaceAll('-',''),response:'html'}:{code:c,date:day.replaceAll('-','/'),response:'html'});return (m==='TWSE'?'https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY?':'https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingStock?')+qp;}
function formalIndex(m,day){const qp=new URLSearchParams({date:m==='TWSE'?day.replaceAll('-',''):day.replaceAll('-','/'),response:'html'});return (m==='TWSE'?'https://www.twse.com.tw/indicesReport/MI_5MINS_HIST?':'https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingIndex?')+qp;}
function render(){
 if(!offset)$('results').replaceChildren();
 for(const [m,code,company,day,time,end,sourceUrl] of found.slice(offset,offset+25)){
  const card=node('article'), refs=node('div');refs.className='linkrow';
  refs.append(link(sourceUrl,'官方當月公告來源'),link(formalQuotes(m,code,day),'官方個股價量'),link(formalIndex(m,day),'官方市場指數'));
  card.append(node('h2',code+' '+company+'｜'+day+(end?' 至 '+end:time?' '+time:'')),node('p',(m==='TWSE'?'上市':'上櫃')+'｜法說會公告'),node('small',end?'多日活動，無單一反應時點。公開版不內嵌價格。':'公開版不內嵌價格或報酬，請由下方查看官方報表。'),refs);
  $('results').append(card);
 }
 offset=Math.min(found.length,offset+25);$('more').hidden=offset>=found.length;
 $('status').textContent=found.length?'符合 '+found.length+' 筆，已顯示 '+offset+' 筆。':'這份索引沒有符合結果，不能據此判定沒開法說。';
}
$('search').addEventListener('submit',async e=>{e.preventDefault();const run=++seq;const q=normalize($('query').value),m=$('market').value,from=$('from').value,to=$('to').value;$('results').replaceChildren();$('more').hidden=true;
 if(!q||from&&to&&from>to){$('status').textContent=!q?'請先輸入股票代號或公司名稱。':'起日不能晚於迄日。';return;}
 $('status').textContent='查詢中…';
 try{const d=await load();if(run!==seq)return;
 $('coverage').textContent='資料索引 '+d.events.length.toLocaleString('zh-TW')+' 筆｜'+d.dates.join(' 至 ')+'｜涵蓋 '+d.groups+' 個市場月份，並非保證完整。';
 const code=/^[0-9]{4,7}[A-Z]?$/.test(q);found=d.events.filter(x=>(code?x[1]===q:normalize(x[2]).includes(q)||x[1].startsWith(q))&&(!m||x[0]===m)&&(!from||(x[5]||x[3])>=from)&&(!to||x[3]<=to));offset=0;render();
 }catch{if(run===seq)$('status').textContent='暫時無法讀取歷史索引，請稍後重試。';}
});
$('more').addEventListener('click',render);
