chrome.runtime.onMessage.addListener((msg)=>{
 if(msg.action!=='scrapeNow') return;

 function getVisibleTexts(el){
   const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null);
   const out=[];
   while(walker.nextNode()){
     let t=walker.currentNode.nodeValue.replace(/\s+/g,' ').trim();
     if(t) out.push(t);
   }
   return [...new Set(out)];
 }

 function summarizeCell(cell){
   const ki=cell.querySelector('kat-input');
   if(ki && ki.getAttribute('value')) return ki.getAttribute('value');

   const inEl=cell.querySelector('input');
   if(inEl && inEl.value) return inEl.value;

   const kd=cell.querySelector('kat-dropdown');
   if(kd && kd.getAttribute('value')) return kd.getAttribute('value');

   const img=cell.querySelector('img');
   if(img && img.src) return img.src;

   const ta=cell.querySelector('kat-textarea');
   if(ta && ta.getAttribute('value')) return ta.getAttribute('value');

   const txt=getVisibleTexts(cell).join(' | ');
   return txt;
 }

 let rows=[...document.querySelectorAll('kat-table-row[role="row"]')];
 if(rows.length===0){
   // fallback - group cells in chunks of 10
   let cells=[...document.querySelectorAll('kat-table-cell[role="cell"]')];
   let grouped=[];
   for(let i=0;i<cells.length;i+=10){
     grouped.push(cells.slice(i,i+10));
   }
   rows = grouped;
 }

 const all=[];
 rows.forEach(r=>{
   let cells = r.querySelectorAll ? [...r.querySelectorAll('kat-table-cell[role="cell"]')] : r;
   let vals=cells.map(c=>summarizeCell(c));
   all.push(vals);
 });

 // build csv
 let maxCols=0;
 all.forEach(r=>{ if(r.length>maxCols) maxCols=r.length; });

 let header=[];
 for(let i=1;i<=maxCols;i++) header.push('cell'+i);

 let lines=[header.join(',')];
 all.forEach(r=>{
   let row=[];
   for(let i=0;i<maxCols;i++){
     let v=r[i]||'';
     v=(''+v).replace(/"/g,'""');
     row.push('"'+v+'"');
   }
   lines.push(row.join(','));
 });

 let csv=lines.join('\n');
 let blob=new Blob([csv],{type:'text/csv'});
 let a=document.createElement('a');
 a.href=URL.createObjectURL(blob);
 a.download='kat_scraped.csv';
 a.click();
});
