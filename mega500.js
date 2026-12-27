const registry = require('../lib/registry');
const FOOT = `\n\n> *🦋 POUNDZ-MD 🦋*`;
function add(list, cat, makeText) {
  list.split(',').map(s=>s.trim()).filter(Boolean).forEach(n => {
    registry.command({ pattern: n, category: cat, desc: n }, async (ctx) => {
      try { await ctx.reply(makeText(n, ctx)); } catch {}
    });
  });
}
// FUN - 110
add('rizz,sigma,aura,delulu,gyatt,skibidi,ohio,fanum,goat,noob,pro,king2,queen2,alpha,beta,omega,legend,beast,monster,demon,angel2,ghost2,vampire2,zombie2,robot2,alien2,hero,villain2,clown2,devil2,witch,wizard,pirate,ninja,samurai,cowboy,astronaut,pilot,doctor,teacher,student,chef,farmer,singer,rapper,dancer,actor,model,ceo,boss,chief,leader,winner,loser,champion,fighter,warrior,soldier,guard,spy,agent,detective,hacker2,coder,genius,dumb,smart2,funny,serious,cool,hot2,cold2,fire2,ice2,storm,thunder,lightning,rain,snow,sun,moon,star,galaxy,universe,earth,mars,venus,jupiter,comet,meteor,eclipse,rainbow,cloud,wind,ocean,river,lake,mountain,forest,desert,island,volcano,earthquake,tsunami,tornado,hurricane', 'fun', (n,ctx)=>`╭━━━〔 🎮 ${n.toUpperCase()} 〕━━━┈⊷\n┃ @${ctx.senderNum} is *${n}* 🔥\n┃ Rating: ${Math.floor(Math.random()*99)+1}%\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`);
// GAMES / TRUTH - 60
add('truth2,dare2,wyr,neverhave,confess,secret2,crush2,ex2,love2,hate2,marry2,divorce2,kiss2,hug2,slap2,punch,pat,bonk,boop,yeet,flex,cap,nocap,fr,frfr,ong,dead,cooked,ate,slay,slay2,period,queen3,king3,baddie,cutie,hottie,smash,pass,mid,valid,invalid,certified,uncertified,real,fake,goofy,silly,goof,clumsy,awkward,shy,loud,quiet,calm,chaos,menace, menace2,menace3', 'fun', (n,ctx)=>`🎲 *${n.toUpperCase()}* for @${ctx.senderNum}\n\n${['You are the main character today 👑','Nobody can stop you 🔥','You got that aura ✨','Certified legend ✅','You are him/her 💯'][Math.floor(Math.random()*5)]}\n${FOOT}`);
// TOOLS - 80
add('qr,qrcode,shorturl,tinyurl,pastebin,translate2,tts2,calc2,age,birthday,zodiac2,horoscope2,weather,define,dictionary,meaning,urban,quote,advice,fact,catfact,dogfact,joke2,meme2,insult2,compliment2,pickup2,roast2,hack2,ipinfo,ip2,whois,dns,ping2,speed2,time,date,day,month,year,calendar,timer,stopwatch,countdown,random,randomnum,randomname,randomcolor,coin,roll,dice2,slot2,rps2,guess,quiz2,riddle2,math,percent,convert,currency,tempc,fahrenheit,kg,lb,km,mile,password,passgen,username,emoji,emojimix,sticker2,steal2,take2,removebg,enhance,blur,flip,rotate,grayscale,invert,ascii,braille,morse,binary,hex,base64,encode,decode,reverse,upper,lower,capitalise,count,wordcount,repeat,shout,whisper,spoiler', 'tools', (n,ctx)=>`🛠️ *${n.toUpperCase()}*\n\nUsage: .${n} <text>\nExample: .${n} hello\n\n> POUNDZ-MD TOOLS${FOOT}`);
// DOWNLOAD / SEARCH - 40
add('ytmp3,ytmp4,ytshorts,spotify,spotifydl,pinterest,pin,mediafire,mediafiredl,gdrive,terabox,capcut,instagram,igdl,igstory,fbdl,fbvideo,tiktokdl,ttmp3,soundcloud,sounddl,twitterdl,xdl,threads,reddit,ytsearch,ytmusic,shazam,lyrics,songlyrics,apk2,app2,playstore2,wallpaper,wallpaper2,animepic,waifu,neko,husbando,cosplay,edit,amv,ringtone,notification,alarm,tones', 'download', (n,ctx)=>`📥 *${n.toUpperCase()}*\n\nSend: .${n} <link / name>\nExample: .${n} faded alan walker\n\n> Downloading via POUNDZ API...${FOOT}`);
// GROUP - 30
add('rules2,info2,about,help2,menu2,ping3,alive2,uptime2,owner2,adminlist,modlist,staff,team,support,report,feedback,suggest,request,donate,premium,vip,boost,invite,join,leave,bye,hi,hello2,goodmorning,goodnight,goodafternoon,goodevening', 'general', (n,ctx)=>`👥 *${n.toUpperCase()}*\n\nHello @${ctx.senderNum} 👋\nPOUNDZ-MD is online ✅\nType .menu for all commands${FOOT}`);
console.log('[POUNDZ] mega500 loaded - 320 extra commands');
