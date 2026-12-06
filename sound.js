(function(root){
  'use strict';
  var ctx=null,enabled=true;
  function context(){if(!enabled)return null;try{var AC=root.AudioContext||root.webkitAudioContext;if(!AC)return null;if(!ctx)ctx=new AC();if(ctx.state==='suspended')ctx.resume().catch(function(){});return ctx;}catch(e){return null;}}
  function tone(c,f,start,duration,volume,type){var o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,c.currentTime+start);g.gain.linearRampToValueAtTime(volume,c.currentTime+start+.008);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+start+duration);o.connect(g);g.connect(c.destination);o.start(c.currentTime+start);o.stop(c.currentTime+start+duration+.01);}
  function play(name){var c=context();if(!c)return;var volume=.055;
    if(name==='add'){tone(c,660,0,.09,volume,'triangle');tone(c,880,.055,.12,volume*.75,'triangle');}
    else if(name==='send'){tone(c,784,0,.25,volume);tone(c,1175,.07,.35,volume*.7);tone(c,1568,.07,.3,volume*.3);}
    else if(name==='ready'){tone(c,1047,0,.2,volume);tone(c,1319,.1,.25,volume*.65);}
    else if(name==='pay'){[523,659,784,1047].forEach(function(f,i){tone(c,f,i*.065,.2,volume*.65,'triangle');});}
    else if(name==='card'){tone(c,1397,0,.09,volume*.7);tone(c,1397,.12,.12,volume*.7);}
    else if(name==='print'){var b=c.createBuffer(1,Math.floor(c.sampleRate*.22),c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.025*(1-i/d.length);var n=c.createBufferSource(),g=c.createGain();n.buffer=b;g.gain.value=.5;n.connect(g);g.connect(c.destination);n.start();}
    else if(name==='serve'){tone(c,523,0,.12,volume*.5,'triangle');tone(c,784,.07,.16,volume*.6,'triangle');}
    else tone(c,480,0,.06,volume*.25,'triangle');
  }
  root.RestoSound={play:play,setEnabled:function(on){enabled=!!on;if(!enabled&&ctx&&ctx.state==='running')ctx.suspend().catch(function(){});},isEnabled:function(){return enabled;}};
}(window));
