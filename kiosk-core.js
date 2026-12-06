(function(root){
  'use strict';
  var categories=['Entrées','Plats','Desserts','Boissons'];
  function copy(x){return JSON.parse(JSON.stringify(x));}
  function ingredients(id){
    var sets={burger:[['steak','🥩','Steak',0,true],['fromage','🧀','Fromage',0,true],['salade','🥬','Salade',0,true],['tomate','🍅','Tomate',0,true],['sauce','🥫','Sauce',0,true],['bacon','🥓','Bacon',100,false],['oignon','🧅','Oignon',50,false]],pizza:[['tomate','🍅','Tomate',0,true],['mozzarella','🧀','Mozzarella',0,true],['basilic','🌿','Basilic',0,true],['champignon','🍄','Champignons',100,false],['olives','🫒','Olives',50,false]],pates:[['tomate','🍅','Sauce tomate',0,true],['parmesan','🧀','Parmesan',100,false],['basilic','🌿','Basilic',0,true]],salade:[['salade','🥬','Salade',0,true],['tomate','🍅','Tomate',0,true],['carotte','🥕','Carotte',0,true],['fromage','🧀','Fromage',100,false]],frites:[['sel','🧂','Sel',0,true],['ketchup','🍅','Ketchup',0,false]],glace:[['chocolat','🍫','Chocolat',50,false],['fraise','🍓','Fraises',100,false],['cookie','🍪','Morceaux de cookie',100,false]],gateau:[['chocolat','🍫','Sauce chocolat',50,false],['fraise','🍓','Fraises',100,false]]};
    return (sets[id]||[]).map(function(a){return {id:a[0],emoji:a[1],name:a[2],price:a[3],included:a[4]};});
  }
  function menu(){return [['salade','🥗','Petite salade',400,0],['soupe','🍲','Soupe du chef',500,0],['tomate','🍅','Tomates mozzarella',500,0],['burger','🍔','Burger maison',1000,1],['pizza','🍕','Pizza Margherita',900,1],['pates','🍝','Spaghetti tomate',800,1],['frites','🍟','Frites dorées',400,1],['poulet','🍗','Poulet rôti',1000,1],['poisson','🐟','Poisson du jour',1100,1],['glace','🍦','Glace vanille',300,2],['gateau','🍰','Gâteau du chef',400,2],['cookie','🍪','Cookie chocolat',200,2],['fruits','🍓','Fraises du jardin',300,2],['eau','💧','Eau fraîche',100,3],['jus','🍊','Jus d’orange',300,3],['lait','🥛','Verre de lait',200,3],['chocolat','☕','Chocolat chaud',300,3]].map(function(a){return {id:a[0],emoji:a[1],name:a[2],price:a[3],category:categories[a[4]],ingredients:ingredients(a[0])};});}
  function initial(){return {version:2,name:'Alba & Georgia Restaurant',menu:menu(),current:{id:1,lines:[],note:''},orders:[],savedDrafts:[],nextOrder:1,paper:'a4',sound:true};}
  function total(lines){return lines.reduce(function(sum,l){return sum+l.price*l.qty;},0);}
  function count(lines){return lines.reduce(function(sum,l){return sum+l.qty;},0);}
  function makeLine(item,selected,qty){
    if(!item||!Number.isInteger(qty)||qty<1||qty>99)return null;
    var opts=copy(item.ingredients||[]),keys=selected===undefined?opts.filter(function(i){return i.included;}).map(function(i){return i.id;}):selected;
    if(!Array.isArray(keys)||keys.some(function(k){return !opts.some(function(i){return i.id===k;});}))return null;
    var added=opts.filter(function(i){return !i.included&&keys.indexOf(i.id)>=0;}),removed=opts.filter(function(i){return i.included&&keys.indexOf(i.id)<0;});
    return {id:'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),itemId:item.id,name:item.name,emoji:item.emoji,basePrice:item.price,price:item.price+added.reduce(function(s,i){return s+i.price;},0),qty:qty,ingredients:opts,selected:keys.slice(),added:added.map(function(i){return i.name;}),removed:removed.map(function(i){return i.name;})};
  }
  function add(state,line){if(!line||state.current.lines.length>=200)return false;state.current.lines.push(line);return true;}
  function pay(state,method,tendered,expectedId){
    var o=state.current,due=total(o.lines);
    if(o.id!==expectedId||!o.lines.length||['Carte','Espèces'].indexOf(method)<0||method==='Espèces'&&(!Number.isSafeInteger(tendered)||tendered<due))return null;
    var r={id:o.id,name:state.name,date:new Date().toISOString(),lines:copy(o.lines),note:o.note,total:due,method:method,tendered:method==='Carte'?due:tendered,stage:'preparing'};
    state.orders.unshift(r);state.orders=state.orders.slice(0,100);state.nextOrder=o.id+1;state.current={id:state.nextOrder,lines:[],note:''};return r;
  }
  function migrate(old){var s=initial();if(!old||old.version!==1)return s;
    s.name=/Gerogia|Le Petit Resto/.test(old.name)?s.name:old.name;
    s.paper=old.paper||'a4';s.sound=old.sound!==false;
    if(Array.isArray(old.menu))s.menu=old.menu.map(function(m){var n=copy(m);n.ingredients=ingredients(n.id);return n;});
    function convert(l){return {id:l.id,itemId:l.itemId,name:l.name,emoji:l.emoji,basePrice:l.price,price:l.price,qty:l.qty,ingredients:[],selected:[],added:[],removed:[]};}
    if(Array.isArray(old.receipts))s.orders=old.receipts.map(function(r){return {id:r.id,name:/Gerogia|Le Petit Resto/.test(r.name)?s.name:r.name,date:r.date,lines:r.lines.map(convert),note:'',total:r.total,method:r.method,tendered:r.tendered,stage:'collected'};});
    s.nextOrder=Math.max(old.nextReceipt||1,s.orders.reduce(function(n,r){return Math.max(n,r.id+1);},1));s.current.id=s.nextOrder;
    var drafts=(old.tables||[]).filter(function(t){return t.lines&&t.lines.length;}).map(function(t){return {lines:t.lines.map(convert),note:t.note||''};});
    if(drafts.length){s.current.lines=drafts[0].lines;s.current.note=drafts[0].note;s.savedDrafts=drafts.slice(1);}return s;
  }
  function valid(s){
    function str(v,n){return typeof v==='string'&&v.length<=n;}
    function int(v,a,b){return Number.isSafeInteger(v)&&v>=a&&v<=b;}
    function arr(a,n,f){return Array.isArray(a)&&a.length<=n&&a.every(f);}
    function unique(a){return a.every(function(x,i){return a.indexOf(x)===i;});}
    function ing(i){return i&&str(i.id,100)&&str(i.emoji,24)&&str(i.name,60)&&int(i.price,0,100000)&&typeof i.included==='boolean';}
    function line(l){return l&&str(l.id,100)&&str(l.itemId,100)&&str(l.name,60)&&str(l.emoji,24)&&int(l.qty,1,99)&&int(l.basePrice,0,100000)&&int(l.price,0,2100000)&&arr(l.ingredients,20,ing)&&arr(l.selected,20,function(k){return str(k,100)&&l.ingredients.some(function(i){return i.id===k;});})&&unique(l.selected)&&arr(l.added,20,function(v){return str(v,60);})&&arr(l.removed,20,function(v){return str(v,60);})&&l.price===l.basePrice+l.ingredients.reduce(function(n,i){return n+(!i.included&&l.selected.indexOf(i.id)>=0?i.price:0);},0);}
    function draft(d){return d&&arr(d.lines,200,line)&&unique(d.lines.map(function(l){return l.id;}))&&str(d.note,300);}
    return !!(s&&s.version===2&&str(s.name,50)&&s.name.trim()&&typeof s.sound==='boolean'&&['a4','80','58'].indexOf(s.paper)>=0&&int(s.nextOrder,1,999999999)&&s.current&&s.current.id===s.nextOrder&&draft(s.current)&&arr(s.savedDrafts,12,draft)&&arr(s.menu,200,function(m){return m&&str(m.id,100)&&str(m.name,60)&&str(m.emoji,24)&&int(m.price,0,100000)&&categories.indexOf(m.category)>=0&&arr(m.ingredients,20,ing)&&unique(m.ingredients.map(function(i){return i.id;}));})&&unique(s.menu.map(function(m){return m.id;}))&&arr(s.orders,100,function(r){return r&&int(r.id,1,s.nextOrder-1)&&str(r.name,50)&&str(r.date,40)&&isFinite(Date.parse(r.date))&&draft(r)&&r.lines.length>0&&r.total===total(r.lines)&&['Carte','Espèces'].indexOf(r.method)>=0&&int(r.tendered,r.total,1000000000000)&&['preparing','ready','collected'].indexOf(r.stage)>=0;})&&unique(s.orders.map(function(r){return r.id;})));
  }
  var api={categories:categories,initial:initial,ingredients:ingredients,makeLine:makeLine,add:add,total:total,count:count,pay:pay,migrate:migrate,valid:valid};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Kiosk=api;
}(this));
