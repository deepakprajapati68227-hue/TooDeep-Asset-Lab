export function createStoryUI(campaign){
 const panel=document.createElement('section');panel.style.cssText='position:absolute;inset:0;background:#071019e8;display:none;place-content:center;text-align:center;padding:24px;z-index:20';document.body.append(panel);
 const subtitle=document.createElement('div');subtitle.style.cssText='position:absolute;bottom:20%;left:15%;right:15%;text-align:center;color:white;text-shadow:0 2px 5px black;pointer-events:none';document.body.append(subtitle);
 let timer,blocked=false;
 function say(text){clearTimeout(timer);subtitle.textContent=text;timer=setTimeout(()=>subtitle.textContent='',6500);}
 function close(){panel.style.display='none';blocked=false;}
 function show(title,body){blocked=true;document.exitPointerLock?.();panel.replaceChildren();panel.style.display='grid';const h=document.createElement('h2');h.textContent=title;const p=document.createElement('p');p.textContent=body;panel.append(h,p);return p;}
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.margin='6px';b.onclick=fn;panel.append(b);}
 function cinematic(){show(campaign.chapter.title,campaign.objective?.[2]||campaign.chapter.epilogue||'Mission complete');button('Continue / Skip',()=>{close();say(campaign.objective?.[2]||'');});}
 function puzzle(){const sequence=campaign.puzzle;if(!sequence)return;const p=show('Access panel','Enter the sequence using the recovered maintenance instructions.');for(const key of [...sequence].sort())button(key,()=>{const result=campaign.answer(key);if(result==='solved'){close();say('Access granted.');}else p.textContent=result?'Input accepted':'Incorrect sequence — reset';});button('Cancel',()=>{campaign.sequence=[];close();});}
 return {say,cinematic,puzzle,get blocked(){return blocked;}};
}
