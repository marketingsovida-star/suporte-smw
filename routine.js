export const ZONE='America/Sao_Paulo';
export function today(now=new Date()) {
  return new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
export function shift(date,days) {const d=new Date(`${date}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
export function monthDays(month) {const [y,m]=month.split('-').map(Number);return new Date(Date.UTC(y,m,0)).getUTCDate();}
export function occurs(task,date) {
  if(!task.due||date<task.due)return false;
  if(!task.repeat||task.repeat==='none')return date===task.due;
  const d=new Date(`${date}T12:00:00Z`),start=new Date(`${task.due}T12:00:00Z`);
  if(task.until&&date>task.until)return false;
  if(task.repeat==='daily')return true;
  if(task.repeat==='weekdays')return d.getUTCDay()>0&&d.getUTCDay()<6;
  if(task.repeat==='weekly')return d.getUTCDay()===start.getUTCDay();
  if(task.repeat==='monthly')return d.getUTCDate()===Math.min(start.getUTCDate(),monthDays(date.slice(0,7)));
  return false;
}
export function isDone(task,date=task.due) {return task.repeat&&task.repeat!=='none'?(task.completedDates||[]).includes(date):!!task.done;}
export function occurrences(task,from,to) {
  if(!task.due||from>to)return [];
  if(!task.repeat||task.repeat==='none')return task.due>=from&&task.due<=to?[task.due]:[];
  const dates=[];for(let d=from>task.due?from:task.due;d<=to;d=shift(d,1))if(occurs(task,d))dates.push(d);
  return dates;
}
export function pendingDates(task,day=today()) {return occurrences(task,task.due,day).filter(d=>!isDone(task,d));}
export function taskOverdue(task,day=today()) {return pendingDates(task,shift(day,-1)).length>0;}
export function orderDelay(order,day=today()) {
  if(['delivered','cancelled'].includes(order.status))return '';
  const dispatched=!!order.shippedAt||['shipped','transit'].includes(order.status);
  if(!dispatched&&order.shipBy&&order.shipBy<day)return 'shipping';
  if(dispatched&&order.deliverBy&&order.deliverBy<day)return 'delivery';
  return '';
}
export function followupOverdue(item,day=today()) {return item.followup&&item.followup<day&&!['delivered','cancelled','resolved','closed'].includes(item.status);}
export const orderStatuses={waiting:'Aguardando envio',shipped:'Enviado',transit:'Em transporte',delivered:'Entregue',problem:'Com problema',cancelled:'Cancelado'};
export const ticketStatuses={open:'Aberto',progress:'Em andamento',waiting:'Aguardando cliente',resolved:'Resolvido',closed:'Encerrado'};
export const priorities={low:'Baixa',normal:'Normal',high:'Alta',urgent:'Urgente'};
