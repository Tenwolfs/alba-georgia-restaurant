(function(root){
  'use strict';
  var ctx=null,enabled=true,unlocked=false,keepAlive=null;
  var doc=root.document;

  // Un WAV silencieux d'une seconde. Sur iOS, lire un élément <audio> fait passer la session audio
  // en mode « lecture » : les sons Web Audio ne sont alors plus coupés par le bouton silencieux.
  function silentWavUrl(){
    var rate=8000,n=rate,buf=new ArrayBuffer(44+n),v=new DataView(buf),i;
    function str(o,s){for(var k=0;k<s.length;k++)v.setUint8(o+k,s.charCodeAt(k));}
    str(0,'RIFF');v.setUint32(4,36+n,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,rate,true);v.setUint32(28,rate,true);v.setUint16(32,1,true);v.setUint16(34,8,true);str(36,'data');v.setUint32(40,n,true);
    for(i=0;i<n;i++)v.setUint8(44+i,128);
    try{return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));}catch(e){return null;}
  }
  function startKeepAlive(){
    try{
      if(!keepAlive){var url=silentWavUrl();if(!url)return;keepAlive=doc.createElement('audio');keepAlive.setAttribute('x-webkit-airplay','deny');keepAlive.preload='auto';keepAlive.loop=true;keepAlive.src=url;}
      var p=keepAlive.play();if(p&&p.catch)p.catch(function(){});
    }catch(e){}
  }
  function stopKeepAlive(){try{if(keepAlive)keepAlive.pause();}catch(e){}}

  function getContext(){
    try{var AC=root.AudioContext||root.webkitAudioContext;if(!AC)return null;if(!ctx)ctx=new AC();return ctx;}catch(e){return null;}
  }
  function wake(){
    var c=getContext();if(!c)return null;
    if(c.state!=='running'&&c.resume){try{var p=c.resume();if(p&&p.catch)p.catch(function(){});}catch(e){}}
    return c;
  }
  // Doit tourner pendant un geste de l'utilisateur (touchend/click) : iOS 12 n'autorise le son qu'ainsi.
  function unlock(){
    if(!enabled)return;
    var c=wake();if(!c)return;
    startKeepAlive();
    try{var b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);if(s.start)s.start(0);else s.noteOn(0);}catch(e){}
    unlocked=c.state==='running'||unlocked;
  }
  ['touchend','click','keydown'].forEach(function(type){doc.addEventListener(type,unlock,true);});
  doc.addEventListener('visibilitychange',function(){if(doc.hidden){stopKeepAlive();}else if(enabled&&unlocked){wake();startKeepAlive();}});
  root.addEventListener('pageshow',function(){if(enabled&&unlocked){wake();startKeepAlive();}});

  function tone(c,f,start,duration,volume,type){var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+start;o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+duration+.01);}
  function play(name){if(!enabled)return;var c=wake();if(!c)return;var volume=.22;
    if(name==='add'){tone(c,660,0,.09,volume,'triangle');tone(c,880,.055,.12,volume*.75,'triangle');}
    else if(name==='send'){tone(c,784,0,.25,volume);tone(c,1175,.07,.35,volume*.7);tone(c,1568,.07,.3,volume*.3);}
    else if(name==='ready'){tone(c,1047,0,.2,volume);tone(c,1319,.1,.25,volume*.65);}
    else if(name==='pay'){[523,659,784,1047].forEach(function(f,i){tone(c,f,i*.065,.2,volume*.65,'triangle');});}
    else if(name==='card'){tone(c,1397,0,.09,volume*.7);tone(c,1397,.12,.12,volume*.7);}
    else if(name==='print'){var b=c.createBuffer(1,Math.floor(c.sampleRate*.22),c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.1*(1-i/d.length);var n=c.createBufferSource(),g=c.createGain();n.buffer=b;g.gain.value=.5;n.connect(g);g.connect(c.destination);n.start(0);}
    else if(name==='serve'){tone(c,523,0,.12,volume*.5,'triangle');tone(c,784,.07,.16,volume*.6,'triangle');}
    else tone(c,480,0,.06,volume*.35,'triangle');
  }
  root.RestoSound={play:play,setEnabled:function(on){enabled=!!on;if(enabled){unlock();}else{stopKeepAlive();if(ctx&&ctx.state==='running'&&ctx.suspend)ctx.suspend().catch(function(){});}},isEnabled:function(){return enabled;}};
}(window));
