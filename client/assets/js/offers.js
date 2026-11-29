(() => {
  const KEY='hireai.offers.v1', form=document.getElementById('offerForm'), body=document.getElementById('offerRows'), empty=document.getElementById('offerEmpty');
  const store=window.hireAiApi.storage;
  const load=()=>store.get(KEY,[]), save=items=>store.set(KEY,items);
  function render(){
    const items=load();
    document.getElementById('offerTotal').textContent=items.length;
    document.getElementById('offerPending').textContent=items.filter(x=>x.status==='Pending').length;
    document.getElementById('offerAccepted').textContent=items.filter(x=>x.status==='Accepted').length;
    body.replaceChildren(); empty.hidden=items.length>0;
    items.forEach(item=>{
      const tr=document.createElement('tr');
      [item.candidate,item.role,item.salary].forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td)});
      const status=document.createElement('td'),select=document.createElement('select');select.className='table-select';
      ['Pending','Accepted','Declined'].forEach(value=>{const option=document.createElement('option');option.textContent=value;option.selected=value===item.status;select.append(option)});
      select.setAttribute('aria-label',`Status for ${item.candidate}`);
      select.addEventListener('change',()=>{const all=load(),record=all.find(x=>x.id===item.id);if(record){record.status=select.value;save(all);render()}});
      status.append(select);
      const action=document.createElement('td'),remove=document.createElement('button');remove.className='table-action';remove.type='button';remove.textContent='Remove';remove.onclick=()=>{save(load().filter(x=>x.id!==item.id));render()};action.append(remove);
      tr.append(status,action);body.append(tr);
    });
  }
  const showForm=document.getElementById('showOfferForm');
  const message=document.createElement('p');
  message.className='empty-state';
  message.setAttribute('role','status');
  document.getElementById('offerStats').insertAdjacentElement('afterend',message);
  showForm.onclick=()=>{form.hidden=!form.hidden;if(!form.hidden)form.elements.candidate.focus()};
  form.addEventListener('submit',e=>{e.preventDefault();const item=Object.fromEntries(new FormData(form));item.id=`offer-${Date.now()}`;const items=load();items.unshift(item);save(items);form.reset();form.hidden=true;render()});
  async function initialize(){
    try{
      const {user}=await window.hireAiApi.request('/api/auth/me');
      if(user.role!=='Recruiter')throw new Error('Please log in with a recruiter account to manage offers.');
      render();
    }catch(error){
      message.textContent=error.message||'Please log in with a recruiter account to manage offers.';
      showForm.disabled=true;
      form.querySelectorAll('input,select,button').forEach(control=>{control.disabled=true});
      document.getElementById('offerRows').innerHTML='';
      document.getElementById('offerEmpty').hidden=true;
    }
  }
  initialize();
})();
