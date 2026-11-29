(() => {
  const KEY='hireai.feedback.v1',form=document.getElementById('feedbackForm'),status=document.getElementById('feedbackStatus'),history=document.getElementById('feedbackHistory'),store=window.hireAiApi.storage;
  const load=()=>store.get(KEY,[]);
  function render(){history.replaceChildren();load().slice().reverse().forEach(item=>{const card=document.createElement('article');card.className='feedback-item';const title=document.createElement('b');title.textContent=item.topic;const message=document.createElement('p');message.textContent=item.message;const date=document.createElement('small');date.textContent=new Date(item.createdAt).toLocaleString();card.append(title,message,date);history.append(card)})}
  form.addEventListener('submit',e=>{e.preventDefault();const item=Object.fromEntries(new FormData(form));item.createdAt=new Date().toISOString();try{const items=load();items.push(item);store.set(KEY,items);status.textContent='Feedback saved.';form.reset();render()}catch(_){status.textContent='Could not save feedback.'}});render();
})();
