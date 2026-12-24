const KEY='white-silence-save-v1';
const puzzles={generator:['BLUE','WHITE','RED'],frequency:['7','2','4'],terminal:['ISOLATE','VENT','UNLOCK'],switch:['AUX','MAIN','TRACK'],dish:['NORTH','LOCK','SYNC']};
export class Campaign {
 constructor(chapters,onChange){this.chapters=chapters;this.onChange=onChange;this.state={chapter:0,step:0,intel:[],complete:false};this.sequence=[];try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<chapters.length&&Number.isInteger(s.step)&&s.step>=0&&s.step<chapters[s.chapter].objectives.length&&Array.isArray(s.intel))this.state=s;}catch{}}
 get chapter(){return this.chapters[this.state.chapter];}
 get objective(){return this.state.complete?null:this.chapter.objectives[this.state.step];}
 get clue(){return this.puzzle?'Maintenance note: '+this.puzzle.join(' → '):null;}
 get puzzle(){return puzzles[this.objective?.[0]]||null;}
 save(){try{localStorage.setItem(KEY,JSON.stringify(this.state));}catch{}this.onChange?.(this);}
 interact(id){if(this.state.complete||this.objective?.[0]!==id)return false;if(this.puzzle)return 'puzzle';this.advance();return true;}
 answer(value){if(!this.puzzle)return false;if(value!==this.puzzle[this.sequence.length]){this.sequence=[];return false;}this.sequence.push(value);if(this.sequence.length===this.puzzle.length){this.advance();return 'solved';}return true;}
 discover(id){if(this.state.intel.includes(id))return false;this.state.intel.push(id);this.save();return true;}
 advance(){this.sequence=[];if(this.state.step+1<this.chapter.objectives.length)this.state.step++;else if(this.state.chapter+1<this.chapters.length){this.state.chapter++;this.state.step=0;}else this.state.complete=true;this.save();}
 reset(){this.state={chapter:0,step:0,intel:[],complete:false};this.sequence=[];this.save();}
}
export async function loadCampaign(onChange){const response=await fetch('./campaign.json');if(!response.ok)throw Error('Campaign unavailable');return new Campaign(await response.json(),onChange);}
