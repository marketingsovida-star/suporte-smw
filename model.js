// Retornos vinculados mantêm um único lembrete, inclusive após edição e conclusão.
export function linkedChanges(item,records,newId,now){
  const changes=[{item}];
  if(item.kind==='ticket'){
    const reminder=records.find(t=>t.kind==='task'&&t.ticketId===item.id);
    if(item.followup){
      const task={...reminder,id:reminder?.id||newId(),kind:'task',subtype:'notice',ticketId:item.id,title:item.nextAction||'Retornar para '+item.client,due:item.followup,priority:item.priority,owner:item.owner,client:item.client,orderId:item.orderId,repeat:'none',description:item.description,attachments:item.attachments||[],link:item.link,done:['resolved','closed'].includes(item.status)?true:(reminder?.due===item.followup?!!reminder.done:false),createdAt:reminder?.createdAt||item.createdAt,updatedAt:now};
      item.reminderId=task.id;changes.push({item:task});
    }else if(reminder)changes.push({item:{...reminder,done:true,updatedAt:now}});
  }
  if(item.kind==='task'&&item.ticketId){
    const ticket=records.find(r=>r.id===item.ticketId);
    if(ticket){
      if(!item.done&&['resolved','closed'].includes(ticket.status))throw Error('Reabra o atendimento antes de reabrir o lembrete de retorno.');
      item.repeat='none';
      changes.push({item:{...ticket,followup:item.done?'':item.due,nextAction:item.title,updatedAt:now}});
    }
  }
  return changes;
}
