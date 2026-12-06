(function (root) {
  'use strict';
  var categories = ['Entrées', 'Plats', 'Desserts', 'Boissons'];
  function initial() {
    var menu = [
      ['salade','🥗','Petite salade',400,0], ['soupe','🍲','Soupe du chef',500,0], ['tomate','🍅','Tomates mozzarella',500,0],
      ['pizza','🍕','Pizza Margherita',900,1], ['burger','🍔','Burger maison',1000,1], ['pates','🍝','Spaghetti tomate',800,1], ['frites','🍟','Frites dorées',400,1], ['poulet','🍗','Poulet rôti',1000,1], ['poisson','🐟','Poisson du jour',1100,1],
      ['glace','🍦','Glace vanille',300,2], ['gateau','🍰','Gâteau du chef',400,2], ['cookie','🍪','Cookie chocolat',200,2], ['fruits','🍓','Fraises du jardin',300,2],
      ['eau','💧','Eau fraîche',100,3], ['jus','🍊','Jus d’orange',300,3], ['lait','🥛','Verre de lait',200,3], ['chocolat','☕','Chocolat chaud',300,3]
    ].map(function (p) {return {id:p[0],emoji:p[1],name:p[2],price:p[3],category:categories[p[4]]};});
    var tables = [];
    for (var i=1;i<=6;i++) tables.push({id:'t'+i,name:'Table '+i,seats:i===5?6:i%2===0?4:2,guests:0,lines:[],note:''});
    return {version:1,name:'Alba & Georgia Restaurant',menu:menu,tables:tables,receipts:[],nextReceipt:1,paper:'a4',sound:true};
  }
  function total(lines) {return lines.reduce(function(sum,l){return sum+l.price*l.qty;},0);}
  function count(lines) {return lines.reduce(function(sum,l){return sum+l.qty;},0);}
  function status(table) {
    if (!table.guests && !table.lines.length) return 'Libre';
    if (table.lines.some(function(l){return l.status==='draft';})) return 'À commander';
    if (table.lines.some(function(l){return l.status==='queued';})) return 'En cuisine';
    if (table.lines.some(function(l){return l.status==='ready';})) return 'À servir';
    if (table.lines.length) return 'À table';
    return 'Installée';
  }
  function add(table, item) {
    var line=table.lines.filter(function(l){return l.itemId===item.id && l.status==='draft';})[0];
    if (line) {if(line.qty>=99)return false;line.qty++;}
    else table.lines.push({id:'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),itemId:item.id,name:item.name,emoji:item.emoji,price:item.price,qty:1,status:'draft'});
    if(!table.guests)table.guests=1;
    return true;
  }
  function send(table) {var n=0;table.lines.forEach(function(l){if(l.status==='draft'){l.status='queued';n+=l.qty;}});return n;}
  function pay(state, table, method, tendered) {
    var amount=total(table.lines);
    if(!table.lines.length || ['Carte','Espèces'].indexOf(method)<0 || (method==='Espèces' && (!Number.isSafeInteger(tendered)||tendered<amount)))return null;
    var receipt={id:state.nextReceipt++,name:state.name,table:table.name,date:new Date().toISOString(),lines:JSON.parse(JSON.stringify(table.lines)),total:amount,method:method,tendered:method==='Espèces'?tendered:amount};
    state.receipts.unshift(receipt);state.receipts=state.receipts.slice(0,100);
    table.lines=[];table.guests=0;table.note='';
    return receipt;
  }
  function valid(s) {
    function str(v,n){return typeof v==='string' && v.length<=n;}
    function int(v,a,b){return Number.isSafeInteger(v)&&v>=a&&v<=b;}
    function price(v){return int(v,0,100000);}
    function line(l){return l && str(l.id,100)&&str(l.itemId,100)&&str(l.name,60)&&str(l.emoji,24)&&price(l.price)&&int(l.qty,1,99)&&['draft','queued','ready','served'].indexOf(l.status)>=0;}
    function unique(a){return a.every(function(x,i){return a.indexOf(x)===i;});}
    return !!(s && s.version===1 && (s.sound===undefined||typeof s.sound==='boolean') && str(s.name,50) && s.name.trim() && ['a4','80','58'].indexOf(s.paper)>=0 &&
      Array.isArray(s.menu)&&s.menu.length<=200&&s.menu.every(function(m){return m&&str(m.id,100)&&str(m.name,60)&&str(m.emoji,24)&&price(m.price)&&categories.indexOf(m.category)>=0;})&&unique(s.menu.map(function(m){return m.id;}))&&
      Array.isArray(s.tables)&&s.tables.length>0&&s.tables.length<=12&&s.tables.every(function(t){return t&&str(t.id,100)&&str(t.name,40)&&int(t.seats,1,12)&&int(t.guests,0,12)&&str(t.note,300)&&Array.isArray(t.lines)&&t.lines.length<=500&&t.lines.every(line);})&&unique(s.tables.map(function(t){return t.id;}))&&
      int(s.nextReceipt,1,999999999)&&Array.isArray(s.receipts)&&s.receipts.length<=100&&s.receipts.every(function(r){return r&&int(r.id,1,999999999)&&str(r.name,50)&&str(r.table,40)&&str(r.date,40)&&isFinite(Date.parse(r.date))&&Array.isArray(r.lines)&&r.lines.length<=500&&r.lines.every(line)&&r.total===total(r.lines)&&['Carte','Espèces'].indexOf(r.method)>=0&&int(r.tendered,r.total,1000000000000);}) && s.receipts.every(function(r){return r.id<s.nextReceipt;}) && unique(s.receipts.map(function(r){return r.id;})));
  }
  var api={categories:categories,initial:initial,total:total,count:count,status:status,add:add,send:send,pay:pay,valid:valid};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.Resto=api;
}(this));
