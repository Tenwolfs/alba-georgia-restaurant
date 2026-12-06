(function(root){
  'use strict';
  var A='assets/payment/';
  function hydrate(html){return root.__RESTO_ASSETS__?html.replace(/src="(assets\/payment\/[^\"]+)"/g,function(all,path){return root.__RESTO_ASSETS__[path]?'src="'+root.__RESTO_ASSETS__[path]+'"':all;}):html;}
  var parts=[
    ['lower-body.png',.054,46.971,453.149,890.529],['lower-edge.png',0,780,453,151],
    ['slot-left.png',67.5,921,2.5,10],['slot-right.png',385.5,921,2.5,10,true],['slot-left.png',55,921,2.5,10],['slot-right.png',398,921,2.5,10,true],
    ['magstripe.svg',437.74,92.035,21.911,763.283],['magstripe-highlight.png',449,95.26,10.652,760.059],
    ['chip-slot.svg',78,902,297,7],['corner-left.png',8,809,70,112],['corner-right.png',375,809,69,112],
    ['outer-body.png',8,0,436,914],['inner-body.png',24,0,404,894],
    ['sensor-base.png',34.656,104.846,378.918,69.136],['sensor-front.svg',38,108,372,63],['sensor-bevel.svg',36.8,106.8,374.4,65.4],
    ['fingerprint.svg',353.75,113.75,50.5,51.5],['camera.svg',58,137.5,21,21],
    ['printer-outer.png',49,3,355,85.5],['printer-inner.png',51.549,8,350.159,77],['printer-cover.png',100.025,11,253.206,64],['printer-lip.png',101.923,13.387,249.408,60.216],['glass.svg',28,180,396,710]
  ];
  function shell(){return parts.map(function(p){return '<span class="tpe-part" style="left:'+p[1]+'px;top:'+p[2]+'px;width:'+p[3]+'px;height:'+p[4]+'px;'+(p[5]?'transform:rotate(180deg);':'')+'"><img src="'+A+p[0]+'" alt="" '+(/\.png$/.test(p[0])?'width="'+p[3]+'" height="'+p[4]+'"':'')+'></span>';}).join('')+'<span class="tpe-chip-shadow"></span><span class="tpe-slot-grain"></span>';}
  function money(n){return (n/100).toFixed(2).replace('.',',')+' €';}
  function mount(host,options){
    var flow=root.TerminalFlow.create(),timer=null,dead=false,fitTimer=null;
    host.innerHTML=hydrate('<div class="tpe-fit"><div class="tpe-device" aria-label="Lecteur de carte pour jouer">'+shell()+'<section class="tpe-screen" aria-label="Écran du terminal"></section></div></div>');
    var screen=host.querySelector('.tpe-screen'),fitBox=host.querySelector('.tpe-fit'),device=host.querySelector('.tpe-device');
    function fit(){if(dead)return;var scale=Math.min(host.clientWidth/460,(host.clientHeight||620)/938,.82);scale=Math.max(.56,scale);device.style.transform='scale('+scale+')';fitBox.style.width=460*scale+'px';fitBox.style.height=938*scale+'px';}
    function button(text,action,cls,attrs){return '<button type="button" class="tpe-button '+(cls||'')+'" data-terminal-action="'+action+'" '+(attrs||'')+'>'+text+'</button>';}
    function amount(label){return '<div class="tpe-amount"><strong>'+money(options.amount)+'</strong><span>'+label+'</span></div>';}
    function card(){return '<button type="button" class="tpe-card-touch" data-terminal-action="tap" aria-label="'+(flow.state.mode==='chip'?'Insérer':'Approcher')+' la carte de jeu"><span class="tpe-play-card"><img class="tpe-card-chip" src="'+A+'card-chip.svg" alt=""><span class="tpe-card-label">POUR JOUER</span><strong>ALBA & GEORGIA</strong><span class="tpe-card-number">0000 0000 0000 0000</span><img class="tpe-card-circles" src="'+A+'card-circles.svg" alt=""></span></button>';}
    function keypad(){return '<div class="tpe-pin-controls"><div class="tpe-keypad">'+['1','2','3','4','5','6','7','8','9','C','0','delete'].map(function(k,i){var image=k==='delete'?'key-delete.svg':k==='0'?'key-zero.svg':i<3?'key-top.svg':'key-middle.svg';return '<button type="button" class="tpe-key" data-terminal-action="'+(k==='delete'?'erase':k==='C'?'clear':'digit')+'" aria-label="'+(k==='delete'?'Effacer un chiffre':k==='C'?'Tout effacer':k)+'"><img src="'+A+image+'" alt="">'+(k==='delete'?'':'<span>'+k+'</span>')+'</button>';}).join('')+'</div>'+button('Valider le code','verify','red','id="tpe-verify" disabled')+'</div>';}
    function render(){if(dead)return;var stage=flow.state.stage,blue=stage==='choose'||stage==='card';screen.className='tpe-screen '+(blue?'blue':stage==='success'?'success':stage==='processing'?'pending':'light');
      var html='<img class="tpe-status-art" src="'+A+(blue?'status-light.svg':'status-dark.svg')+'" alt="" aria-hidden="true">';
      if(stage==='choose')html+=amount('Le montant de ta commande')+'<p class="tpe-prompt">Comment veux-tu payer ?</p><div class="tpe-methods">'+button('Sans contact','contactless')+button('Carte avec code','chip')+'</div>';
      else if(stage==='card')html+=amount(flow.state.mode==='chip'?'Insère la carte de jeu':'Approche la carte de jeu')+'<div class="tpe-card-scene">'+card()+'<p>Touche la carte pour '+(flow.state.mode==='chip'?'l’insérer':'payer sans contact')+'.</p></div>';
      else if(stage==='pin')html+='<div class="tpe-code-display"><span>Invente 4 chiffres</span><output id="tpe-digits" aria-live="polite" aria-label="0 chiffre sur 4">○ ○ ○ ○</output></div><p class="tpe-pin-hint">Tous les codes fonctionnent !</p>'+keypad();
      else if(stage==='processing')html+='<div class="tpe-response" role="status"><p>Le terminal vérifie…</p><strong>Un petit instant</strong><img class="tpe-loader" src="'+A+'loader.png" width="60" height="60" alt=""></div>';
      else if(stage==='success')html+='<div class="tpe-response" role="status"><p>Paiement pour de faux</p><strong>C’est payé !</strong><img src="'+A+'success.svg" alt=""><b>'+money(options.amount)+'</b></div><div class="tpe-bottom">'+button('Voir mon ticket','finish','red')+'</div>';
      else html+='<div class="tpe-response" role="alert"><strong>On réessaie ?</strong><p>La commande a changé.<br>Reviens au panier.</p></div>';
      screen.innerHTML=hydrate(html);var first=screen.querySelector('button');if(first)first.focus();fit();
    }
    function process(){render();if(options.sound)options.sound('card');timer=setTimeout(function(){if(dead||!flow.resolve())return;var accepted=false;try{accepted=options.onAccept();}catch(e){accepted=false;}if(!accepted)flow.fail();render();},700);}
    function updateDigits(){var out=host.querySelector('#tpe-digits');if(!out)return;var parts=[];for(var i=0;i<4;i++)parts.push(i<flow.state.digits?'●':'○');out.textContent=parts.join(' ');out.setAttribute('aria-label',flow.state.digits+' chiffres sur 4');host.querySelector('#tpe-verify').disabled=flow.state.digits!==4;}
    function action(name){if(dead)return;if(name==='contactless'||name==='chip'){if(flow.choose(name)){if(options.sound)options.sound('tap');render();}}
      else if(name==='tap'){if(flow.tap()){if(flow.state.stage==='processing')process();else{if(options.sound)options.sound('card');render();}}}
      else if(name==='digit'){if(flow.digit()){if(options.sound)options.sound('tap');updateDigits();}}
      else if(name==='erase'){if(flow.erase()){if(options.sound)options.sound('tap');updateDigits();}}
      else if(name==='clear'){var n=0;while(flow.erase())n++;if(n){if(options.sound)options.sound('tap');updateDigits();}}
      else if(name==='verify'){if(flow.verify())process();}
      else if(name==='finish'&&flow.state.stage==='success')options.onFinish();
    }
    function click(e){var b=e.target.closest('[data-terminal-action]');if(!b||!host.contains(b)||b.disabled)return;e.preventDefault();action(b.getAttribute('data-terminal-action'));}
    function key(e){if(flow.state.stage!=='pin')return;if(/^\d$/.test(e.key)){e.preventDefault();action('digit');}else if(e.key==='Backspace'){e.preventDefault();action('erase');}else if(e.key==='Enter'){e.preventDefault();action('verify');}}
    host.addEventListener('click',click);host.addEventListener('keydown',key);window.addEventListener('resize',fit);render();fitTimer=setTimeout(fit,0);
    return {destroy:function(){if(dead)return;dead=true;clearTimeout(timer);clearTimeout(fitTimer);flow.cancel();host.removeEventListener('click',click);host.removeEventListener('keydown',key);window.removeEventListener('resize',fit);},fit:fit};
  }
  root.RestoTerminal={mount:mount};
}(window));
