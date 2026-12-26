const links=[...document.querySelectorAll('.year-switch a')]
function setYear(){
 const hash=location.hash||links[0].hash
 const active=links.find(a=>a.hash===hash)
 if(!active)return
 links.forEach(a=>{if(a===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})
 const totals=hash==='#totals',y=hash.slice(-4)
 const img=document.querySelector('#calendar')
 img.src=totals?'assets/activity.svg':'assets/year-'+y+'.svg'
 img.alt=totals?'Repository and commit totals from December 2026':y+' contributions, active days and longest streak'
 img.height=totals?420:351
 const out=document.querySelector('.yearlink')
 out.href='https://github.com/adarsh09856'+(totals?'?tab=repositories':'?tab=overview&from='+y+'-01-01&to='+y+'-12-31')
 out.textContent=totals?'Open repositories ↗':'Open '+y+' on GitHub ↗'
 if(location.hash)document.getElementById('activity').scrollIntoView()
}
window.addEventListener('hashchange',setYear)
setYear()

