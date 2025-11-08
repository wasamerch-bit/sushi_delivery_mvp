const API_BASE = '/';
async function api(path, opts){
  const res = await fetch(API_BASE + path, opts);
  return res.json();
}

async function refreshOverview(){
  const data = await api('dashboard/overview');
  document.getElementById('overview').innerHTML = `
    <div>Open orders: ${data.open_orders}</div>
    <div>In production: ${data.in_production}</div>
    <div>On the way: ${data.on_the_way}</div>
    <div>Delivered: ${data.delivered}</div>
  `;
}

async function refreshDrivers(){
  const listEl = document.getElementById('drivers');
  listEl.innerHTML = '';
  // fetch known drivers by trying ids driver-1..driver-6
  for(let i=1;i<=6;i++){
    const id = 'driver-'+i;
    try{
      const res = await fetch(`/drivers/${id}/status`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status:'available'})});
      const json = await res.json();
      const li = document.createElement('li');
      li.textContent = json.driver.id + ' · ' + json.driver.status;
      listEl.appendChild(li);
    }catch(e){
      // ignore
    }
  }
}

async function refreshOrders(){
  const orders = await api('orders');
  const node = document.getElementById('orders');
  node.innerHTML = '';
  if(!orders.length) node.textContent = 'keine Bestellungen';
  const ul = document.createElement('ul');
  orders.forEach(o=>{
    const li = document.createElement('li');
    li.innerHTML = `<strong>${o.channel_order_id}</strong> · ${o.state} · ${o.items.length} items <div class="small">${o.customer_name||''} ${o.delivery_address?o.delivery_address.street:''}</div>`;
    ul.appendChild(li);
  });
  node.appendChild(ul);
}

async function refreshTasks(){
  const sushi = await api('tasks?station=sushi');
  const hot = await api('tasks?station=hot');
  const packing = await api('tasks?station=packing');
  const renderTasks = (arr, elid) => {
    const el = document.getElementById(elid);
    el.innerHTML = '';
    if(!arr.length){ el.textContent = 'keine Aufgaben'; return; }
    arr.forEach(t=>{
      const div = document.createElement('div');
      div.className = 'task';
      div.innerHTML = `<div><strong>${t.id}</strong> · ${t.status}</div><div class="small">order: ${t.order_id}</div>
        <button onclick="claimTask('${t.id}')">Claim</button>
        <button onclick="completeTask('${t.id}')">Mark Done</button>
      `;
      el.appendChild(div);
    });
  };
  renderTasks(sushi, 'sushi_tasks');
  renderTasks(hot, 'hot_tasks');
  renderTasks(packing, 'packing_tasks');
}

async function claimTask(id){
  const user = prompt('User ID für Claim (z.B. sushi-1)');
  if(!user) return;
  await fetch(`/tasks/${id}/claim`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({user_id:user})});
  refreshAll();
}
async function completeTask(id){
  await fetch(`/tasks/${id}/status`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({status:'done', by:'ui'})});
  refreshAll();
}

async function runDispatch(){
  await fetch('/dispatch/run', { method:'POST' });
  refreshAll();
}

async function refreshAll(){
  await refreshOverview();
  await refreshDrivers();
  await refreshOrders();
  await refreshTasks();
}

refreshAll();
setInterval(refreshAll, 15000);
