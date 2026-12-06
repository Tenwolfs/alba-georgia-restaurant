(function(root){
  'use strict';
  function create(){
    var state={stage:'choose',mode:null,digits:0};
    return {state:state,choose:function(mode){if(state.stage!=='choose'||['contactless','chip'].indexOf(mode)<0)return false;state.mode=mode;state.stage='card';return true;},tap:function(){if(state.stage!=='card')return false;state.stage=state.mode==='chip'?'pin':'processing';return true;},digit:function(){if(state.stage!=='pin'||state.digits>=4)return false;state.digits++;return true;},erase:function(){if(state.stage!=='pin'||!state.digits)return false;state.digits--;return true;},verify:function(){if(state.stage!=='pin'||state.digits!==4)return false;state.stage='processing';return true;},resolve:function(){if(state.stage!=='processing')return false;state.stage='success';return true;},fail:function(){state.stage='failed';},cancel:function(){state.stage='cancelled';state.digits=0;}};
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={create:create};else root.TerminalFlow={create:create};
}(this));
