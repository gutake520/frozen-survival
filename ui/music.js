// UI preference shared by all local slots. No fetch until the listener opts in.
const key='frozen-survival:music';
const tracks={north:new URL('../audio/north.mp3',import.meta.url),signal:new URL('../audio/signal.mp3',import.meta.url)};
export function musicPlayer(panel,notify){
  let enabled=false, selected='north', current=null;
  const players=new Map();
  try{enabled=localStorage.getItem(key)==='on';}catch{}
  function stop(){
    current?.pause();
    current=null;
  }
  function sync(){
    if(!enabled||panel.hidden||document.hidden||!panel.isConnected){stop();return;}
    if(current && current===players.get(selected) && !current.paused)return;
    stop();
    try{
      if(!players.has(selected)){
        const sound=new Audio(tracks[selected].href);
        sound.loop=true;
        sound.volume=selected==='north'?0.47:0.37;
        players.set(selected,sound);
      }
      const sound=current=players.get(selected);
      sound.play().catch(error=>{
        if(current!==sound||error.name==='AbortError')return;
        current=null;
        if(error.name==='NotAllowedError')notify('轻点游戏界面即可继续播放音乐。');
        else notify('音乐加载失败，可在设置里重新开启。');
      });
    }catch{notify('当前环境无法播放音乐。');}
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',sync);
  panel.addEventListener('click',e=>{
    if(!current && !e.target.closest('[data-cmd="music"],[data-cmd="close"]'))sync();
  },true);
  return {
    get enabled(){return enabled;},
    select(track){selected=track;sync();},
    stop,
    toggle(){
      enabled=!enabled;
      try{localStorage.setItem(key,enabled?'on':'off');}catch{}
      sync();
    }
  };
}
