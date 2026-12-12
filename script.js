(function(){
document.documentElement.classList.add('js');
var btn=document.querySelector('.menu-btn'),nav=document.getElementById('nav-links');
function setMenu(o){nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);btn.setAttribute('aria-label',o?'Close menu':'Open menu');}
btn.addEventListener('click',function(){setMenu(!nav.classList.contains('open'));});
nav.addEventListener('click',function(e){if(e.target.tagName==='A')setMenu(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
document.getElementById('yr').textContent=new Date().getFullYear();
var els=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){
 var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.12});
 els.forEach(function(el){io.observe(el);});
}else{els.forEach(function(el){el.classList.add('in');});}
var form=document.getElementById('inquiry'),err=document.getElementById('form-err'),ok=document.getElementById('form-ok');
var TO='info@inertiaenergysolutions.com';
function data(){var f=form.elements;return{name:f.name.value.trim(),email:f.email.value.trim(),phone:f.phone.value.trim(),type:f.type.value,message:f.message.value.trim()};}
function validate(){
 var d=data(),bad=[];
 [['name',d.name.length>=2],['email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)],['type',!!d.type],['message',d.message.length>=10]].forEach(function(p){
  var el=form.elements[p[0]];el.classList.toggle('invalid',!p[1]);if(!p[1])bad.push(p[0]);});
 if(d.phone&&!/^[+\d][\d\s()\-]{6,}$/.test(d.phone)){form.elements.phone.classList.add('invalid');bad.push('phone');}else form.elements.phone.classList.remove('invalid');
 if(bad.length){err.textContent='Please complete: '+bad.join(', ')+' (valid email, and a message of at least 10 characters).';form.elements[bad[0]].focus();return null;}
 err.textContent='';return d;}
function summary(d){return 'Inquiry for INERTIA-ENERGY SOLUTIONS (PRIVATE) LIMITED\n\nName: '+d.name+'\nEmail: '+d.email+'\nPhone: '+(d.phone||'-')+'\nInquiry type: '+d.type+'\n\nMessage:\n'+d.message;}
form.addEventListener('submit',function(e){e.preventDefault();var d=validate();if(!d)return;
 window.location.href='mailto:'+TO+'?subject='+encodeURIComponent('Website inquiry: '+d.type+' — '+d.name)+'&body='+encodeURIComponent(summary(d));});
document.getElementById('copy-btn').addEventListener('click',function(){var d=validate();if(!d)return;var t=summary(d);
 function done(m){ok.textContent=m;}
 function fallback(){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done('Inquiry summary copied. Paste it into an email to '+TO+'.');}catch(x){done('Copy failed — please select and copy your message manually.');}document.body.removeChild(ta);}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){done('Inquiry summary copied. Paste it into an email to '+TO+'.');},fallback);}else fallback();
});
})();
