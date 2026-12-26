import {readFile,writeFile} from 'node:fs/promises'
const user="adarsh09856"
const now=new Date()
const current=now.getUTCFullYear()
const years=process.argv.includes('--snapshot')?[2024,2025,2026]:[current]
for(const year of years){
 let cal
 if(process.argv.includes('--snapshot')){
 cal=JSON.parse((await readFile('../Studio/'+year+'.json','utf8')).replace(/^\uFEFF/,''))
 }else{
 if(!process.env.GITHUB_TOKEN)throw Error('Missing GitHub token')
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query:'query($a:DateTime!,$b:DateTime!){user(login:"'+user+'"){contributionsCollection(from:$a,to:$b){contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}',variables:{a:year+'-01-01T00:00:00Z',b:year+'-12-31T23:59:59Z'}})})
 const data=await response.json()
 if(!response.ok||data.errors)throw Error('GitHub contribution request failed')
 cal=data.data.user.contributionsCollection.contributionCalendar
 }
 const days=cal.weeks.flatMap(w=>w.contributionDays).filter(d=>d.date.startsWith(year+'-'))
 let run=0,longest=0,count=0,sum=0
 const start=new Date(year+'-01-01T00:00:00Z').getUTCDay()
 let grid=''
 const label=(x,y,size,color,value)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" fill="'+color+'">'+value+'</text>'
 for(const [i,d] of days.entries()){
 const n=d.contributionCount
 if(n){count++;run++;longest=Math.max(longest,run)}else run=0
 sum+=n
 const x=50+Math.floor((i+start)/7)*19.3,y=159+((i+start)%7)*19
 const shade=['#1b2536','#314936','#578645','#94cf52','#c1fa64'][n===0?0:n<4?1:n<10?2:n<30?3:4]
 if(d.date.endsWith('-01'))grid+=label(x,142,14,'#b5bdcf',new Date(d.date).toLocaleString('en-US',{month:'short',timeZone:'UTC'}))
 grid+='<rect x="'+x.toFixed(1)+'" y="'+y+'" width="15.8" height="15.8" rx="3" fill="'+shade+'"><title>'+d.date+' · '+n+'</title></rect>'
 }
 if(!days.length||sum!==cal.totalContributions)throw Error('Incomplete calendar for '+year+' '+sum+' vs '+cal.totalContributions)
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 351"><title>'+year+' · '+sum+' contributions</title><rect width="1120" height="351" rx="25" fill="#0e1523"/>'+label(50,50,17,'#b5bdcf','GITHUB   /   '+year)+label(50,100,35,'#c1fa64',sum.toLocaleString('en-US')+' contributions')+label(579,95,21,'#f8f9fa',count+' active days')+label(810,95,21,'#f8f9fa',longest+' day longest streak')+grid+label(50,323,14,'#a7bacc','Adarsh Nule   ·   GitHub contribution calendar')+label(853,323,14,'#a7bacc','Updated '+now.toISOString().slice(0,10))+'</svg>'
 console.log(year,count,sum,longest)
 const file='assets/year-'+year+'.svg'
 const old=await readFile(file,'utf8').catch(()=>'')
 if(Number(old.match(/· (\d+) contributions/)?.[1]||0)>sum)throw Error('A partial result would replace a fuller calendar')
 if(old.replace(/Updated [\d-]+/,'')!==svg.replace(/Updated [\d-]+/,''))await writeFile(file,svg)
}

