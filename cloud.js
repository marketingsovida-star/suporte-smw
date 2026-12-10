import { createClient } from './vendor/supabase.js';
import { config } from './config.js';
export const configured=!!(config.supabaseUrl&&config.publishableKey);
export const cloud=configured?createClient(config.supabaseUrl,config.publishableKey,{auth:{storageKey:'suporte-smw-session-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}):null;
export class Store {
  user=null;busy=false;
  async authorize(){
    const {data:{user},error}=await cloud.auth.getUser();
    if(error||!user)throw Error('Entre na sua conta para continuar.');
    const result=await cloud.from('support_members').select('user_id').eq('user_id',user.id).eq('enabled',true).maybeSingle();
    if(result.error||!result.data)throw Error('Esta conta não tem acesso ao Suporte SMW.');
    this.user=user;return user;
  }
  async read(){
    const records=[];
    for(let offset=0;;offset+=1000){
      const {data,error}=await cloud.from('support_records').select('id,data,version').order('id').range(offset,offset+999);
      if(error)throw Error('Não foi possível carregar os dados. Verifique sua conexão.');
      records.push(...data.map(r=>({...r.data,id:r.id,_version:r.version})));
      if(data.length<1000)break;
    }
    return records;
  }
  async apply(changes){
    if(this.busy)throw Error('Aguarde o salvamento em andamento.');
    this.busy=true;
    try{
      const entries=changes.map(({item,remove=false})=>{const { _version,...data}=item;return {op:remove?'delete':'put',id:item.id,data,expected:_version||0};});
      const {error}=await cloud.rpc('support_apply_changes',{changes:entries});
      if(error){if(error.message.includes('CONFLICT'))throw Error('Este registro mudou em outro aparelho. Feche o formulário, atualize os dados e tente novamente.');throw Error('Não foi possível salvar no servidor. Tente novamente.');}
    }finally{this.busy=false;}
  }
  async upload(file,recordId){
    if(file.size>50*1024*1024)throw Error('O limite por arquivo é de 50 MB. Para vídeos maiores, use um link.');
    if(!/^(image\/(jpeg|png|webp|gif|avif)|video\/(mp4|webm|quicktime)|application\/pdf)$/.test(file.type))throw Error('Use imagens JPG, PNG, WebP, GIF ou AVIF, vídeos MP4, WebM ou MOV, ou PDF.');
    const ext=file.name.split('.').pop().replace(/[^a-z0-9]/gi,'').slice(0,10);
    const path=`${recordId}/${crypto.randomUUID()}.${ext}`;
    const {error}=await cloud.storage.from('support-files').upload(path,file,{contentType:file.type,upsert:false});
    if(error)throw Error('Falha ao enviar o arquivo. Confira a conexão e tente novamente.');
    return {name:file.name,path,type:file.type,size:file.size};
  }
  async removeFiles(files){
    if(!files.length)return;
    const {error}=await cloud.storage.from('support-files').remove(files.map(f=>f.path));
    if(error)throw Error('O registro foi salvo, mas alguns arquivos não puderam ser removidos do armazenamento.');
  }
  async fileUrl(file){const {data,error}=await cloud.storage.from('support-files').createSignedUrl(file.path,120);if(error)throw Error('Não foi possível abrir o anexo.');return data.signedUrl;}
  async ai(body){
    const {data,error}=await cloud.functions.invoke(config.functionName,{body});
    if(error||data?.error)throw Error(data?.error||'A conexão com a IA não respondeu. Confira a configuração no servidor.');
    return data;
  }
}
