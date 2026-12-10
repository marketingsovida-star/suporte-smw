import {test} from 'node:test';
import assert from 'node:assert/strict';
import {linkedChanges} from '../model.js';
const ticket={id:'ticket',kind:'ticket',client:'Cliente',followup:'2026-12-11',nextAction:'Confirmar endereço',status:'open',attachments:[{path:'private/file'}],createdAt:'2026-12-10'};
test('retorno cria um lembrete e edições preservam ID, anexos e versão',()=>{
  const first=linkedChanges(structuredClone(ticket),[],()=> 'reminder','now');
  assert.equal(first.length,2);const reminder={...first[1].item,_version:3};
  const updated={...ticket,followup:'2026-12-12'};
  const next=linkedChanges(updated,[reminder],()=>{throw Error('Não pode duplicar');},'later');
  assert.equal(next[1].item.id,'reminder');assert.equal(next[1].item._version,3);assert.equal(next[1].item.due,'2026-12-12');assert.deepEqual(next[1].item.attachments,ticket.attachments);
});
test('concluir lembrete remove o retorno vencido do atendimento em uma transação',()=>{
  const task={id:'reminder',kind:'task',ticketId:'ticket',done:true,due:'2026-12-11',title:'Retornar'};
  const changes=linkedChanges(task,[ticket],()=>'', 'now');
  assert.equal(changes.length,2);assert.equal(changes[1].item.followup,'');assert.equal(changes[1].item.status,'open');
});
test('resolver ou desmarcar retorno preserva o lembrete concluído',()=>{
  const reminder={id:'reminder',kind:'task',ticketId:'ticket',due:ticket.followup,done:false};
  for(const updated of [{...ticket,status:'resolved'},{...ticket,followup:''}]){const changes=linkedChanges(updated,[reminder],()=>'', 'now');assert.equal(changes[1].item.id,'reminder');assert.equal(changes[1].item.done,true);assert.equal(changes[1].remove,undefined);}
});
test('não reabre lembrete enquanto o atendimento está encerrado',()=>{
  assert.throws(()=>linkedChanges({id:'reminder',kind:'task',ticketId:'ticket',done:false},[{...ticket,status:'closed'}],()=>'', 'now'),/Reabra o atendimento/);
});
