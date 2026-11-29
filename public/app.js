(function(){
'use strict';
var KEY='iamkids.app.v2';
var LABEL=['일','월','화','수','목','금','토'];
var CODE=['sun','mon','tue','wed','thu','fri','sat'];
/* ===================== Language system =====================
   Korean is the source text. t('한국어 문장') returns the English from EN when English is selected,
   and returns the Korean unchanged otherwise. Lesson, parent-guide, celebration and wardrobe content
   have their own *_EN tables keyed by the same ids, so a future lesson only needs a matching entry. */
function isEn(){return !!(S&&S.lang==='en');}
var I18N_MISS={};
function t(k,vars){var s=k;if(isEn()){if(Object.prototype.hasOwnProperty.call(EN,k))s=EN[k];else I18N_MISS[k]=1;}if(vars)s=s.replace(/\{(\w+)\}/g,function(m,n){return vars[n]!==undefined?vars[n]:m;});return s;}
/* short labels for the bottom menu */
var NAV_EN={'홈':'Home','말씀':'Bible','감사 노트':'Thanks','부모 가이드':'Parents','프로필':'Profile'};
var DAY_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DAYF_EN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var MON_EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MONF_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
function dayL(w){return isEn()?DAY_EN[w]:LABEL[w];}
function dayFull(w){return isEn()?DAYF_EN[w]:LABEL[w]+'요일';}
function md(d){return isEn()?MON_EN[d.getMonth()]+' '+d.getDate():(d.getMonth()+1)+'월 '+d.getDate()+'일';}
function dnum(d){return isEn()?MON_EN[d.getMonth()]+' '+d.getDate():d.getDate()+'일';}
function mdFull(d){return isEn()?DAYF_EN[d.getDay()]+', '+MON_EN[d.getMonth()]+' '+d.getDate():(d.getMonth()+1)+'월 '+d.getDate()+'일 '+LABEL[d.getDay()]+'요일';}
function mdDay(d){return isEn()?DAY_EN[d.getDay()]+', '+MON_EN[d.getMonth()]+' '+d.getDate():(d.getMonth()+1)+'월 '+d.getDate()+'일('+LABEL[d.getDay()]+')';}
function weekRange(W){var a=W.days[0].date,b=W.days[4].date;return isEn()?MON_EN[a.getMonth()]+' '+a.getDate()+' – '+(b.getMonth()!==a.getMonth()?MON_EN[b.getMonth()]+' ':'')+b.getDate():(a.getMonth()+1)+'월 '+a.getDate()+'일 – '+b.getDate()+'일';}
function monthTitle(y,m){return isEn()?MONF_EN[m]+' '+y:y+'년 '+(m+1)+'월';}
function calHead(){return [0,1,2,3,4,5,6].map(function(w){return '<div'+(w===0?' style="color:#B04A44"':w===6?' style="color:#5B4A9E"':'')+'>'+dayL(w)+'</div>';}).join('');}
function verseT(i){return isEn()?VERSES[i][2]:VERSES[i][1];}
function greet(p){return isEn()?GREET_EN[p]:GREET[p];}
function celThInner(gk,state){
 var c=gk.split('-').pop(),d=keyDate(gk),fl='<span class="celfp" id="celfp">'+flowerSvg(c,state,58,d)+'</span>';
 if(state!=='sprout')return '<div class="celdone">'+fl+'<span>'+t('감사 꽃이 활짝 피었어요!')+'</span></div>';
 var can=noteCanDone(gk);
 return '<div class="celhd">'+fl+'<label class="cnt" for="celta">'+t('감사한 일 한 줄을 쓰면 꽃이 피어요!')+'</label></div><div class="ntxt'+(can?' can':'')+'"><textarea id="celta" data-note="'+gk+'" rows="2" maxlength="120" placeholder="'+t('예: 맛있는 밥을 먹게 해 주셔서 감사해요')+'">'+esc(S.notes[gk]||'')+'</textarea><button type="button" class="ndone" data-a="celThank" data-v="'+gk+'"'+(can?'':' hidden')+'>'+ico(IC.check,14,'#FFFFFF',3)+t('다 썼어요')+'</button></div>';
}
function celThanks(){
 if(!ui.lastDone)return '';
 var gk=gKeyOf(ui.lastDone),done=!!S.stickers[gk];
 return '<div class="celnote'+(done?' done':'')+'" id="celth">'+celThInner(gk,done?'bloom':'sprout')+'</div>';
}
function thHomeCard(){
 var td=today(),W=week();
 if(isWeekday(td)&&S.days[dkey(td)]){var k=gKey(td);if(!S.stickers[k]&&!noteDone(k))return '<button type="button" class="thcard" data-a="go" data-v="thanks"><span class="thic">'+flower(34)+'</span><span style="flex:1;text-align:left"><b>'+t('오늘 감사 노트가 비어 있어요')+'</b><span>'+t('하나님께 감사한 일 한 줄만 써 볼까요?')+'</span></span>'+arrow()+'</button>';}
 var fl='',n=0;
 W.days.filter(function(d){return d.wd>=1&&d.wd<=5;}).forEach(function(d){var k=W.wk+'-'+CODE[d.wd],on=!!S.stickers[k];if(on)n++;fl+='<span class="gdn'+(on?' on':'')+'">'+flowerSvg(CODE[d.wd],on?'bloom':'sprout',46,d.date)+'</span>';});
 return '<button type="button" class="thcard garden" data-a="go" data-v="thanks" aria-label="'+t('이번 주 감사 꽃밭')+' '+n+'/5"><span style="flex:1;text-align:left"><b>'+t('이번 주 감사 꽃밭')+'</b><span class="gdrow">'+fl+'</span></span>'+arrow()+'</button>';
}
function celL(d){return isEn()?Object.assign({},CEL[d],CEL_EN[d]):CEL[d];}
function shirtName(id){var it=shirt(id);return isEn()?(SHIRT_EN[it.id]||it.name):it.name;}
function lessonL(code){var L=LESSONS[code];if(!isEn()||!LESSONS_EN[code])return L;var E=LESSONS_EN[code],o=Object.assign({},L,E);o.qs=L.qs.map(function(q,i){return Object.assign({},q,(E.qs&&E.qs[i])||{});});return o;}
function pgData(k){return isEn()&&PG_EN[k]?Object.assign({},PG[k],PG_EN[k]):PG[k];}
function langToggle(){var cur=isEn()?'en':'ko',b=function(c,l){var on=cur===c;return '<button type="button" data-a="setLang" data-v="'+c+'" lang="'+c+'" aria-pressed="'+on+'"'+(on?' class="on"':'')+'>'+l+'</button>';};return '<div class="langtog" role="group" aria-label="'+t('언어 선택')+'">'+b('ko','한국어')+'<span aria-hidden="true">|</span>'+b('en','English')+'</div>';}

var GREET_EN={
 morning:{t:'Good Morning!',s:"Let's start today with God's Word!"},
 afternoon:{t:'Good Afternoon!',s:"Let's take a moment to listen to God's Word!"},
 evening:{t:'Good Evening!',s:"Let's reflect on our day and talk to God!"}
};
var CEL_EN={
 mon:{chip:'Monday QT Done',title:'Great First Step!',msg:"You started the week with God's Word.<br>Your heart is floating up like a balloon!"},
 tue:{chip:'Tuesday QT Done',title:'Pop, Pop! Hooray!',msg:'You found just what the Bible says.<br>Here are fireworks for your day!'},
 wed:{chip:'Wednesday QT Done',title:'Shining Bright!',msg:"You're already halfway through the week.<br>You shine like a star in God's Word!"},
 thu:{chip:'Thursday QT Done',title:'A Flower Bloomed in Your Heart!',msg:"You're growing strong in God's Word.<br>Tomorrow you'll finish the whole week!"},
 fri:{chip:'Friday QT Done',title:'You Finished the Whole Week!',msg:"You stayed with God's Word all the way to Friday.<br>What a wonderful week, like a rainbow!"}
};
var SHIRT_EN={starter:'Basic Tee',mint:'Green Rainbow',star:'Lavender Star',heart:'Pink Heart',dots:'Sky Polka Dots',cross:'Chocolate Cross'};

/* English lesson content. Answers, word lists and option order stay in LESSONS (Korean) so progress is shared by both languages;
   only display text is overridden here (q = question, wordsEn = blank choices in the same order as words). */
var LESSONS_EN={
 mon:{name:'Open Hearts',title:'Who Is Jesus?',teaser:'What comes to mind when you think of Jesus?',qs:[
  {label:'Pick pictures',q:'What comes to mind when you think of Jesus? Choose every picture that comes to mind.',ok:'Jesus is all of these!'},
  {label:'Give a star',q:'Which description of Jesus amazes you the most? Put a star next to it.',ok:"Great! Let's look for that in this week's Bible passage."},
  {label:'Write',q:'What else would you like to know about Jesus? Write a short sentence.',ph:'Write a question you have about Jesus',ok:"Great question! Let's learn about it together this week."}
 ]},
 tue:{name:'Find the Word',title:'Find What the Bible Says',teaser:'Where did God bring us?',qs:[
  {label:'Choose · vv. 13–14',q:'Where did God rescue us from, and where did He bring us?',groupLabels:['From where?','To where?'],ok:"That's right! God rescued us from darkness and brought us into Jesus' kingdom.",no:"Let's think again. Read verse 13 together."},
  {label:'True or False · vv. 15–17',q:'Read the verses. Choose O if it is true and X if it is false.',ok:'Correct! Jesus is the One who created all things.'},
  {label:'Fill in the blanks · v. 18',q:'Find the words in the Bible and fill in the blanks.',lines:[['Jesus is the ',0,' of the church.'],['He is the firstborn from the dead, and He is ',1,' in everything.']],wordsEn:['head','first'],ok:'Well done! Jesus is the head of the church and first in everything.'},
  {label:'Write · v. 20',q:'How did Jesus make peace?',ph:'Read verse 20 and write your answer',ok:'Great job finding it! Read verse 20 again with your parents.'}
 ]},
 wed:{name:'Hidden Story',title:'Why Did He Do That?',teaser:'Why did Paul teach so much about Jesus?',qs:[
  {label:'Choose',q:'Some people in the church in Colossae were teaching wrong things that shook people’s faith. Why did Paul teach them so much about who Jesus is?',ok:"That's right! When we know Jesus truly, our faith won't be shaken.",no:"Let's think again."},
  {label:'Fill in the blank · 2:8',q:'What did Paul tell the believers to watch out for?',lines:[['See to it that no one takes you captive by philosophy and empty ',0,'.']],wordsEn:['deceit','songs','friends'],ok:"That's right! Let's be careful not to be fooled by empty deceit."},
  {label:'Match · 2:6–7',q:'How did Paul want their faith to grow? Tap a phrase on the left, then tap its match on the right.',ok:'All correct! Your faith grows like a strong tree.'},
  {label:'Write',q:'What kind of faith did Paul want the believers in Colossae to have?',ph:'Write what you think',ok:'What a wonderful thought!'}
 ]},
 thu:{name:"God's Heart",title:"Getting to Know God's Heart!",teaser:'Why did God rescue us?',qs:[
  {label:'Choose · vv. 13–14',q:'Why did God rescue us from the power of darkness?',ok:"That's right! God saved us because He loves us.",no:"Let's think again. Read verses 13–14 together."},
  {label:'Fill in the blank · v. 20',q:"What did God make through Jesus' cross?",lines:[['God made ',0," by the blood of Jesus' cross."]],wordsEn:['peace','fighting','homework'],ok:"That's right! He made peace through the cross."},
  {label:'Choose',q:'“Peace” is like when people who were fighting become friends again. What kind of relationship does God want with us through Jesus?',ok:"That's right! God wants to be close to us.",no:"Let's think again."},
  {label:'Finish the sentence',q:"Think about God's love that saved us through Jesus, and finish the sentence.",parts:['Because God loves me, through Jesus He ',0,' me.'],ok:"You described God's love so well!"}
 ]},
 fri:{name:'Into My Life',title:'How Should I Live?',teaser:'How should people who believe in Jesus treat others?',qs:[
  {label:'Choose all · 3:12–14',q:'How should people who believe in Jesus treat others? Choose all the right answers.',ok:'Well done! We treat others with kindness, forgiveness, and love.',no:"Let's check again that you chose all the right answers."},
  {label:'Choose',q:"You see a classmate sitting alone at school. Remembering Jesus' love, what should you do?",ok:"Wonderful! Going to them first shows Jesus' love.",no:'What would Jesus do?'},
  {label:'Do it',q:"Write one thing you want to do this week to follow Jesus' love.",ph:'What I will do',examples:['Say hello first','Help a friend','Forgive my brother or sister'],ok:"Try it this week! We're cheering for you."},
  {label:'Finish the prayer',q:'Thank God for helping you learn who Jesus is, and finish the prayer.',parts:['Dear God, thank You for helping me know that Jesus is ',0,'. Help me to be like Jesus and live ',1,'. Amen.'],ok:'Amen! What a wonderful prayer.'}
 ]}
};

/* English parent guides (translated from the guide text the church provided) */
var PG_EN={
 week:{chip:'This Week at a Glance',title:"Let's Know Who Jesus Really Is!",sub:'Colossians — Who Is Jesus?',period:'Oct 19–25, 2026 · Devotional Guide for Parents',ref:'Colossians 1:13–20',desc:"This week's main message and theme",
  refs:[['Passage','Colossians 1:13–20'],['Further reading','Colossians 1–4'],['Memory verse','Colossians 1:15']],
  parts:[
   ['Why is it important to know Jesus rightly?',[
    'This week we reflect together on the letter Paul sent to the church in Colossae.',
    'The church in Colossae is believed to have begun when people heard the gospel through Epaphras. The believers trusted in Jesus, loved one another, and were growing in the gospel. But false teachings that shook their faith were also spreading in the church. Some people taught that, besides believing in Jesus, they also needed to keep special rules or rely on other spiritual beings.',
    'When Paul heard this news, he wrote a letter to the believers in Colossae. But Paul does not start by arguing against the false teaching. First, he clearly teaches who Jesus Christ is.',
    'Jesus is the image of the invisible God and the One who created all things. He existed before all things, and even now He holds all things together. He is also the head of the church, and through the cross He made peace between God and us.']],
   ['Why did Paul explain so much about Jesus?',[
    'Because he wanted the believers to know Jesus rightly and stand firm in Him. When we truly know who Jesus is, we can recognize false teaching. And above everything else, we can have faith that relies on Jesus.',
    'What children need to learn this week is not a list of facts about Jesus. What matters is helping them discover what knowing who Jesus is means for our faith and our lives.',
    'If Jesus is the head of the church, we should live by His Word. If Jesus saved us from sin and made peace between us and God, we should remember that love and live lives that love and forgive others.']]],
  three:['Jesus is the Son of God who saves us and who created all things.','When we know Jesus rightly, we can recognize false teaching and stand firm in faith.','People who believe in Jesus live by following His love.'],
  verse:['Colossians 1:15','He is the image of the invisible God, the firstborn of all creation.']},
 mon:{day:'Monday',name:'Open Hearts',title:'Who Is Jesus?',
  focus:'Discovering the reasons for both hardship and joy in the same scene',
  body:["On Monday, children look closely at the picture and think about Paul's situation. First, help them find things like the chains on Paul's hands, the soldier guarding him, and the window with bars. The goal is for them to understand that Paul could not go wherever he wanted, and to imagine how he might have felt.",
   'Next, have them look at the same picture again. Paul is writing a letter, and people who are listening to God’s Word have gathered around him. Even in a hard situation, Paul could still meet people and share the gospel.',
   'What matters here is not that the picture changed, but that the part the children are looking at changed.',
   'It is not wrong if children notice the hard parts first. Let them fully feel and understand the difficulty, and then guide them to look for what else is in the same situation.',
   "For the third question, encourage them to share their own ideas about what Paul was looking at that kept him from losing his joy. It's okay if they don't know the exact answer yet. Starting Tuesday, they will read the Bible and discover the reasons one by one."]},
 tue:{day:'Tuesday',name:'Find the Word',sub:'Finding Facts in the Word',title:'Find What the Bible Says',
  focus:'Confirming from the Bible the real reasons Paul was thankful and joyful',
  body:['On Tuesday, children connect what they imagined from the picture with the facts written in the Bible.',
   'In Philippians 1:3–5, Paul says that every time he remembers the believers in Philippi, he thanks God and prays with joy. Help children discover that Paul was not happy just because of good memories; he was thankful because the Philippian church had been part of the work of the gospel from the very beginning.',
   'Next, in verses 12–14, look at what happened after Paul was imprisoned. Many people, including the Roman soldiers, came to know that Paul was in prison for Christ, and other believers became even bolder in sharing God’s Word.',
   'Especially in the O/X question (No. 3) and the written question (No. 4), point out that Paul being in prison did not stop the gospel from being shared.',
   'When children look for answers in the Bible, read the verse to them again and wait for them to find the words that give the answer on their own.',
   'Paul was in prison, but the gospel kept on spreading. This is the important truth children should discover on Tuesday.']},
 wed:{day:'Wednesday',name:'Hidden Story',sub:'Discovering the Hidden Heart',title:'Why Did He Do That?',
  focus:'Discovering what Paul valued most',
  body:["On Wednesday, children look a little more deeply at Paul's heart through his words and actions in the Bible.",
   'Even though Paul was in prison, he cared more about the gospel being shared than about what was happening to him. Even though his situation did not get better, he rejoiced that more people were coming to know Jesus and that other believers were bravely sharing God’s Word.',
   "If children chose 'joyful' or 'thankful' to describe Paul's heart in the first question, take one more step and talk together about why he might have felt that way.",
   'Especially in the second and third questions, help them think separately about what Paul wanted and what made him rejoice.',
   "There is no need to explain that Paul didn't want freedom or that things weren't hard for him. Paul may have wanted to be free and comfortable too. But his letter shows a heart that rejoiced more in the gospel being shared than in his own comfort.",
   'In the last question, children choose the sentence that best describes Paul’s heart. Ask them to share briefly why they chose that sentence.',
   "This Wednesday, we hope children discover through Paul's heart that 'what I value most can change the reason for my joy.'"]},
 thu:{day:'Thursday',name:"God's Heart",sub:"Discovering God's Heart",title:"Getting to Know God's Heart!",
  focus:'Discovering God, who keeps working even in hard times',
  body:["On Thursday, we turn our attention from Paul's heart to what God was doing.",
   'Paul could no longer travel freely to different places to share the gospel as he had before. But God caused the gospel to be shared even in that situation. The Roman soldiers learned why Paul was in prison, and other believers boldly shared God’s Word.',
   "In the second matching activity, help children see specifically what Paul's imprisonment led to. Instead of looking only at what Paul could not do, it is important for them to discover what God was doing even in that situation.",
   "Also, in Philippians 1:6, Paul is confident that God, who began a good work among the believers in Philippi, will carry it on to completion. Paul's joy came from his faith that God is faithful.",
   'However, please be careful not to tell children that God will always turn every hardship into a good outcome. Even when we believe in God, hard situations can continue.',
   'What we are learning is that God does not abandon us in hard times, and that He keeps carrying out His good work.',
   "If children can say in one sentence who God is, they have reached the main goal of Thursday's devotion."]},
 fri:{day:'Friday',name:'Into My Life',sub:'Applying the Word to Life',title:'How Should I Live?',
  focus:'Looking at the same situation again and finding chances to show love',
  body:['On Friday, children connect what they saw in Paul this week with their own daily lives.',
   'In the first activity, they look at situations like not being able to play because a friend is sick, or having to stop doing something they want because Mom asked for help. Both are situations that can really upset children.',
   'But when they look at the same situation again, they discover that they can pray for their friend and send kind words, or show love by helping Mom.',
   'The point of this question is not to make children think that upsetting things are good. Instead, emphasize that even in an upsetting situation, there is something good they can do.',
   'In the second question, children think about telling a friend about their faith. Explaining to a friend why they believe in Jesus can feel embarrassing or hard. But encourage them to remember Paul and think of ways to share their faith with a little courage.',
   'In the third question, children look back on something that actually upset them or was hard for them this week. When your child shares a hard experience, first listen fully to their feelings. Then think together about whether there was something to be thankful for in that situation, or someone who helped them.',
   "It's okay if they can't find something to be thankful for right away. Not every hardship has to have a good side.",
   'This Friday, we hope children will move beyond looking only at hard situations and finish the week by discovering small chances to trust God and show love, even in the middle of them.']}
};

var EN={"모든 것을 지으신 예수님": "Jesus Made All Things", "요한복음 1:1-5": "John 1:1–5", "요한복음 1:3": "John 1:3", "별이 가득한 밤하늘 아래 빛나는 구유 속 아기 그림": "A glowing baby in a manger under a starry night sky with the moon and the earth", "야고보서 2:21-26": "James 2:21–26", "베드로전서 4:7-11": "1 Peter 4:7–11", "베드로후서 3:8-13": "2 Peter 3:8–13", "믿음은 행동으로 보여요!": "Faith Shows Through Actions!", "기도하고 뜨겁게 사랑해요": "Pray and Love Deeply", "다시 오실 예수님을 기다리며 거룩하게 살아요": "We Wait for Jesus and Live to Please God", "시계와 떠오르는 해, 기다리는 두 아이 그림": "A clock like a rising sun and two children waiting", "큰 하트와 불꽃, 서로 사랑하는 두 아이와 빵 그림": "A big heart with a flame, two children loving each other, and a loaf of bread", "웃는 큰 하트와 아기 양, 빵, 꽃 그림": "A big smiling heart with a little lamb, a loaf of bread and flowers", "한 구절씩 듣고, 기다렸다가 소리 내어 따라 읽어요": "Listen to one part, wait, then say it back out loud", "이제 따라 읽어요!": "Now you say it!", "잘 들어요": "Listen carefully", "다음 말씀": "Next part", "잘 보고 외워요! 곧 말씀이 사라져요": "Look carefully and remember! The verse will disappear soon", "다 외웠어요!": "I remembered it!", "말씀이 사라졌어요. 외운 말씀을 녹음해요!": "The verse is gone. Record what you remember!", "한 번만 다시 보기": "Peek one more time", "감사한 일 한 줄을 쓰면 꽃이 피어요!": "Write one thing you thank God for and a flower blooms!", "감사 꽃이 활짝 피었어요!": "Your thank-you flower is in bloom!", "쓰면 꽃이 피어요!": "Write and a flower will bloom!", "이번 주 감사 꽃밭": "This week's thank-you garden", "오늘 감사도 남겼어요!": "You wrote your thank-you too!", "오늘 하나님께 감사한 일 한 줄": "One thing I thank God for today", "예: 맛있는 밥을 먹게 해 주셔서 감사해요": "e.g. Thank You for yummy food", "건너뛰어도 괜찮아요. 감사 노트에서 나중에 써도 돼요": "It's okay to skip. You can write it later in Thank-You Notes.", "오늘 감사 노트가 비어 있어요": "Today's thank-you note is empty", "하나님께 감사한 일 한 줄만 써 볼까요?": "Want to write one thing you thank God for?", "손가락으로 좌우로 밀거나 화살표를 눌러 책장을 넘겨보세요!": "Swipe left or right, or tap the arrows to turn the page!", "말씀 암송을 완료했어요! 스티커를 받았어요!": "Great job memorizing God's Word! You earned a sticker!", "암송 별 {n}/5 · 스티커 모음에 쏙 들어갔어요": "Memory star {n}/5 · It's in your sticker collection", "암송 스티커": "Memory Verse Sticker", "감사 스티커": "Thank-You Sticker", "전체": "All", "말씀 암송": "Memorization", "암송": "Memory", "감사": "Thanks", "감사 노트를 쓰면": "for thank-you notes", "말씀 암송을 하면": "for memory practice", "감사 노트를 쓰고 말씀을 암송할 때마다 스티커가 모여요": "Collect stickers by writing thank-you notes and memorizing God's Word", "하나님께 감사한 마음과 말씀이 차곡차곡 모였어요": "Your thankful heart and God's Word are filling up your sticker book!", "감사 노트를 쓰거나 말씀을 암송하면 스티커를 받아요!": "Write a thank-you note or practice your memory verse to get a sticker!", "말씀 암송을 마치면 암송 스티커를 받아요!": "Finish a memory practice to get a memory verse sticker!", "감사 노트를 쓰면 감사 스티커를 받아요!": "Write a thank-you note to get a thank-you sticker!", "감사 노트 쓰기": "Write a note", "감사 {a} · 암송 {b}": "Thanks {a} · Memory {b}", "성경책 열기": "Open the Bible", "표지로 돌아가기": "Back to the cover", "이어서 읽기": "Continue Reading", "처음부터 읽기": "Start from the Beginning", "다시 읽기": "Read Again", "읽기 완료": "Finished", "이전 장": "Previous page", "다음 장": "Next page", "{n} / {t} 절": "Verse {n} of {t}", "책장 넘기는 소리 켜기": "Turn page sound on", "책장 넘기는 소리 끄기": "Turn page sound off", "이 쪽 소리로 듣기": "Listen to this page", "하나님의 말씀을 잘 읽었어요!": "Great job reading God's Word!", "이제 말씀을 함께 묵상해 볼까요?": "Are you ready to reflect on what you learned?", "묵상하러 가기": "Let's Reflect!", "처음부터 다시 읽기": "Read it again from the start", "{r} 이야기책 열기": "Open the {r} storybook", "무지개 아래에서 웃고 있는 성경책과 해님 그림": "A smiling Bible under a rainbow with a smiling sun", "다 썼어요": "Done", "꽃이 피었어요": "Flower bloomed", "새싹이에요": "Sprout", "감사 꽃 5송이가 모두 피었어요!": "All 5 thank-you flowers are blooming!", "{r} 말씀 보기": "Read {r}", "닫기": "Close", "오늘의 말씀": "Bible verse","바지 · 치마": "Pants & Skirts", "머리": "Hair", "신발": "Shoes", "모자 · 리본": "Hats & Bows", "얼굴": "Face", "액세서리": "Accessories", "새 바지와 치마": "New Pants & Skirts", "새 머리 모양": "New Hairstyles", "새 신발": "New Shoes", "새 액세서리": "New Accessories", "새 모자와 리본": "New Hats & Bows", "새 얼굴 꾸미기": "New Face Fun", "{s}를 받았어요! 스티커 모음에 쏙 들어갔어요": "You got a {s}! It's in your sticker collection.", "감사 노트를 쓰면 그날의 스티커를 받아요 · {n}개 남았어요": "Write a thank-you note to get that day's sticker · {n} to go", "{c} {n}개가 옷장에 들어왔어요. 골라서 입어 보세요": "{c}: {n} items are in your closet. Pick one to try on!", "내 캐릭터": "My character", "미리 보는 중": "Previewing", "내 스티커 모음": "My Sticker Collection", "전체 보기": "View All", "지금까지 모은 스티커 {n}개!": "You've collected {n} stickers!", "아직 모은 스티커가 없어요": "No stickers yet", "감사 노트를 쓰면 첫 스티커를 받아요!": "Write a thank-you note to get your first sticker!", "감사 노트 쓰러 가기": "Write a thank-you note", "감사 노트를 쓸 때마다 스티커가 모여요": "Every thank-you note adds a sticker", "하나님께 감사한 마음이 차곡차곡 모였어요": "Your thankful heart is filling up your sticker book!", "스티커 종류": "Sticker types", "모은 스티커 전체": "All my stickers", "이번 주 큐티를 5일 모두 마치면 열려요!": "Finish all 5 days of QT this week to unlock it!", "{d} 주의 선물로 열려요!": "Unlocks as the gift for the week of {d}!", "프로필": "Profile",
"#31 · 골로새서 1:13-20": "#31 · Colossians 1:13–20",
"#31 · 골로새서 1:13-20 · 가정에서 함께하는 묵상": "#31 · Colossians 1:13–20 · Devotions to share at home",
"#31 · 이번 주": "#31 · This Week",
", 미리 보는 중": ", previewing",
", 선물을 받았어요": ", gift received",
", 잠겨 있어요": ", locked",
"5일 큐티를 마치면 열려요!": "Finish 5 days of QT to unlock it!",
"{c} 펜": "{c} pen",
"{d} 부모 가이드": "{d} parent guide",
"{d} 손글씨 감사 노트": "{d} handwritten thank-you note",
"{d} 손글씨 감사 노트 쓰기": "Write {d} thank-you note by hand",
"{d} 손글씨 감사 노트 열기": "Open {d} handwritten thank-you note",
"{d} 축하 미리 보기": "Preview {d} celebration",
"{d} 큐티로 기록돼요": "Counts as the QT for {d}",
"{d}, 하나님께 감사한 일": "{d}: something I thank God for",
"{n} / 5 완료": "{n} / 5 done",
"{n} / 5일": "{n} / 5 days",
"{n} / {t} 문제": "{n} / {t} questions",
"{n}문제 남았어요": "{n} more to go",
"{n}일": "{n} days",
"{n}일째": "{n} days",
"{n}절을 읽고 있어요": "Reading verse {n}",
"{v}을 소리로 읽어 줘요 · 따라 읽어요": "Reads the {v} aloud · Read along!",
"■ 버튼을 누르면 멈춰요": "Tap ■ to stop",
"가": "A",
"가족과 함께": "Family day",
"감사 노트": "Thank-You Notes",
"개역개정": "Korean",
"계속 쓰기": "Keep writing",
"고른 날짜로 문제를 풀고, 다 풀면 그날에 기록돼요": "Answer the questions for the chosen day. When you finish, it's recorded on that day.",
"골로새서 1:13-20": "Colossians 1:13–20",
"골로새서 1:15": "Colossians 1:15",
"교회 가는 날": "Church day",
"그는 보이지 아니하는 하나님의 형상이시요 모든 피조물보다 먼저 나신 이시니": "He is the image of the invisible God, the firstborn of all creation.",
"글자 작게": "Smaller text",
"글자 크게": "Bigger text",
"금요일까지 {n}개 남았어요": "{n} more until Friday",
"꾸미러 가기": "Dress up",
"나의 큐티 달력": "My QT Calendar",
"나중에 고를게요": "I'll choose later",
"내 옷장": "My Closet",
"내 큐티 기록 보기": "See my QT record",
"내 프로필": "My Profile",
"내 프로필 보기": "View my profile",
"네, 모두 지울래요": "Yes, erase it all",
"눌러서 크게 써 보세요": "Tap to write big",
"다 읽었어요!": "I'm done reading!",
"다시 하기": "Redo",
"다음 달": "Next month",
"닫고 감사 노트로 돌아가기": "Close and go back to Thank-You Notes",
"달력에서 금요일 선물 받기": "Get your Friday gift on the calendar",
"답 쓰기": "Write your answer",
"도착했어요!": "It's here!",
"되돌리기": "Undo",
"뒤로": "Back",
"듣기 멈추기": "Stop listening",
"말씀 듣기": "Listen to the Bible",
"말씀 읽으러 가기": "Read the Bible",
"맞아요": "True",
"매일 말씀을 만나면 금요일에 선물이 열려요!": "Meet God's Word every day and your gift opens on Friday!",
"모두 지우기": "Clear page",
"모은 옷 {n}벌 · 언제든 다시 바꿔 입을 수 있어요": "{n} outfits collected · You can change anytime",
"묵상 초점": "Devotion focus",
"문제 다시 보기": "Look at the questions again",
"받았어요!": "Received!",
"밤하늘에 달님과 별이 있는 그림": "A night sky with the moon and stars",
"밤하늘이 밝은 해님의 나라로 바뀌는 그림": "A night sky changing into a bright, sunny kingdom",
"부모 가이드": "Parent Guide",
"부모 가이드 목록으로": "Back to Parent Guide list",
"부모 가이드 목록으로 돌아가기": "Back to the Parent Guide list",
"빈칸": "Blank",
"빈칸 {n}": "Blank {n}",
"빈칸을 누르면 지울 수 있어요": "Tap a blank to clear it",
"새 옷을 입었어요!": "New outfit on!",
"새 티셔츠 5벌이 옷장에 들어왔어요. 골라서 입어 보세요": "5 new T-shirts are in your closet. Pick one to try on!",
"선물 받기": "Get gift",
"선물을 받았어요": "Gift received",
"선물이 도착했어요!": "Your gift is here!",
"설정": "Settings",
"손글씨 감사 노트": "Handwritten Thank-You Note",
"손글씨 감사 노트를 저장했어요": "Your handwritten note is saved",
"손글씨 도구": "Handwriting tools",
"손글씨로 쓰기": "Write by hand",
"손글씨를 쓰는 곳": "Handwriting area",
"시연 · ": "Demo · ",
"시연 기록 초기화": "Reset demo records",
"시연용 · 이번 주 다른 요일의 큐티를 직접 풀어 보기": "For demos · Try another day's QT from this week",
"쓰는 방법": "How to write",
"쓴 내용을 저장할까요?": "Save what you wrote?",
"아니요": "No",
"아바타 꾸미기": "Dress Up My Avatar",
"아바타에게 새 티셔츠를 골라 주세요!": "Pick a new T-shirt for your avatar!",
"아이 묵상 화면 보기": "See your child's QT page",
"아직 안 함": "Not yet",
"아직 열리지 않았어요": "not open yet",
"아직 열리지 않았어요. 그날 만나요!": "It's not open yet. See you that day!",
"아직 오지 않은 날": "A day still to come",
"아침 해가 떠오르는 그림": "The morning sun rising",
"언어": "Language",
"언어 선택": "Choose language",
"여기에 하나님께 감사한 일을 써 보세요": "Write what you thank God for here",
"연속 큐티": "QT streak",
"예수님이 누구신지 바로 알아야 해요!": "Let's Know Who Jesus Really Is!",
"오늘": "Today",
"오늘 묵상 완료!": "Finish today's QT!",
"오늘, 큐티 하러 가기": "Today, go do your QT",
"오늘의 묵상으로 가기": "Go to today's QT",
"오늘의 진행": "Today's progress",
"옷을 눌러 미리 입어 보세요": "Tap an outfit to try it on",
"옷장 가기": "Closet",
"옷장에서 바꿔 입기": "Change clothes in my closet",
"옷장에서 언제든 바꿔 입을 수 있어요": "You can change clothes in your closet anytime",
"완료": "done",
"왼쪽 문장을 먼저 눌러요": "Tap a phrase on the left first",
"요일별 가이드": "Daily guides",
"요일별 축하 미리 보기": "Preview each day's celebration",
"월~금 큐티를 모두 마쳤어요": "You finished QT Monday to Friday",
"월~금 큐티를 모두 마치면 <b style=\"color:#3A2620\">금요일</b>에 선물이 열려요 · 이번 주 {n} / 5": "Finish QT Monday to Friday and your gift opens on <b style=\"color:#3A2620\">Friday</b> · This week {n} / 5",
"월~금 큐티를 모두 마치면 금요일에 선물이 열려요 · {n}일 남았어요": "Finish QT Monday to Friday and your gift opens on Friday · {n} days to go",
"이 기기에서는 소리로 읽기를 지원하지 않아요": "Read-aloud isn't available on this device",
"이 페이지를 모두 지울까요?": "Erase this whole page?",
"이걸로 입을래요!": "I'll wear this!",
"이번 달 완료": "Done this month",
"이번 주 가이드 보기": "See this week's guide",
"이번 주 말씀 · 골로새서 1:13-20": "This Week's Bible · Colossians 1:13–20",
"이번 주 말씀 읽으러 가기": "Go read this week's Bible passage",
"이번 주 말씀 한눈에 보기": "This Week at a Glance",
"이번 주 선물": "This week's gift",
"이번 주 선물을 받았어요!": "You got this week's gift!",
"이번 주 선물이 열렸어요!": "This week's gift is open!",
"이번 주 성경 읽기": "This Week's Bible Reading",
"이번 주 스티커 {n}개": "{n} stickers this week",
"이번 주 암송": "Memory verse",
"이번 주 암송 · 골로새서 1:15": "Memory verse · Colossians 1:15",
"이번 주 암송 구절": "This week's memory verse",
"이번 주 큐티": "This Week's QT",
"이번 주 큐티 완료": "This week's QT is complete",
"이번 주 큐티를 5일 모두 마쳤어요!": "You finished all 5 days of QT this week!",
"이번 주 큐티를 모두 마쳤어요. 선물 받기": "You finished this week's QT. Get your gift",
"이번 주 큐티를 모두 마쳤어요. 정말 멋져요!": "You finished all of this week's QT. Amazing!",
"이번 주, 아이들이 마음에 담을 세 가지": "This week, help your child hold on to these three things",
"이전 달": "Previous month",
"이제 오늘의 묵상 문제를 풀어 봐요": "Now try today's QT questions",
"이제 오른쪽에서 짝을 골라요": "Now choose its match on the right",
"입는 중": "Wearing",
"잘 읽었어요!": "Great reading!",
"잠겨 있어요": "Locked",
"저장": "Save",
"저장된 노트 있음": "Saved note",
"저장하고 닫기": "Save and close",
"저장하지 않고 닫기": "Close without saving",
"주요 메뉴": "Main menu",
"주일, 교회 가는 날": "Sunday, church day",
"지금 입고 있어요": "Wearing it now",
"지금 입은 옷": "Wearing now",
"지우개": "Eraser",
"큐티 달력": "QT Calendar",
"큐티 달력 보기": "See QT calendar",
"큐티 안 함": "No QT",
"큐티 완료": "QT done",
"키보드로 쓰기": "Type",
"토요일, 가족과 함께하는 날": "Saturday, family day",
"틀려요": "False",
"티셔츠 고르러 가기": "Choose a T-shirt",
"파란 하늘에 해님이 웃는 그림": "A smiling sun in a blue sky",
"펜": "Pen",
"프로필 그림 {n}": "Profile picture {n}",
"프로필 그림 바꾸기": "Change profile picture",
"프로필로 돌아가기": "Back to profile",
"하루 쉬어도 괜찮아요. 오늘 다시 말씀과 함께해요!": "It's okay to miss a day. Let's be with God's Word again today!",
"한 번 더 누르면 처음 상태로 돌아가요": "Tap once more to start over",
"한 주를 모두 마쳤어요!": "You finished the whole week!",
"함께": "Both",
"해냈어요!": "You did it!",
"햇님 아래 언덕에서 부모님과 아이가 함께 성경을 읽는 그림": "A parent and child reading the Bible together on a sunny hill",
"홈으로": "Home",
"홈": "Home",
"말씀": "Bible",
"새 티셔츠": "New T-shirts",
"티셔츠": "T-shirts",
"머리 모양 · 곧 열려요": "Hairstyles · Coming soon",
"액세서리 · 곧 열려요": "Accessories · Coming soon",
"신발 · 곧 열려요": "Shoes · Coming soon",
"갈색": "Brown",
"주황": "Orange",
"초록": "Green",
"보라": "Purple",
"분홍": "Pink"
};
var VERSES=[
 [13,'그가 우리를 흑암의 권세에서 건져내사 그의 사랑의 아들의 나라로 옮기셨으니','He has delivered us from the domain of darkness and transferred us to the kingdom of his beloved Son,'],
 [14,'그 아들 안에서 우리가 속량 곧 죄 사함을 얻었도다','in whom we have redemption, the forgiveness of sins.'],
 [15,'그는 보이지 아니하는 하나님의 형상이시요 모든 피조물보다 먼저 나신 이시니','He is the image of the invisible God, the firstborn of all creation.',1],
 [16,'만물이 그에게서 창조되되 하늘과 땅에서 보이는 것들과 보이지 않는 것들과 혹은 왕권들이나 주권들이나 통치자들이나 권세들이나 만물이 다 그로 말미암고 그를 위하여 창조되었고','For by him all things were created, in heaven and on earth, visible and invisible, whether thrones or dominions or rulers or authorities—all things were created through him and for him.'],
 [17,'또한 그가 만물보다 먼저 계시고 만물이 그 안에 함께 섰느니라','And he is before all things, and in him all things hold together.'],
 [18,'그는 몸인 교회의 머리시라 그가 근본이시요 죽은 자들 가운데서 먼저 나신 이시니 이는 친히 만물의 으뜸이 되려 하심이요','And he is the head of the body, the church. He is the beginning, the firstborn from the dead, that in everything he might be preeminent.'],
 [19,'아버지께서는 모든 충만으로 예수 안에 거하게 하시고','For in him all the fullness of God was pleased to dwell,'],
 [20,'그의 십자가의 피로 화평을 이루사 만물 곧 땅에 있는 것들이나 하늘에 있는 것들이 그로 말미암아 자기와 화목하게 되기를 기뻐하심이라','and through him to reconcile to himself all things, whether on earth or in heaven, making peace by the blood of his cross.']
];
var FACE='<ellipse cx="19.8" cy="27.6" rx="1.9" ry="2.3" fill="#3A2620"/><circle cx="19.2" cy="26.7" r=".85" fill="#fff"/><ellipse cx="28.2" cy="27.6" rx="1.9" ry="2.3" fill="#3A2620"/><circle cx="27.6" cy="26.7" r=".85" fill="#fff"/><ellipse cx="16.6" cy="31.6" rx="2.7" ry="1.8" fill="#F7A39A" opacity=".8"/><ellipse cx="31.4" cy="31.6" rx="2.7" ry="1.8" fill="#F7A39A" opacity=".8"/><path d="M22.2 31.6q1.8 1.9 3.6 0" fill="none" stroke="#B5523F" stroke-width="1.3" stroke-linecap="round"/>';
var AV={
 boy:[
  {bg:'#A9C66F',shirt:'#F8C548',skin:'#FBD9BF',back:'',front:'<path d="M13 25a11 11 0 0 1 22 0c-3-4-7-5.5-11-5.5S16 21 13 25z" fill="#5A3A2E"/><path d="M19.6 18.8l1.2-5.2 2.6 3.8 2.4-4.8 2.2 4.6 2-3 .6 4.6z" fill="#5A3A2E"/>'},
  {bg:'#C9BEF2',shirt:'#7FA44E',skin:'#F2C3A0',back:'',front:'<path d="M13 26c0-7 5-12 11-12s11 5 11 11c-4-1-8-3-10-6-3 4-7 6-12 7z" fill="#2E2420"/>'},
  {bg:'#F6B19A',shirt:'#9B8AE3',skin:'#FBD9BF',back:'',front:'<g fill="#7A4A2A"><circle cx="14.5" cy="22" r="4"/><circle cx="18.5" cy="17.5" r="4.5"/><circle cx="24" cy="15.5" r="5"/><circle cx="29.5" cy="17.5" r="4.5"/><circle cx="33.5" cy="22" r="4"/></g>'}
 ],
 girl:[
  {bg:'#F8C548',shirt:'#E8628F',skin:'#FBD9BF',back:'<path d="M11 27a13 13 0 0 1 26 0v6a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#5A3A2E"/>',front:'<path d="M13 24a11 11 0 0 1 22 0c-4-2-7-3-11-3s-7 1-11 3z" fill="#5A3A2E"/>'},
  {bg:'#DCE7C6',shirt:'#F8C548',skin:'#F2C3A0',back:'<circle cx="11" cy="24" r="5" fill="#3A2620"/><circle cx="37" cy="24" r="5" fill="#3A2620"/>',front:'<path d="M13 25a11 11 0 0 1 22 0c-3-3-7-4.5-11-4.5S16 22 13 25z" fill="#3A2620"/><circle cx="14.5" cy="20.5" r="1.8" fill="#F28C3A"/><circle cx="33.5" cy="20.5" r="1.8" fill="#F28C3A"/>'},
  {bg:'#C9BEF2',shirt:'#7FA44E',skin:'#FBD9BF',back:'<path d="M12 26a12 12 0 0 1 24 0v16H12z" fill="#8A5A3A"/>',front:'<path d="M13 24a11 11 0 0 1 22 0c-4-2-7-3-11-3s-7 1-11 3z" fill="#8A5A3A"/><path d="M31 15l-5-3.5v7zM31 15l5-3.5v7z" fill="#E8628F"/><circle cx="31" cy="15" r="1.6" fill="#C2456F"/>'}
 ]
};
/* Wardrobe and weekly rewards: add a Monday key (YYYY-M-D) to change a week's category */
var SHIRTS=[
 {id:'starter',name:'기본 티셔츠',pattern:'none'},
 {id:'mint',name:'초록 무지개',color:'#A9C66F',pattern:'rainbow'},
 {id:'star',name:'라벤더 별',color:'#B7A8EE',pattern:'star'},
 {id:'heart',name:'핑크 하트',color:'#F2A79E',pattern:'heart'},
 {id:'dots',name:'하늘 물방울',color:'#9CCBE8',pattern:'dots'},
 {id:'cross',name:'초코 십자가',color:'#7A5C4E',pattern:'cross'}
];
var PAT_AV={
 rainbow:'<path d="M12 48a12 12 0 0 1 24 0" fill="none" stroke="#FFFFFF" stroke-width="2"/><path d="M16 48a8 8 0 0 1 16 0" fill="none" stroke="#FFF1C9" stroke-width="2"/>',
 star:'<path d="m24 38.2 1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" fill="#FFFFFF"/>',
 heart:'<path d="M24 46.5s-4.5-2.7-4.5-5.6a2.4 2.4 0 0 1 4.5-1.2 2.4 2.4 0 0 1 4.5 1.2c0 2.9-4.5 5.6-4.5 5.6z" fill="#FFFFFF"/>',
 dots:'<g fill="#FFFFFF"><circle cx="15" cy="43" r="1.5"/><circle cx="21" cy="40" r="1.5"/><circle cx="27" cy="44" r="1.5"/><circle cx="33" cy="41" r="1.5"/><circle cx="24" cy="46.5" r="1.3"/></g>',
 cross:'<path d="M24 38v9M20.5 41h7" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>'
};
var PAT_TEE={
 rainbow:'<path d="M17 34a7 7 0 0 1 14 0" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M20.5 34a3.5 3.5 0 0 1 7 0" fill="none" stroke="#FFF1C9" stroke-width="2.2"/>',
 star:'<path d="m24 21.5 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#FFFFFF"/>',
 heart:'<path d="M24 34s-5.5-3.3-5.5-6.8a2.9 2.9 0 0 1 5.5-1.4 2.9 2.9 0 0 1 5.5 1.4c0 3.5-5.5 6.8-5.5 6.8z" fill="#FFFFFF"/>',
 dots:'<g fill="#FFFFFF"><circle cx="19" cy="24" r="1.8"/><circle cx="28" cy="23" r="1.8"/><circle cx="22" cy="30" r="1.8"/><circle cx="29" cy="31" r="1.8"/><circle cx="25" cy="36" r="1.8"/></g>',
 cross:'<path d="M24 21v13M19.5 25.5h9" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>'
};
var CEL={
 mon:{chip:'월요일 묵상 완료',title:'첫걸음 성공!',msg:'한 주를 말씀으로 시작했어요.<br>마음이 풍선처럼 두둥실 떠올라요!',bg:'#F6D6D1',fg:'#8A3A34'},
 tue:{chip:'화요일 묵상 완료',title:'펑펑! 축하해요!',msg:'말씀을 그대로 잘 찾았어요.<br>오늘을 위한 축하 불꽃놀이예요!',bg:'#FBEBB8',fg:'#6E5410'},
 wed:{chip:'수요일 묵상 완료',title:'반짝반짝 빛나요!',msg:'벌써 한 주의 절반을 왔어요.<br>말씀 안에서 별처럼 빛나요!',bg:'#E1DBF8',fg:'#4F4290'},
 thu:{chip:'목요일 묵상 완료',title:'마음에 꽃이 피었어요!',msg:'말씀 안에서 무럭무럭 자라고 있어요.<br>내일이면 한 주를 다 마쳐요!',bg:'#DCE7C6',fg:'#44572A'},
 fri:{chip:'금요일 묵상 완료',title:'한 주를 다 마쳤어요!',msg:'금요일까지 말씀과 함께했어요.<br>무지개처럼 멋진 한 주예요!',bg:'#FDE7D8',fg:'#9A4518'}
};

function chk(n,w){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="'+(w||4)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';}
/* Shared back button: views place an invisible placeholder; the real button is drawn once, fixed to the viewport */
function backBtn(a,v,label,st){return '<span class="backph" aria-hidden="true" data-ba="'+a+'" data-bv="'+(v||'')+'" data-bl="'+label+'"'+(st?' style="'+st+'"':'')+'></span>';}
function placeBack(){
 var host=document.getElementById('backfix'),app=document.getElementById('app');
 if(!host){host=document.createElement('div');host.id='backfix';document.body.insertBefore(host,app);}
 var ph=app.querySelector('.backph');
 if(!ph){host.innerHTML='';return;}
 var a=ph.getAttribute('data-ba'),v=ph.getAttribute('data-bv'),l=ph.getAttribute('data-bl');
 var b=host.firstChild;
 if(!b||b.getAttribute('data-a')!==a||(b.getAttribute('data-v')||'')!==v){host.innerHTML='<button class="icon-btn backbtn" type="button" data-a="'+a+'"'+(v?' data-v="'+v+'"':'')+' aria-label="'+l+'">'+back()+'</button>';b=host.firstChild;}
 else b.setAttribute('aria-label',l);
 var r=ph.getBoundingClientRect();
 b.style.left=Math.round(r.left)+'px';
 b.style.top='max('+Math.round(r.top+window.scrollY)+'px, calc(env(safe-area-inset-top, 0px) + 8px))';
}
window.addEventListener('resize',function(){placeBack();});
function back(){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A2620" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';}
function fwd(){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A2620" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';}
function arrow(c){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="'+(c||'#F8C548')+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';}
function lock(){return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';}
function star4(n,c,st){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" aria-hidden="true" style="'+(st||'')+'"><path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="'+c+'"/></svg>';}
function flower(n,petal,center,face){
 petal=petal||'#F8C548';center=center||'#FCD866';
 var f=face===false?'':'<path d="M17.5 22.5q2-2.4 4 0" fill="none" stroke="#3A2620" stroke-width="1.8" stroke-linecap="round"/><path d="M26.5 22.5q2-2.4 4 0" fill="none" stroke="#3A2620" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.5" cy="27" r="2.6" fill="#F2994A" opacity=".8"/><circle cx="32.5" cy="27" r="2.6" fill="#F2994A" opacity=".8"/><path d="M19.5 26.5h9a4.5 4.5 0 0 1-9 0z" fill="#5A2E22"/>';
 return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"><g fill="'+petal+'"><circle cx="38" cy="24" r="8.5"/><circle cx="33.9" cy="33.9" r="8.5"/><circle cx="24" cy="38" r="8.5"/><circle cx="14.1" cy="33.9" r="8.5"/><circle cx="10" cy="24" r="8.5"/><circle cx="14.1" cy="14.1" r="8.5"/><circle cx="24" cy="10" r="8.5"/><circle cx="33.9" cy="14.1" r="8.5"/></g><circle cx="24" cy="24" r="'+(face===false?12:14)+'" fill="'+center+'"/>'+f+'</svg>';
}
function church(n){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5v8M20.5 8.5h7" stroke="#D99A1E" stroke-width="2.4" stroke-linecap="round"/><path d="M12 25 24 14l12 11z" fill="#E0743A"/><rect x="15" y="24" width="18" height="15" fill="#FFFFFF"/><circle cx="24" cy="28.5" r="2.2" fill="#9B8AE3"/><path d="M21.5 39v-5a2.5 2.5 0 0 1 5 0v5z" fill="#7A5C4E"/><path d="M9 40h30" stroke="#8DB061" stroke-width="3" stroke-linecap="round"/></svg>';}
function family(n){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M27 10.6c-1-1.6-3.6-1-3.2 1 .3 1.3 3.2 3 3.2 3s2.9-1.7 3.2-3c.4-2-2.2-2.6-3.2-1z" fill="#E8628F"/><circle cx="18" cy="17" r="4.2" fill="#FBD9BF"/><path d="M13.8 16.4a4.2 4.2 0 0 1 8.4 0c-1.5-1.3-2.8-1.8-4.2-1.8s-2.7.5-4.2 1.8z" fill="#5A3A2E"/><rect x="13" y="22" width="10" height="12" rx="5" fill="#7FA44E"/><path d="M16 34v5M20 34v5" stroke="#5A3A2E" stroke-width="2.4" stroke-linecap="round"/><path d="M22.5 27.5q2.6 1.6 5 1.4" fill="none" stroke="#F2C3A0" stroke-width="2" stroke-linecap="round"/><circle cx="31" cy="24" r="3.4" fill="#FBD9BF"/><path d="M27.6 23.5a3.4 3.4 0 0 1 6.8 0c-1.2-1-2.3-1.4-3.4-1.4s-2.2.4-3.4 1.4z" fill="#3A2620"/><rect x="27.5" y="28.5" width="7" height="8" rx="3.5" fill="#F8C548"/><path d="M29.5 36.5v3M32.5 36.5v3" stroke="#5A3A2E" stroke-width="2" stroke-linecap="round"/></svg>';}
function sunScene(h){return '<svg width="100%" height="'+h+'" viewBox="0 0 290 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="display:block"><ellipse cx="40" cy="32" rx="22" ry="7" fill="#FFF1C9"/><ellipse cx="50" cy="27" rx="13" ry="8" fill="#FFF1C9"/><ellipse cx="248" cy="38" rx="20" ry="6" fill="#FFF1C9"/><g stroke="#F28C3A" stroke-width="3" stroke-linecap="round"><path d="M145 20v-8M107 58h-8M183 58h8M118 31l-6-6M172 31l6-6"/></g><circle cx="145" cy="58" r="26" fill="#F28C3A"/><circle cx="137" cy="55" r="2.6" fill="#3A2620"/><circle cx="153" cy="55" r="2.6" fill="#3A2620"/><circle cx="131" cy="62" r="3.6" fill="#F7A39A"/><circle cx="159" cy="62" r="3.6" fill="#F7A39A"/><path d="M140 63q5 5 10 0" fill="none" stroke="#3A2620" stroke-width="2" stroke-linecap="round"/><path d="M70 50q4-4 8 0q4-4 8 0M200 48q3-3 6 0q3-3 6 0" fill="none" stroke="#3A2620" stroke-width="1.5" stroke-linecap="round"/><path d="M0 92Q60 70 120 86T240 80T290 82V120H0z" fill="#A9C66F"/><path d="M0 106Q80 86 160 102T290 96V120H0z" fill="#7FA44E"/><path d="M14 114L27 60L40 114z" fill="#4F7A34"/><path d="M36 116L45 80L54 116z" fill="#5E8C3E"/><path d="M250 106L258 76L266 106z" fill="#4F7A34"/><path d="M264 108L270 88L276 108z" fill="#5E8C3E"/><circle cx="208" cy="102" r="8" fill="#5E8C3E"/><circle cx="220" cy="100" r="10" fill="#5E8C3E"/></svg>';}
function hills(h){return '<svg width="100%" height="'+h+'" viewBox="0 0 390 '+h+'" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0"><ellipse cx="300" cy="38" rx="26" ry="8" fill="#F4F8EA"/><ellipse cx="312" cy="32" rx="15" ry="9" fill="#F4F8EA"/><ellipse cx="70" cy="52" rx="20" ry="6" fill="#F4F8EA"/><path d="M0 '+(h-40)+'Q90 '+(h-78)+' 190 '+(h-50)+'T390 '+(h-62)+'V'+h+'H0z" fill="#B8D48E"/><path d="M0 '+(h-18)+'Q110 '+(h-42)+' 230 '+(h-24)+'T390 '+(h-30)+'V'+h+'H0z" fill="#9CC069"/></svg>';}

function gKey(d){var m=new Date(d);m.setDate(d.getDate()-((d.getDay()+6)%7));return dkey(m)+'-'+CODE[d.getDay()];}
function gKeyOf(k){var q=k.split('-');return gKey(new Date(+q[0],+q[1]-1,+q[2]));}
function dkey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate());}
function week(){var t=today(),v=viewDate(),m=new Date(v);m.setDate(v.getDate()-((v.getDay()+6)%7));var a=[];for(var i=0;i<7;i++){var d=new Date(m);d.setDate(m.getDate()+i);a.push({date:d,wd:d.getDay(),key:dkey(d)});}return {t:t,days:a,wk:a[0].key};}
function isWeekday(d){var w=d.getDay();return w>=1&&w<=5;}
function defaults(){
 /* No sample records: the calendar shows only real QT completions */
 return {onboarded:false,lang:'ko',gender:'boy',avatar:1,days:{},notes:{},unlocked:['starter'],equipped:'starter',claimed:{},answers:{},ink:{},noteMode:{},outfit:{},stickers:{},memory:{},qink:{}};
}
var S=defaults();S.lang=prefLang();
var view='loading';
var ui={ob:1,tr:S.lang==='en'?'en':'ko',big:false,read:false,playing:0,q:{shown:false,v:[]},cel:null,reward:false,preview:null,calOff:0,toast:'',resetArm:false,qDate:null,justDone:'',giftOpen:false};

function curAv(){return (AV[S.gender]||AV.boy)[(S.avatar||1)-1]||AV.boy[0];}
function shirt(id){for(var i=0;i<SHIRTS.length;i++)if(SHIRTS[i].id===id)return SHIRTS[i];return SHIRTS[0];}
function shirtColor(it){return it.id==='starter'?curAv().shirt:it.color;}
function avatar(n,shirtId,gender,idx){
 var av=gender?AV[gender][idx-1]:curAv();
 var it=shirt(shirtId||S.equipped);
 var col=gender?av.shirt:shirtColor(it);
 var pat=gender?'':(PAT_AV[it.pattern]||'');
 var hp=gender?null:headParts(av,outfit(),S.gender,S.avatar||1);
 return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="'+av.bg+'"/>'+(hp?hp.back:av.back)+'<path d="M8 48a16 16 0 0 1 32 0z" fill="'+col+'"/>'+pat+(hp?hp.head:'<circle cx="24" cy="26" r="11" fill="'+av.skin+'"/>'+av.front+FACE)+'</svg>';
}
function tee(n,id){var it=shirt(id);return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M17 9 8 14l4 8 4-2v20h16V20l4 2 4-8-9-5c-1 3-3.5 4.5-7 4.5S18 12 17 9z" fill="'+shirtColor(it)+'"/>'+(PAT_TEE[it.pattern]||'')+'</svg>';}
function weekDone(){var W=week();return W.days.filter(function(d){return d.wd>=1&&d.wd<=5&&S.days[d.key];}).length;}
function mondayOf(d){var m=new Date(d);m.setDate(d.getDate()-((d.getDay()+6)%7));return m;}
function fullWeek(mon){for(var i=0;i<5;i++){var d=new Date(mon);d.setDate(mon.getDate()+i);if(!S.days[dkey(d)])return false;}return true;}
/* gift state for the week starting at mon: 'locked' | 'ready' | 'claimed' */
function giftState(mon){var k=dkey(mon);if(S.claimed[k])return 'claimed';return fullWeek(mon)?'ready':'locked';}
function claimGift(wk){
 var p=wk.split('-'),mon=new Date(+p[0],+p[1]-1,+p[2]);
 if(giftState(mon)!=='ready')return;
 /* the Friday gift is ONE item: the child picks it from this week's category, then confirms */
 ui.giftPick=wk;ui.gsel={};ui.giftOpen=false;ui.cat=reward(wk).category;ui.preview=null;
 go('profile');
}
function giftSel(id){
 if(!ui.giftPick||reward(ui.giftPick).items.indexOf(id)<0)return;
 var sl=slotOfItem(id);if(!sl)return;ui.gsel=ui.gsel||{};ui.gsel[sl]=id;ui.cat=sl;ui.preview=id;keepRender();
}
function giftConfirm(){
 var wk=ui.giftPick,gs=ui.gsel||{};if(!wk)return;
 var r=reward(wk),p=wk.split('-'),mon=new Date(+p[0],+p[1]-1,+p[2]);
 if(giftState(mon)!=='ready'||!r.cats.length||!r.cats.every(function(c){return gs[c.slot]&&c.items.indexOf(gs[c.slot])>=0;}))return;
 S.claimed[wk]=true;r.cats.forEach(function(c){if(S.unlocked.indexOf(gs[c.slot])<0)S.unlocked.push(gs[c.slot]);});
 save();
 ui.giftPick=null;ui.giftOpen=true;ui.cat=r.cats[0].slot;ui.preview=gs[r.cats[0].slot];ui.gsel={};
 keepRender();
}
function giftSvg(n,st){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true" style="'+(st||'')+'"><ellipse cx="18" cy="12" rx="7" ry="5" fill="#F8C548" transform="rotate(-25 18 12)"/><ellipse cx="30" cy="12" rx="7" ry="5" fill="#F8C548" transform="rotate(25 30 12)"/><rect x="8" y="22" width="32" height="20" rx="4" fill="#B7A8EE"/><rect x="6" y="15" width="36" height="9" rx="4" fill="#9B8AE3"/><rect x="21" y="15" width="6" height="27" fill="#F8C548"/><circle cx="24" cy="15" r="3.5" fill="#E0A82E"/></svg>';}
var toastTimer=0;
function toast(m){ui.toast=m;renderLayer();clearTimeout(toastTimer);toastTimer=setTimeout(function(){ui.toast='';renderLayer();},2200);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

var V={};
/* first-time outfit: one tee and one bottom from the first two weeks' gifts become the starting clothes */
function starterOpts(){var o={shirt:[],bottom:[]};reward('2026-10-19').cats.forEach(function(c){if(c.slot==='shirt')o.shirt=c.items;});reward('2026-10-26').cats.forEach(function(c){if(c.slot==='bottom')o.bottom=c.items;});return o;}
function ensureStarter(){var so=starterOpts();ui.starter=ui.starter||{};['shirt','bottom'].forEach(function(k){if(so[k].indexOf(ui.starter[k])<0)ui.starter[k]=so[k][0];});}
V.onboard=function(){
 var en=S.lang==='en';
 var T=en?{hello:'Welcome!',sub:'Little ones QT · Daily Devotion',q:'Which language do you like?',next:'Next',pick:'Pick your look',pickSub:'Choose a profile picture you like',boy:'Boy',girl:'Girl',hint:'You can change it anytime',start:"Let's go",outfit:'Pick your first outfit',outfitSub:'These are your starting clothes. You will get more as gifts!',topQ:'Pick a top',botQb:'Pick pants',botQg:'Pick pants or a skirt',outHint:'You can change clothes anytime in My Profile'}:{hello:'환영해요!',sub:'리틀원스묵상 · 매일 묵상',q:'어떤 언어로 볼까요?',next:'다음',pick:'나를 골라 주세요',pickSub:'마음에 드는 프로필 그림을 선택해요',boy:'남자아이',girl:'여자아이',hint:'나중에 언제든 바꿀 수 있어요',start:'시작하기',outfit:'처음 입을 옷을 골라요',outfitSub:'이 옷이 내 기본 옷이에요. 나머지는 선물로 받아요!',topQ:'티셔츠를 하나 골라요',botQb:'바지를 하나 골라요',botQg:'바지나 치마를 하나 골라요',outHint:'옷은 프로필에서 언제든 바꿔 입을 수 있어요'};
 var tot=ui.obRe?2:3,bars='';for(var bi=1;bi<=tot;bi++)bars+='<div style="height:8px;border-radius:4px;background:'+(ui.ob>=bi?'#E0A82E':'#E4DDD3')+'"></div>';
 var h='<div class="row" style="margin-bottom:6px">'+(ui.ob>=2?backBtn('obBack','',t('뒤로'),''):'')+'<div style="flex:1;display:grid;grid-template-columns:repeat('+tot+',1fr);gap:6px">'+bars+'</div><span class="meta" style="font-weight:700">'+ui.ob+' / '+tot+'</span></div>';
 if(ui.ob===1){
  var card=function(code,big,label,sub,tbg,tfg){var on=S.lang===code;return '<button type="button" data-a="lang" data-v="'+code+'" aria-pressed="'+on+'" style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:18px 10px;border-radius:24px;border:3px solid '+(on?'#4A2C25':'#FFFFFF')+';background:'+(on?'#FBEBB8':'#FFFFFF')+'"><span style="width:52px;height:52px;border-radius:26px;background:'+tbg+';display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:26px;color:'+tfg+'">'+big+'</span><span class="disp" style="font-size:20px">'+label+'</span><span class="meta">'+sub+'</span></button>';};
  h+='<div class="stack"><div style="margin-top:8px;border-radius:28px;background:#F8C548;overflow:hidden;height:190px;display:flex;align-items:flex-end">'+sunScene(150)+'</div>'+
  '<div style="text-align:center"><h1 class="disp" style="font-size:30px">'+T.hello+'</h1><div class="meta" style="font-size:14px">'+T.sub+'</div></div>'+
  '<div class="disp" style="font-size:19px">'+T.q+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'+card('ko','가','한국어','Korean','#F6D6D1','#A3423C')+card('en','A','English',isEn()?'':'영어','#E1DBF8','#5B4A9E')+'</div>'+
  '<button class="btn dark" type="button" data-a="obNext">'+T.next+'</button></div>';
 }else if(ui.ob===3){
  ensureStarter();var so=starterOpts(),st=ui.starter;
  var sec=function(slot,title){var g='';so[slot].forEach(function(id){var on=st[slot]===id;g+='<button type="button" class="tile'+(on?' sel':'')+'" data-a="obPick" data-v="'+slot+':'+id+'" aria-pressed="'+on+'">'+itemThumb(slot,id,62)+'<span style="text-align:center;line-height:1.3">'+itemName(slot,id)+'</span></button>';});return '<div class="disp" style="font-size:18px">'+title+'</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">'+g+'</div>';};
  h+='<div class="stack" style="margin-top:10px"><div style="text-align:center"><h1 class="disp" style="font-size:28px">'+T.outfit+'</h1><div class="meta" style="font-size:14px">'+T.outfitSub+'</div></div><div style="display:flex;justify-content:center">'+avatarBody(110,Object.assign(defOutfit(),{shirt:st.shirt,bottom:st.bottom}))+'</div>'+sec('shirt',T.topQ)+sec('bottom',S.gender==='girl'?T.botQg:T.botQb)+'<div class="meta" style="text-align:center;font-size:13px">'+T.outHint+'</div><button class="btn dark" type="button" data-a="start">'+T.start+arrow()+'</button></div>';
 }else{
  var tab=function(g,l){var on=S.gender===g;return '<button type="button" data-a="gender" data-v="'+g+'" aria-pressed="'+on+'" style="height:44px;border:0;border-radius:22px;font-family:var(--display);font-size:17px;background:'+(on?'#4A2C25':'transparent')+';color:'+(on?'#FFFFFF':'#5E514A')+'">'+l+'</button>';};
  var avs='';for(var i=1;i<=3;i++){var on=S.avatar===i;avs+='<button type="button" data-a="pickAv" data-v="'+i+'" aria-label="'+t('프로필 그림 {n}',{n:i})+'" aria-pressed="'+on+'" style="width:100%;max-width:110px;aspect-ratio:1;padding:0;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;border:4px solid '+(on?'#4A2C25':'#FFFFFF')+';background:#FFFFFF;box-shadow:0 6px 14px rgba(74,44,37,'+(on?.22:.08)+')">'+avatar(110,null,S.gender,i)+'</button>';}
  h+='<div class="stack" style="margin-top:14px"><div style="text-align:center"><h1 class="disp" style="font-size:30px">'+T.pick+'</h1><div class="meta" style="font-size:14px">'+T.pickSub+'</div></div>'+
  '<div style="padding:5px;border-radius:26px;background:#E8E2D8;display:grid;grid-template-columns:1fr 1fr;gap:4px">'+tab('boy',T.boy)+tab('girl',T.girl)+'</div>'+
  '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;justify-items:center">'+avs+'</div>'+
  '<div class="meta" style="text-align:center;font-size:13px">'+T.hint+'</div><button class="btn dark" type="button" data-a="start">'+(ui.obRe?T.start:T.next)+arrow()+'</button></div>';
 }
 return h;
};
/* ---- time of day: morning 5:00–11:59, afternoon 12:00–17:59, evening 18:00–4:59 ---- */
var GREET={
 morning:{t:'좋은 아침이에요.',s:'오늘도 하나님 말씀과 함께 하루를 시작해요.'},
 afternoon:{t:'즐거운 오후예요.',s:'잠시 멈추고 하나님 말씀에 귀 기울여 볼까요?'},
 evening:{t:'편안한 저녁이에요.',s:'오늘 하루를 돌아보며 하나님과 이야기해요.'}
};
function period(){var h=new Date().getHours();return h>=5&&h<12?'morning':h>=12&&h<18?'afternoon':'evening';}
function hillsTOD(back,front){return '<path d="M0 112Q70 90 150 106T300 98T350 100V150H0z" fill="'+back+'"/><path d="M0 126Q90 108 190 124T350 118V150H0z" fill="'+front+'"/><path d="M18 134L30 86L42 134z" fill="#4F7A34"/><path d="M40 136L48 104L56 136z" fill="#5E8C3E"/><path d="M304 126L312 98L320 126z" fill="#4F7A34"/><path d="M318 128L324 108L330 128z" fill="#5E8C3E"/>';}
function todArt(p){
 if(p==='morning')return '<svg width="100%" height="150" viewBox="0 0 350 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+t('아침 해가 떠오르는 그림')+'"><rect width="350" height="150" fill="#FDE6CC"/><ellipse cx="175" cy="112" rx="120" ry="60" fill="#FCD9B0"/><g stroke="#F28C3A" stroke-width="3" stroke-linecap="round"><path d="M175 62v-12M137 78l-8-7M213 78l8-7M121 104h-12M229 104h12"/></g><circle cx="175" cy="110" r="32" fill="#F6A15A"/><circle cx="166" cy="104" r="2.8" fill="#3A2620"/><circle cx="184" cy="104" r="2.8" fill="#3A2620"/><circle cx="159" cy="111" r="4" fill="#F7A39A"/><circle cx="191" cy="111" r="4" fill="#F7A39A"/><path d="M169 112q6 6 12 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="62" cy="40" rx="24" ry="8" fill="#FFFFFF" opacity=".9"/><ellipse cx="74" cy="34" rx="14" ry="9" fill="#FFFFFF" opacity=".9"/><ellipse cx="282" cy="52" rx="22" ry="7" fill="#FFFFFF" opacity=".9"/><path d="M96 70q4-4 8 0q4-4 8 0" fill="none" stroke="#3A2620" stroke-width="1.5" stroke-linecap="round"/>'+hillsTOD('#A9C66F','#7FA44E')+'</svg>';
 if(p==='afternoon')return '<svg width="100%" height="150" viewBox="0 0 350 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+t('파란 하늘에 해님이 웃는 그림')+'"><rect width="350" height="150" fill="#D6ECF5"/><g stroke="#F2B33A" stroke-width="3.5" stroke-linecap="round"><path d="M270 12v-8M236 48h-10M304 48h10M246 24l-7-7M294 24l7-7M246 72l-7 7M294 72l7 7"/></g><circle cx="270" cy="48" r="26" fill="#F8C548"/><circle cx="262" cy="45" r="2.6" fill="#3A2620"/><circle cx="278" cy="45" r="2.6" fill="#3A2620"/><circle cx="256" cy="52" r="3.6" fill="#F7A39A"/><circle cx="284" cy="52" r="3.6" fill="#F7A39A"/><path d="M264 54q6 6 12 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="80" cy="46" rx="34" ry="12" fill="#FFFFFF"/><ellipse cx="98" cy="36" rx="20" ry="14" fill="#FFFFFF"/><ellipse cx="66" cy="38" rx="14" ry="10" fill="#FFFFFF"/><ellipse cx="178" cy="70" rx="22" ry="7" fill="#FFFFFF"/><path d="M150 34q4-4 8 0q4-4 8 0M196 46q3-3 6 0q3-3 6 0" fill="none" stroke="#3A2620" stroke-width="1.5" stroke-linecap="round"/>'+hillsTOD('#A9C66F','#7FA44E')+'</svg>';
 return '<svg width="100%" height="150" viewBox="0 0 350 150" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+t('밤하늘에 달님과 별이 있는 그림')+'"><rect width="350" height="150" fill="#7C74B8"/><g fill="#FFF6D6"><path d="m40 30 1.6 3.8 3.8 1.6-3.8 1.6L40 40.8l-1.6-3.8-3.8-1.6 3.8-1.6z" style="animation:twinkle 2.2s ease-in-out infinite"/><path d="m300 26 1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" style="animation:twinkle 1.8s ease-in-out .5s infinite"/><path d="m250 70 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" style="animation:twinkle 2.6s ease-in-out .9s infinite"/><circle cx="196" cy="34" r="1.8"/><circle cx="330" cy="64" r="1.6"/><circle cx="70" cy="76" r="1.6"/><circle cx="150" cy="58" r="1.4"/></g><circle cx="120" cy="58" r="30" fill="#FFF1C9"/><circle cx="135" cy="48" r="26" fill="#7C74B8"/><path d="M101 58q3-3 6 0" fill="none" stroke="#3A2620" stroke-width="2" stroke-linecap="round"/><circle cx="104" cy="66" r="3.4" fill="#F7A39A"/><path d="M104 74q5 3 9 0" fill="none" stroke="#3A2620" stroke-width="2" stroke-linecap="round"/><ellipse cx="236" cy="40" rx="24" ry="7" fill="#9C95CC"/>'+hillsTOD('#7FA44E','#5E8C3E')+'<rect x="268" y="108" width="22" height="16" rx="2" fill="#F3E3C3"/><path d="M265 110 279 98l14 12z" fill="#E0743A"/><rect x="276" y="112" width="6" height="6" rx="1" fill="#F8C548"/></svg>';
}
V.home=function(){
 var W=week(),td=W.t,p=period(),g=greet(p);
 var cards='';
 W.days.filter(function(d){return d.wd>=1&&d.wd<=5;}).forEach(function(d){
  var L=lessonL(CODE[d.wd]),isT=d.date.getTime()===td.getTime(),done=!!S.days[d.key],fut=d.date>td,lk=fut&&!adminPreview();
  var circle=done?'<span class="dc-circle done">'+flower(34)+'<span class="badge">'+chk(11)+'</span></span>':'<span class="dc-circle'+(isT?' today':'')+'">'+d.date.getDate()+(lk?'<span class="badge lockb">'+lock()+'</span>':'')+'</span>';
  cards+='<button type="button" class="daycard'+(isT?' today':'')+(fut?' future':'')+'" data-a="lesson" data-v="'+d.key+'" style="background:'+L.color+'" aria-label="'+mdFull(d.date)+', '+L.name+', '+L.title+(done?', '+t('완료'):isT?', '+t('오늘'):fut?', '+t('아직 열리지 않았어요'):'')+'"><span class="dc-day" style="color:'+L.ink+'">'+(isT?t('오늘'):dayL(d.wd))+'</span>'+circle+'<span class="dc-title">'+L.name+'</span></button>';
 });
 var v1=verseT(0);
 return '<div class="stack" style="gap:16px">'+
 '<div class="between" style="align-items:center;padding-top:2px"><div class="meta" style="font-weight:500">'+t('Little ones QT')+' · '+wkLabel()+'</div>'+langToggle()+'</div><div class="row" style="justify-content:space-between;align-items:flex-start;margin-top:-8px"><div style="min-width:0"><h1 class="disp h1" id="greet" style="margin-top:2px">'+g.t+'</h1><div id="greetsub" style="font-size:14px;color:#5E514A;margin-top:4px">'+g.s+'</div></div><button type="button" data-a="go" data-v="profile" aria-label="'+t('내 프로필 보기')+'" style="width:54px;height:54px;flex-shrink:0;padding:0;border-radius:27px;overflow:hidden;border:3px solid #FFFFFF;box-shadow:0 4px 10px rgba(74,44,37,.12);display:flex">'+avatar(48)+'</button></div>'+
 wkSwitch()+'<div><div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="meta" style="font-size:13px;font-weight:700">'+weekRange(W)+' · '+t('{n} / 5 완료',{n:weekDone()})+'</span><button type="button" data-a="go" data-v="calendar" class="chip" style="border:0;background:#FFFFFF;padding:7px 12px;font-size:13px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>'+t('큐티 달력')+'</button></div><div class="daygrid">'+cards+'</div></div>'+
 thHomeCard()+'<button type="button" data-a="go" data-v="bible" class="versecard" aria-label="'+wkTxt('go')+'"><div class="todwrap">'+['morning','afternoon','evening'].map(function(x){return '<div class="tod'+(x===p?' on':'')+'" data-tod="'+x+'">'+todArt(x)+'</div>';}).join('')+'</div>'+
 '<div style="padding:16px 18px 18px;display:flex;flex-direction:column;gap:6px;text-align:left"><span class="chip" style="align-self:flex-start;background:#FBEBB8;color:#6E5410">'+wkTxt('word')+' · '+pk('ref')+'</span><div class="disp" style="font-size:22px;line-height:1.3">'+esc(pk('title'))+'</div>'+(isEn()?'':'<div style="font-size:12px;color:#75685F">'+esc(CUR.titleEn)+'</div>')+'<div style="font-size:15px;line-height:1.7;color:#4A3730;margin-top:4px"><b style="color:#C7792E">'+VERSES[0][0]+'</b> '+v1+' …</div><span style="margin-top:6px;align-self:flex-start;display:flex;align-items:center;gap:6px;padding:9px 16px;border-radius:20px;background:#4A2C25;color:#FFFFFF;font-family:var(--display);font-size:16px">'+t('말씀 읽으러 가기')+''+arrow()+'</span></div></button>'+
 '<div class="memcard"><svg width="64" height="40" viewBox="0 0 70 40" aria-hidden="true" style="position:absolute;right:16px;top:-18px"><path d="M35 39V22" stroke="#5E8C3E" stroke-width="3" stroke-linecap="round"/><path d="M35 24C35 15 28 11 20 11c0 8 6 13 15 13z" fill="#7FA44E"/><path d="M35 21c0-8 6-12 14-12 0 8-6 12-14 12z" fill="#A9C66F"/></svg><div class="row" style="gap:10px"><span class="icon-btn" style="width:40px;height:40px">'+star4(20,'#9B8AE3')+'</span><div><div style="font-size:12px;font-weight:700;color:#5B4A9E">'+wkTxt('mem')+'</div><div style="font-size:13px;font-weight:700;color:#3A2620">'+pk('memRef')+'</div></div></div><div class="disp" style="font-size:21px;line-height:1.55;margin-top:10px">'+pk('mem')+'</div>'+(isEn()?'':'<div style="font-size:13px;line-height:1.6;color:#5D5480;margin-top:6px">'+CUR.memEn+' ('+CUR.memRefEn+')</div>')+memHomeRow()+'</div>'+
 '</div>';
};
/* keep greeting and illustration in step with the clock while the app stays open */
setInterval(function(){
 if(view!=='home')return;var p=period(),g=greet(p),el=document.getElementById('greet');
 if(el&&el.textContent!==g.t){el.textContent=g.t;var s2=document.getElementById('greetsub');if(s2)s2.textContent=g.s;}
 [].forEach.call(document.querySelectorAll('.tod'),function(n){n.classList.toggle('on',n.getAttribute('data-tod')===p);});
},30000);
V.bible=function(){
 if(!ui.bk)ui.bk={open:false,p:1};
 var vs='';VERSES.forEach(function(v){var main=(ui.tr==='en'||(ui.tr==='both'&&isEn()))?v[2]:v[1];vs+='<div class="verse'+(ui.playing===v[0]?' now':'')+'"><span class="vn'+(ui.playing===v[0]?' now':'')+'">'+v[0]+'</span><div style="min-width:0;flex:1"><div class="vt'+(ui.playing===v[0]?' now':'')+'">'+vWords(main)+'</div>'+(ui.tr==='both'?'<div class="vsub">'+(isEn()?v[1]:v[2])+'</div>':'')+(v[3]?'<span class="chip" style="margin-top:6px;background:#E1DBF8;color:#5B4A9E;font-size:11px">'+star4(12,'#9B8AE3')+''+t('이번 주 암송 구절')+'</span>':'')+'</div></div>';});
 var seg=function(c,l){return '<button type="button" data-a="tr" data-v="'+c+'" aria-pressed="'+(ui.tr===c)+'" class="'+(ui.tr===c?'on':'')+'">'+l+'</button>';};
 var tts=('speechSynthesis' in window);
 var side='max(16px,env(safe-area-inset-left,0px))';
 return bkBgDeco()+'<div class="stack" style="position:relative;z-index:1">'+
 '<div class="row" style="align-items:flex-start;padding-top:2px;max-width:940px;width:100%;margin:0 auto">'+(ui.bk.open?backBtn('bkClose','',t('표지로 돌아가기'),''):'')+'<div style="min-width:0"><span class="chip" style="background:#FFFFFF;color:#75685F">'+wkLabel()+' · '+wkWord()+'</span>'+wkBackChip()+'<h1 class="disp" style="font-size:27px;margin-top:6px">'+wkTxt('bible')+'</h1><div class="row" style="gap:6px;font-size:15px;font-weight:700;color:#A8521F"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C7792E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 1-2-2z"/><path d="M13 3h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-5z"/></svg>'+pk('ref')+'</div></div><span class="bk-hdoodle">'+bkCanArt(92)+'</span></div>'+
 '<div id="bkarea">'+bkArea()+'</div>'+
 '<div class="row" style="align-items:flex-start;padding:16px;border-radius:24px;background:#E1DBF8"><span class="icon-btn">'+star4(22,'#9B8AE3')+'</span><div><div style="font-size:12px;font-weight:700;color:#5B4A9E">'+wkTxt('memShort')+' · '+pk('memRef')+'</div><div class="disp" style="font-size:18px;line-height:1.5">'+pk('mem')+'</div></div></div>'+
 '</div>';
};
/* ===================== Weekly Bible storybook (말씀 읽기) =====================
   The weekly passage opens as an illustrated book: cover -> one verse per page -> an ending page that leads to the QT.
   BOOK describes this lesson's passage (#31). A new lesson changes BOOK (id, title, reference, verses) and adds its
   own cover picture to BOOK_ART. Progress is kept per week (the week's Monday key):
     S.bible[wk]     = {id, p}  current page (1..N = verses, N+1 = ending page)
     S.bibleDone[wk] = true     once the ending page is reached (add-only)
     S.flipSound     = false    when the page sound is turned off
   All three are saved to the child's account and sync between devices like the rest of the progress. */
var BOOK={id:'col-1-13-20',no:31,ch:1,book:['골로새서','Colossians'],title:'예수님이 누구신지 바로 알아야 해요!',ref:'골로새서 1:13-20',verses:VERSES,art:'cuteBible'};
var BOOK_ART={
 /* a smiling Bible with a little cross, under a rainbow, with a smiling sun, a sleepy cloud and sticker-style hearts, stars and flowers.
    Every shape gets a white sticker outline (drawn first, thicker) and a soft shadow, like a sheet of cute stickers. */
 cuteBible:function(){
  var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
  var heart=function(x,y,s,c){return O('<path d="M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
  var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
  var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
  var fl=function(x,y,r,c){var h='';for(var i=0;i<5;i++){var a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
  var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
  var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
  return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('무지개 아래에서 웃고 있는 성경책과 해님 그림')+'">'+
  /* rainbow */
  '<g fill="none" stroke-linecap="round"><path d="M60 168a90 90 0 0 1 180 0" stroke="#FFFFFF" stroke-width="44"/><path d="M68 168a82 82 0 0 1 164 0" stroke="#F7B8B0" stroke-width="12"/><path d="M80 168a70 70 0 0 1 140 0" stroke="#FBE3A0" stroke-width="12"/><path d="M92 168a58 58 0 0 1 116 0" stroke="#C6E2B0" stroke-width="12"/></g>'+
  cloud(70,170,1.05)+cloud(232,170,1.05)+
  /* sun */
  '<g stroke-linecap="round"><g stroke="#FFFFFF" stroke-width="10"><path d="M44 12v-6M44 82v6M9 47H3M79 47h6M19 22l-4-4M69 72l4 4M69 22l4-4M19 72l-4 4"/></g><g stroke="#F8C548" stroke-width="5"><path d="M44 12v-6M44 82v6M9 47H3M79 47h6M19 22l-4-4M69 72l4 4M69 22l4-4M19 72l-4 4"/></g></g>'+
  '<circle cx="44" cy="47" r="27" fill="#FFFFFF"/><circle cx="44" cy="47" r="22" fill="#FCD866"/>'+face(44,45,.9)+
  /* sleepy cloud, top right */
  '<path d="M218 58a12 12 0 0 1 4-22 16 16 0 0 1 30-6 13 13 0 0 1 22 12 10 10 0 0 1-2 16z" fill="rgba(79,111,150,.14)" transform="translate(2 4)"/>'+O('<path d="M218 58a12 12 0 0 1 4-22 16 16 0 0 1 30-6 13 13 0 0 1 22 12 10 10 0 0 1-2 16z"/>','#FFFFFF')+
  '<path d="M236 44q3 3 6 0M252 44q3 3 6 0" fill="none" stroke="#3A2620" stroke-width="1.8" stroke-linecap="round"/><circle cx="234" cy="50" r="2.8" fill="#F7A39A"/><circle cx="260" cy="50" r="2.8" fill="#F7A39A"/>'+
  /* the Bible: shadow, white sticker edge, pink cover, cream pages, cross label, smiling face */
  '<rect x="104" y="64" width="96" height="120" rx="20" fill="rgba(79,111,150,.16)" transform="translate(3 5)"/>'+
  '<rect x="104" y="64" width="96" height="120" rx="20" fill="#FFFFFF"/>'+
  '<rect x="183" y="74" width="10" height="102" rx="5" fill="#FFF6E8"/>'+
  '<rect x="110" y="70" width="78" height="108" rx="15" fill="#F6B8C4"/><rect x="110" y="70" width="15" height="108" rx="7.5" fill="#EE9AAE"/>'+
  '<rect x="134" y="86" width="42" height="34" rx="11" fill="#FFFFFF"/><path d="M155 92v22M146 100h18" stroke="#F2B33A" stroke-width="4.5" stroke-linecap="round"/>'+
  face(155,140,1)+
  '<path d="M149 70v-10l5 4 5-4v10" fill="#B7A8EE"/>'+
  /* stickers around it */
  heart(222,104,1,'#F2A79E')+heart(80,112,.8,'#F6B19A')+
  star(70,140,10,'#FCD866')+star(246,138,8,'#B7A8EE')+
  fl(256,186,6,'#9CCBE8')+fl(42,190,6,'#F2A79E')+
  spark(126,40,1.1,'#FFFFFF')+spark(186,38,.8,'#FCD866')+spark(100,92,.7,'#FFFFFF')+spark(206,86,.8,'#FFFFFF')+
  '</svg>';
 }
};
function bookArt(){return (BOOK_ART[BOOK.art]||BOOK_ART.cuteBible)();}
function bkN(){return BOOK.verses.length;}
function bkRef(n){return (isEn()?BOOK.book[1]:BOOK.book[0])+' '+BOOK.ch+':'+n;}
function bkSpread(){try{return window.matchMedia('(min-width: 760px)').matches;}catch(e){return false;}}
function bkReduce(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}}
function bkData(){if(!S.bible||typeof S.bible!=='object'||Array.isArray(S.bible))S.bible={};if(!S.bibleDone||typeof S.bibleDone!=='object'||Array.isArray(S.bibleDone))S.bibleDone={};var wk=week().wk,r=S.bible[wk];return {wk:wk,p:r&&r.id===BOOK.id&&r.p>=1&&r.p<=bkN()+1?r.p:0,done:!!S.bibleDone[wk]};}
function bkSave(){var d=bkData(),p=ui.bk.p;S.bible[d.wk]={id:BOOK.id,p:p};if(p>bkN())S.bibleDone[d.wk]=true;save();}

/* soft paper page-turn sound, made with Web Audio (no sound file); only ever played right after a tap or swipe */
var BkSound=(function(){
 var ctx=null,noise=null;
 function init(){if(ctx)return ctx;var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;try{ctx=new AC();}catch(e){return null;}
  var n=Math.floor(ctx.sampleRate*.6),d,b=0;noise=ctx.createBuffer(1,n,ctx.sampleRate);d=noise.getChannelData(0);for(var i=0;i<n;i++){b=.82*b+.18*(Math.random()*2-1);d[i]=b*1.8;}return ctx;}
 function play(){
  if(S.flipSound===false)return;var c=init();if(!c)return;
  try{if(c.state==='suspended')c.resume();var t0=c.currentTime+.02,src=c.createBufferSource(),hp=c.createBiquadFilter(),bp=c.createBiquadFilter(),g=c.createGain();
   src.buffer=noise;hp.type='highpass';hp.frequency.value=450;bp.type='bandpass';bp.Q.value=.7;
   bp.frequency.setValueAtTime(900,t0);bp.frequency.exponentialRampToValueAtTime(3600,t0+.18);bp.frequency.exponentialRampToValueAtTime(1400,t0+.45);
   g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.2,t0+.07);g.gain.exponentialRampToValueAtTime(.05,t0+.22);g.gain.exponentialRampToValueAtTime(.14,t0+.32);g.gain.exponentialRampToValueAtTime(.0001,t0+.52);
   src.connect(hp);hp.connect(bp);bp.connect(g);g.connect(c.destination);src.start(t0);src.stop(t0+.56);}catch(e){}
 }
 return {play:play};
})();

/* little garden pictures drawn for this app: tiny flowers, a flower strip for the bottom of pages, a smiling watering can */
function bkFlower(x,y,r,c,ctr){var h='';for(var i=0;i<5;i++){var a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.05*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.05*Math.sin(a)).toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.8).toFixed(1)+'" fill="'+(ctr||'#FFF6D6')+'"/>';}
function bkGarden(){
 var cols=['#F2A79E','#F8C548','#9CCBE8','#B7A8EE','#F6B19A','#E8828A'],x=10,i=0,
  g='<ellipse cx="40" cy="55" rx="50" ry="10" fill="#DCE7C6"/><ellipse cx="165" cy="56" rx="66" ry="10" fill="#DCE7C6"/><ellipse cx="290" cy="55" rx="52" ry="10" fill="#DCE7C6"/>';
 while(x<316){
  var c=cols[i%cols.length],ht=18+((i*7)%4)*5,cy=50-ht,k=i%4,ly=(52-ht*.45).toFixed(1);
  g+='<path d="M'+x+' 52V'+(cy+3)+'" stroke="#7FA44E" stroke-width="1.8" stroke-linecap="round"/>';
  g+='<path d="M'+x+' '+ly+(i%2?'c6-1 9-5 9-8-5 0-9 3-9 8z':'c-6-1-9-5-9-8 5 0 9 3 9 8z')+'" fill="#A9C66F"/>';
  if(k===1)g+='<path d="M'+(x-5)+' '+(cy-1)+'q0-6 2.5-8l2.5 3 2.5-3q2.5 2 2.5 8a5 5 0 0 1-10 0z" fill="'+c+'"/>';
  else if(k===3)g+='<circle cx="'+x+'" cy="'+cy+'" r="3.2" fill="'+c+'"/><circle cx="'+(x-3)+'" cy="'+(cy+4)+'" r="2.6" fill="'+c+'"/><circle cx="'+(x+3)+'" cy="'+(cy+4)+'" r="2.6" fill="'+c+'"/>';
  else g+=bkFlower(x,cy,3.4,c,k===0?'#FFF6D6':'#F8C548');
  x+=20+((i*5)%3)*5;i++;
 }
 return '<svg class="bk-garden" viewBox="0 0 320 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+g+'</svg>';
}
function bkCanArt(w){
 return '<svg width="'+w+'" height="'+Math.round(w*.75)+'" viewBox="0 0 96 72" aria-hidden="true">'+
 '<ellipse cx="72" cy="66" rx="20" ry="5" fill="#DCE7C6"/><path d="M72 64V52" stroke="#7FA44E" stroke-width="2.4" stroke-linecap="round"/><path d="M72 56c-1-6-6-9-11-8 0 5 5 9 11 8z" fill="#A9C66F"/><path d="M72 54c1-6 6-9 12-8 0 6-6 9-12 8z" fill="#8DB061"/>'+
 '<g fill="#9CCBE8"><circle cx="61" cy="33" r="1.9"/><circle cx="66" cy="40" r="1.9"/><circle cx="62" cy="46" r="1.6"/><circle cx="70" cy="36" r="1.6"/></g>'+
 '<path d="M15 26a13 11 0 0 1 26 0" fill="none" stroke="#7B9CC9" stroke-width="3.4" stroke-linecap="round"/>'+
 '<path d="M44 38l12-11" stroke="#9CCBE8" stroke-width="6" stroke-linecap="round"/><rect x="52" y="19" width="10" height="8" rx="3.5" fill="#7B9CC9" transform="rotate(-42 57 23)"/>'+
 '<rect x="8" y="24" width="38" height="30" rx="13" fill="#9CCBE8"/>'+
 '<circle cx="21" cy="38" r="1.7" fill="#3A2620"/><circle cx="32" cy="38" r="1.7" fill="#3A2620"/><path d="M24 42.5q2.5 2 5 0" stroke="#3A2620" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="17.5" cy="43" r="2.3" fill="#F7A39A"/><circle cx="35.5" cy="43" r="2.3" fill="#F7A39A"/>'+
 bkFlower(88,12,3,'#F2A79E')+bkFlower(8,9,2.6,'#F8C548')+'<circle cx="86" cy="34" r="2" fill="#B7A8EE"/></svg>';
}
/* a few tiny flowers and dots scattered behind the Bible page, like a sticker sheet */
function bkBgDeco(){
 var spots=[[4,22,'#F2A79E',18],[90,18,'#F8C548',14],[2,48,'#9CCBE8',14],[93,40,'#B7A8EE',18],[5,74,'#F8C548',12],[91,66,'#F2A79E',14],[48,96,'#B7A8EE',12],[88,90,'#9CCBE8',16],[8,94,'#F6B19A',14]],h='';
 spots.forEach(function(s,i){var r=s[3]/2;h+='<span style="left:'+s[0]+'%;top:'+s[1]+'%"><svg width="'+(s[3]+6)+'" height="'+(s[3]+6)+'" viewBox="0 0 '+(s[3]+6)+' '+(s[3]+6)+'">'+(i%3===2?'<circle cx="'+(r+3)+'" cy="'+(r+3)+'" r="'+(r*.55)+'" fill="'+s[2]+'"/>':bkFlower(r+3,r+3,r*.5,s[2]))+'</svg></span>';});
 return '<div class="bk-bg" aria-hidden="true">'+h+'</div>';
}
function bkNumRing(n){
 var cols=['#F2A79E','#F8C548','#9CCBE8','#B7A8EE'],g='';
 for(var i=0;i<8;i++){var a=(i*45-90)*Math.PI/180;g+=bkFlower(65+57*Math.cos(a),65+57*Math.sin(a),i%2?2.6:3.4,cols[i%4]);}
 return '<span class="bk-numwrap"><svg viewBox="0 0 130 130" aria-hidden="true">'+g+'</svg><span class="bk-bignum">'+n+'</span></span>';
}
function bkCoverInner(){
 var d=bkData();
 return '<span class="bk-ribbon" aria-hidden="true"></span>'+star4(16,'#FFFFFF','position:absolute;right:16px;bottom:62px;animation:twinkle 2.2s ease-in-out infinite').replace('<svg','<svg class="bk-csp"')+star4(11,'#F8C548','position:absolute;right:42px;bottom:28px;animation:twinkle 1.8s ease-in-out .6s infinite').replace('<svg','<svg class="bk-csp"')+
 '<span class="bk-cart">'+bookArt()+'</span>'+
 '<span class="bk-ctext"><span class="bk-cchip">'+star4(11,'#9B8AE3')+wkLabel()+' · '+wkWord()+(d.done?' · '+t('읽기 완료'):'')+'</span>'+
 '<span class="bk-ctitle">'+t(BOOK.title)+'</span>'+
 '<span class="bk-cref">'+ico('<path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 1-2-2z"/><path d="M13 3h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-5z"/>',17,'#7B68D0')+t(BOOK.ref)+'</span></span>';
}
function bkCoverFace(){return '<div class="bk-cover">'+bkCoverInner()+bkGarden()+'</div>';}
/* the reading page for page p (a verse, or the ending page) */
function bkPageR(p){
 var N=bkN();
 if(p>N)return '<div class="bk-page r bk-end"><span class="bk-endstars" aria-hidden="true">'+star4(18,'#F8C548','animation:twinkle 1.6s ease-in-out infinite')+star4(12,'#B7A8EE','animation:twinkle 1.9s ease-in-out .5s infinite')+star4(14,'#F2A79E','animation:twinkle 1.7s ease-in-out .9s infinite')+'</span>'+
  '<span class="bk-endflower">'+flower(84)+'</span><h2 class="disp" style="font-size:25px;line-height:1.3">'+t('하나님의 말씀을 잘 읽었어요!')+'</h2><p style="margin:0;font-size:16px;line-height:1.6;color:#5E514A">'+t('이제 말씀을 함께 묵상해 볼까요?')+'</p>'+
  '<button type="button" class="btn dark" '+(ui.wkOff?'data-a="bkQuiz"':'data-a="go" data-v="quiz"')+' style="max-width:280px;margin-top:8px">'+t('묵상하러 가기')+arrow()+'</button><button type="button" class="ghost" data-a="bkRestart">'+t('처음부터 다시 읽기')+'</button>'+bkGarden()+'</div>';
 var v=BOOK.verses[p-1],main=(ui.tr==='en'||(ui.tr==='both'&&isEn()))?v[2]:v[1];
 return '<div class="bk-page r"><span class="bk-tape" aria-hidden="true"></span><div class="bk-ph"><span class="vn'+(ui.playing===v[0]?' now':'')+'">'+v[0]+'</span><span class="bk-ref">'+bkRef(v[0])+'</span></div>'+
 (v[3]?'<span class="chip" style="align-self:flex-start;margin-top:8px;background:#E1DBF8;color:#5B4A9E;font-size:11px">'+star4(12,'#9B8AE3')+t('이번 주 암송 구절')+'</span>':'')+
 '<div class="bk-body"><p class="bk-vt'+(ui.playing===v[0]?' now':'')+'">'+vWords(main)+'</p>'+(ui.tr==='both'?'<p class="bk-vsub">'+(isEn()?v[1]:v[2])+'</p>':'')+'</div><div class="bk-folio">'+p+'</div>'+bkGarden()+'</div>';
}
/* tablets: the left page of the spread, a quiet picture page for the same verse */
function bkPageL(p){
 if(p===null)return '<div class="bk-page l hide"></div>';
 var N=bkN();
 if(p>N)return '<div class="bk-page l bk-orn"><span class="bk-art bk-artmini">'+bookArt()+'</span><span class="disp" style="font-size:19px;line-height:1.35">'+t(BOOK.title)+'</span><span class="bk-ref">'+t(BOOK.ref)+'</span>'+bkGarden()+'</div>';
 var v=BOOK.verses[p-1];
 return '<div class="bk-page l bk-orn">'+bkNumRing(v[0])+'<span class="bk-ref" style="font-size:16px">'+bkRef(v[0])+'</span>'+(v[3]?'<span class="chip" style="background:#E1DBF8;color:#5B4A9E;font-size:12px">'+star4(12,'#9B8AE3')+t('이번 주 암송 구절')+'</span>':'')+
 '<span style="margin-top:4px;display:flex">'+bkCanArt(104)+'</span>'+
 '<span class="bk-folio" style="margin-top:auto">'+p+'</span>'+bkGarden()+'</div>';
}
function bkBlank(){return '<div class="bk-page l blank"></div>';}
function bkPagesHTML(lp,rp){return (bkSpread()?bkPageL(lp):'')+bkPageR(rp);}
function bkToolsHTML(){
 var seg=function(c,l){return '<button type="button" data-a="tr" data-v="'+c+'" aria-pressed="'+(ui.tr===c)+'" class="'+(ui.tr===c?'on':'')+'">'+l+'</button>';};
 var snd=S.flipSound!==false,tts=('speechSynthesis' in window);
 return '<div class="seg">'+seg('ko',t('개역개정'))+seg('en','ESV')+seg('both',t('함께'))+'</div>'+
 '<button type="button" class="bk-ib'+(ui.big?' dark':'')+'" data-a="big" aria-label="'+(ui.big?t('글자 작게'):t('글자 크게'))+'" aria-pressed="'+ui.big+'" style="width:52px;font-family:var(--display)"><span style="font-size:12px">'+t('가')+'</span><span style="font-size:18px">'+t('가')+'</span></button>'+
 (tts?'<button type="button" class="bk-ib'+(ui.playing?' on':'')+'" data-a="tts" aria-label="'+(ui.playing?t('듣기 멈추기'):t('이 쪽 소리로 듣기'))+'">'+(ui.playing?'<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="#FFFFFF"/></svg>':ico('<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',20))+'</button>':'')+
 '<button type="button" class="bk-ib'+(snd?'':' mute')+'" data-a="bkSound" aria-pressed="'+snd+'" aria-label="'+(snd?t('책장 넘기는 소리 끄기'):t('책장 넘기는 소리 켜기'))+'">'+ico(snd?'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>':'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="m3 3 18 18"/>',19)+'</button>';
}
/* page arrows sit on the left and right edges of the book (half over the cover edge, never over the verse) */
function bkArrowHTML(dir){
 var b=ui.bk,N=bkN(),dis=dir<0?b.p<=1:b.p>N;
 return dir<0?'<button type="button" class="bk-arrow side prev" id="bkprev" data-a="bkPrev" aria-label="'+t('이전 장')+'"'+(dis?' disabled':'')+'>'+back()+'</button>'
  :'<button type="button" class="bk-arrow side next" id="bknext" data-a="bkNext" aria-label="'+t('다음 장')+'"'+(dis?' disabled':'')+'>'+fwd()+'</button>';
}
/* below the book: only the progress (verse n of N and the bar) */
function bkNavHTML(){
 var b=ui.bk,N=bkN(),p=Math.min(b.p,N),end=b.p>N;
 return '<div class="bk-prog" role="status"><span class="bk-pnum">'+(end?t('다 읽었어요!'):t('{n} / {t} 절',{n:p,t:N}))+'</span><span class="bar" style="display:block"><i style="width:'+(p/N*100).toFixed(1)+'%"></i></span></div>';
}
function bkChrome(){
 var a=document.getElementById('bktools');if(a)a.innerHTML=bkToolsHTML();var n=document.getElementById('bknav');if(n)n.innerHTML=bkNavHTML();
 var N=bkN(),pv=document.getElementById('bkprev'),nx=document.getElementById('bknext');if(pv)pv.disabled=ui.bk.p<=1;if(nx)nx.disabled=ui.bk.p>N;
}
/* first time on this device: a short "swipe or tap the arrows" hint at the bottom of the page (over the flower strip, not the verse) */
var BK_HINT_KEY='iamkids.bookHint';
function bkHintSeen(){try{return localStorage.getItem(BK_HINT_KEY)==='1';}catch(e){return false;}}
function bkHintShow(){
 if(bkHintSeen()||view!=='bible'||!ui.bk||!ui.bk.open)return;
 var book=document.getElementById('bkbook');if(!book||document.getElementById('bkhint'))return;
 try{localStorage.setItem(BK_HINT_KEY,'1');}catch(e){}
 var el=document.createElement('div');el.id='bkhint';el.className='bk-hint';el.setAttribute('role','status');
 el.innerHTML='<span class="bk-hand" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="#FFF6E8" stroke="#4A2C25" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0V11"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.6-2.2L4 15.6a1.5 1.5 0 0 1 2.3-1.9L9 16.2V11"/></svg></span><span>'+t('손가락으로 좌우로 밀거나 화살표를 눌러 책장을 넘겨보세요!')+'</span>';
 book.appendChild(el);
 ui.bkHintT=setTimeout(bkHintHide,5200);
}
function bkHintHide(){clearTimeout(ui.bkHintT);var el=document.getElementById('bkhint');if(!el)return;el.classList.add('out');setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},350);}
function bkSet(lp,rp){var el=document.getElementById('bkpages');if(el)el.innerHTML=bkPagesHTML(lp,rp);}
function bkArea(){
 var b=ui.bk,sp=bkSpread(),d=bkData();b.sp=sp;
 if(!b.open){
  var mid=d.p>1&&d.p<=bkN();
  return '<div class="bk-wrap'+(sp?' spread':'')+'"><button type="button" class="bk-closed" data-a="bkOpen" aria-label="'+t('{r} 이야기책 열기',{r:t(BOOK.ref)})+'">'+bkCoverFace()+'</button>'+
  '<div class="bk-cbtns"><button type="button" class="btn dark" data-a="bkOpen">'+ico('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',22,'#F8C548',2.2)+(mid?t('이어서 읽기')+' · '+t('{n} / {t} 절',{n:d.p,t:bkN()}):(d.done?t('다시 읽기'):t('성경책 열기')))+'</button>'+(mid?'<button type="button" class="ghost" data-a="bkFromStart">'+t('처음부터 읽기')+'</button>':'')+'</div></div>';
 }
 return '<div class="bk-wrap'+(sp?' spread':'')+'"><div class="bk-tools" id="bktools">'+bkToolsHTML()+'</div>'+
 '<div class="bk-book'+(ui.big?' big':'')+'" id="bkbook"><div class="bk-stage" id="bkstage"><div class="bk-pages" id="bkpages">'+bkPagesHTML(b.opening&&sp?null:b.p,b.p)+'</div></div>'+bkArrowHTML(-1)+bkArrowHTML(1)+'</div>'+
 '<div class="bk-nav" id="bknav">'+bkNavHTML()+'</div></div>';
}
/* a turning page: front = what it shows before turning, back = what it shows lying on the left */
function bkLeaf(front,backHtml,dir,dur,done){
 var pages=document.getElementById('bkpages'),ref=pages&&(pages.querySelector('.bk-page.r'));if(!ref){done();return;}
 var leaf=document.createElement('div');leaf.className='bk-leaf '+(dir>0?'fwd':'back');
 leaf.style.left=ref.offsetLeft+'px';leaf.style.top=ref.offsetTop+'px';leaf.style.width=ref.offsetWidth+'px';leaf.style.height=ref.offsetHeight+'px';leaf.style.setProperty('--bkd',dur+'s');
 leaf.innerHTML='<div class="bk-face f">'+front+'</div><div class="bk-face b">'+backHtml+'</div>';
 pages.appendChild(leaf);
 var fin=false,end=function(){if(fin)return;fin=true;if(leaf.parentNode)leaf.parentNode.removeChild(leaf);done();};
 leaf.addEventListener('animationend',function(e){if(e.target===leaf)end();});
 setTimeout(end,dur*1000+350);
}
function bkGo(np){
 var b=ui.bk,N=bkN();if(!b||!b.open||b.busy||view!=='bible')return;
 var op=b.p;if(np<1||np>N+1||np===op)return;
 bkHintHide();
 if(ui.playing)stopTTS();
 BkSound.play();b.p=np;bkSave();
 var sp=bkSpread(),fwdTurn=np>op;
 if(bkReduce()){bkSet(np,np);bkChrome();return;}
 b.busy=true;
 if(fwdTurn){bkSet(sp?op:np,np);bkLeaf(bkPageR(op),sp?bkPageL(np):bkBlank(),1,.7,fin);}
 else{bkSet(np,op);bkLeaf(bkPageR(np),sp?bkPageL(op):bkBlank(),-1,.7,fin);}
 bkChrome();
 function fin(){b.busy=false;if(view==='bible'&&ui.bk===b)bkSet(b.p,b.p);}
}
function bkOpen(p){
 var b=ui.bk;if(!b||b.open||b.busy)return;
 b.open=true;b.p=p;bkSave();BkSound.play();
 var reduce=bkReduce(),sp=bkSpread();b.opening=!reduce;
 keepRender();
 var nv=document.getElementById('bknav');if(nv){var over=nv.getBoundingClientRect().bottom-(window.innerHeight-96);window.scrollTo({top:Math.max(0,over>0?window.scrollY+over:0),behavior:reduce?'auto':'smooth'});}
 if(reduce){bkHintShow();return;}
 b.busy=true;
 bkLeaf(bkCoverFace(),sp?bkPageL(p):'<div class="bk-page l endp"></div>',1,.95,function(){b.busy=false;b.opening=false;if(view==='bible'&&ui.bk===b){bkSet(b.p,b.p);bkHintShow();}});
}
function bkSpeak(){
 var b=ui.bk,N=bkN();if(!b||!b.open||b.p<1||b.p>N)return;
 stopTTS();var tok=ttsToken,v=BOOK.verses[b.p-1],en=ui.tr==='en'||(ui.tr==='both'&&isEn());
 var u=new SpeechSynthesisUtterance((en?'Verse '+v[0]+'. ':v[0]+'절. ')+(en?v[2]:v[1]));u.lang=en?'en-US':'ko-KR';u.rate=.85;
 try{var vs=window.speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0;});if(vs[0])u.voice=vs[0];}catch(e){}
 u.onboundary=vBound('#bkpages .bk-page.r .bk-vt',(en?'Verse '+v[0]+'. ':v[0]+'절. ').length,tok);
 u.onend=u.onerror=function(){if(tok===ttsToken){ui.playing=0;bkChrome();vClear();}};
 ui.playing=v[0];bkChrome();var vn=document.querySelector('#bkpages .bk-page.r .vn'),vt=document.querySelector('#bkpages .bk-page.r .bk-vt');if(vn)vn.classList.add('now');if(vt)vt.classList.add('now');
 window.speechSynthesis.speak(u);
}
var BK_ACTIONS={
 bkOpen:function(){var d=bkData();bkOpen(d.p>1&&d.p<=bkN()?d.p:1);},
 bkFromStart:function(){bkOpen(1);},
 bkNext:function(){bkGo(ui.bk.p+1);},
 bkPrev:function(){bkGo(ui.bk.p-1);},
 bkRestart:function(){bkGo(1);},
 bkClose:function(){var b=ui.bk;if(!b||!b.open||b.busy)return;if(ui.playing)stopTTS();b.open=false;b.opening=false;window.scrollTo(0,0);render();var c=document.querySelector('.bk-closed');if(c)c.focus({preventScroll:true});},
 bkSound:function(){S.flipSound=S.flipSound===false;save();bkChrome();if(S.flipSound)BkSound.play();}
};
/* swipe left = next page, swipe right = previous page (one page per swipe) */
(function(){
 var sw=null;
 document.addEventListener('pointerdown',function(e){if(view!=='bible'||!ui.bk||!ui.bk.open)return;var st=e.target.closest&&e.target.closest('#bkstage');if(!st||e.target.closest('button,a'))return;sw={x:e.clientX,y:e.clientY,id:e.pointerId};});
 document.addEventListener('pointerup',function(e){if(!sw||e.pointerId!==sw.id)return;var dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)bkGo(ui.bk.p+(dx<0?1:-1));});
 document.addEventListener('pointercancel',function(){sw=null;});
 document.addEventListener('keydown',function(e){if(view!=='bible'||!ui.bk||!ui.bk.open||ui.verse)return;var a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();bkGo(ui.bk.p+1);}else if(e.key==='ArrowLeft'){e.preventDefault();bkGo(ui.bk.p-1);}});
 window.addEventListener('resize',function(){if(view==='bible'&&ui.bk&&!ui.bk.busy&&ui.bk.sp!==bkSpread())keepRender();});
})();

/* ===================== #31 weekly lessons (from the workbook PDF) ===================== */
var QCOL=[
 {full:'#F2A79E',pale:'#F8DCD7',bg:'#FBE3DF',num:'#A3423C',lab:'#8A3A34',chip:'#4A1F1B'},
 {full:'#B7A8EE',pale:'#E4DEF8',bg:'#ECE8FB',num:'#5B4A9E',lab:'#4F4290',chip:'#2E2360'},
 {full:'#A9C66F',pale:'#DDE9C9',bg:'#E9F1DC',num:'#4E6B2E',lab:'#44572A',chip:'#263A12'},
 {full:'#F6B19A',pale:'#FBE0D4',bg:'#FDEBE2',num:'#A8521F',lab:'#8A4A22',chip:'#4A230E'}
];
var LESSONS={
 mon:{name:'마음 열기',tag:'OPEN OUR HEARTS',title:'예수님은 어떤 분이실까요?',en:'Who is Jesus?',color:'#F6D6D1',ink:'#7A3A35',teaser:'예수님을 생각하면 어떤 모습이 떠오르나요?',qs:[
  {type:'pickmany',label:'그림 고르기',q:'예수님을 생각하면 어떤 모습이 떠오르나요? 떠오르는 그림을 모두 골라요.',en:'What comes to mind when you think of Jesus? You can choose more than one.',opts:[['사랑하시는 예수님','Jesus who loves us','heart'],['십자가에서 죽으신 예수님','Jesus who died on the cross','cross'],['우리를 도와주시는 예수님','Jesus who helps us','hands']],ok:'예수님은 이 모든 모습을 가지신 분이에요!'},
  {type:'pick',star:true,label:'별표 하기',q:'다음 중 가장 놀랍거나 특별하게 느껴지는 예수님의 모습에 별표 하세요.',en:'Which description of Jesus amazes you the most? Put a star next to it.',opts:[['우리를 죄에서 구원하신 분','He saves us from sin.'],['십자가로 화평을 이루신 분','He made peace through the cross.'],['교회의 머리가 되시는 분','He is the head of the church.'],['모든 것을 창조하신 분','He created all things.']],ok:'좋아요! 이번 주 말씀에서 그 모습을 더 찾아봐요.'},
  {type:'text',label:'써 보기',q:'예수님에 대해 더 알고 싶은 것은 무엇인가요? 짧은 문장으로 써 보세요.',en:'What else would you like to know about Jesus? Write a short sentence.',ph:'예수님에 대해 궁금한 것을 적어요',ok:'좋은 질문이에요! 이번 주에 함께 알아가요.'}
 ]},
 tue:{name:'말씀 찾기',tag:'VIEWING WHAT HAS BEEN GIVEN',title:'말씀에 있는 그대로 찾아요',en:'Find What the Bible Says.',color:'#E1DBF8',ink:'#4F4290',teaser:'하나님은 우리를 어디로 옮기셨을까?',qs:[
  {type:'single2',label:'고르기 · 13-14절',q:'하나님은 우리를 어디에서 건져 내어 어디로 옮기셨나요?',en:'Where did God rescue us from, and where did He bring us?',groups:[{label:'어디에서? / From where?',opts:[['어둠의 권세','The power of darkness'],['높은 산','A high mountain']],answer:0},{label:'어디로? / To where?',opts:[['큰 도시','A big city'],['사랑의 아들의 나라','The kingdom of His beloved Son']],answer:1}],ok:'맞아요! 어둠에서 건져 예수님의 나라로 옮기셨어요.',no:'다시 생각해 볼까요? 13절을 함께 읽어 보세요.'},
  {type:'ox',label:'O / X · 15-17절',q:'말씀을 읽고 맞으면 O, 틀리면 X를 골라요.',en:'Mark O for true or X for false.',items:[['예수님은 하나님이 만드신 피조물이에요.','Jesus was created by God.','X'],['모든 것은 예수님을 통해 창조되었어요.','All things were created through Jesus.','O'],['예수님은 만물보다 먼저 계셨어요.','Jesus existed before all things.','O']],ok:'정답! 예수님은 만물을 창조하신 분이에요.'},
  {type:'blanks',label:'빈칸 채우기 · 18절',q:'성경에서 찾아 빈칸을 채워 보세요.',en:'Find the words in the Bible and fill in the blanks.',lines:[['예수님은 교회의 ',0,'가 되세요.'],['예수님은 죽은 자들 가운데서 먼저 나신 분이며, 모든 것의 ',1,'이세요.']],words:['머리','으뜸'],answers:['머리','으뜸'],ok:'잘했어요! 예수님은 교회의 머리, 만물의 으뜸이세요.'},
  {type:'text',label:'써 보기 · 20절',q:'예수님은 무엇을 통해 화평을 이루셨나요?',en:'How did Jesus make peace? (v.20)',ph:'20절을 읽고 적어 보세요',ok:'잘 찾았어요! 부모님과 함께 20절을 다시 읽어 보세요.'}
 ]},
 wed:{name:'숨은 이야기',tag:'FINDING HIDDEN STORIES',title:'왜 그렇게 하셨을까요?',en:'What Can We Learn from This Story?',color:'#DCE7C6',ink:'#44572A',teaser:'바울은 왜 예수님을 자세히 가르쳤을까?',qs:[
  {type:'single',label:'고르기',q:'골로새교회에는 사람들의 믿음을 흔드는 잘못된 가르침이 있었어요. 바울은 왜 예수님이 누구신지 자세히 가르쳐 주었을까요?',en:'Why did Paul teach them so much about who Jesus is?',opts:[['예수님에 관한 어려운 지식을 자랑하도록','To show off their knowledge about Jesus'],['예수님을 바르게 알고 믿음 안에 굳게 서도록','To know Jesus truly and stand firm in faith'],['다른 사람과 말다툼해서 이기도록','To win arguments with others']],answer:1,ok:'맞아요! 예수님을 바르게 알면 믿음이 흔들리지 않아요.',no:'다시 생각해 볼까요?'},
  {type:'blanks',label:'빈칸 채우기 · 2장 8절',q:'바울은 성도들이 무엇에 속지 않도록 조심하라고 했나요?',en:'See to it that no one takes you captive by philosophy and empty ______.',lines:[['누가 철학과 헛된 ',0,'로 너희를 사로잡을까 주의하라.']],words:['속임수','노래','친구'],answers:['속임수'],ok:'맞아요! 헛된 속임수에 속지 않도록 조심해요.'},
  {type:'match',label:'짝 맞추기 · 2장 6-7절',q:'바울은 성도들의 믿음이 어떻게 자라기를 바랐나요? 왼쪽을 누르고 알맞은 오른쪽을 눌러요.',en:'How did Paul want their faith to grow? Match the phrases.',left:[['예수님 안에 뿌리를 내리고','Rooted in Jesus'],['믿음에 굳게 서고','Established in faith'],['감사함을 넘치게 하고','Overflowing with thankfulness']],right:[['감사하는 마음','A thankful heart'],['흔들리지 않는 믿음','Faith that stands firm'],['튼튼한 나무의 뿌리','Strong tree roots']],answer:[2,1,0],ok:'모두 맞혔어요! 믿음이 튼튼한 나무처럼 자라요.'},
  {type:'text',label:'써 보기',q:'바울은 골로새교회 성도들이 어떤 믿음을 갖기를 바랐을까요?',en:'What kind of faith did Paul want the Colossian believers to have?',ph:'내 생각을 적어 보세요',ok:'멋진 생각이에요!'}
 ]},
 thu:{name:'하나님 마음',tag:'ENCOUNTERING THE HEART OF GOD',title:'하나님의 마음을 알아가요!',en:"Getting to Know God's Heart!",color:'#FBE3D2',ink:'#8A4A22',teaser:'하나님은 왜 우리를 건져 내셨을까?',qs:[
  {type:'single',label:'고르기 · 13-14절',q:'하나님께서 우리를 어둠의 권세에서 건져 내신 이유는 무엇일까요?',en:'Why did God rescue us from the power of darkness?',opts:[['우리가 착한 일을 많이 했기 때문에','Because we did many good things'],['하나님께서 우리를 사랑하시고 구원하기 원하시기 때문에','Because God loves us and wants to save us'],['우리가 하나님보다 더 강하기 때문에','Because we are stronger than God']],answer:1,ok:'맞아요! 하나님은 우리를 사랑하셔서 구원하셨어요.',no:'다시 생각해 볼까요? 13-14절을 함께 읽어 보세요.'},
  {type:'blanks',label:'빈칸 채우기 · 20절',q:'하나님은 예수님의 십자가를 통해 무엇을 이루셨나요?',en:"God made ______ through the blood of Jesus' cross.",lines:[['하나님은 예수님의 십자가의 피로 ',0,'을 이루셨어요.']],words:['화평','다툼','숙제'],answers:['화평'],ok:'맞아요! 십자가로 화평을 이루셨어요.'},
  {type:'single',label:'고르기',q:'‘화평’은 서로 다투던 사람들이 다시 좋은 관계를 맺는 것과 비슷해요. 하나님은 예수님을 통해 우리와 어떤 관계를 맺기 원하실까요?',en:'What kind of relationship does God want with us through Jesus?',opts:[['하나님과 화목한 관계','A restored relationship with God'],['하나님과 멀어진 관계','A distant relationship with God']],answer:0,ok:'맞아요! 하나님은 우리와 가까이 지내기 원하세요.',no:'다시 생각해 볼까요?'},
  {type:'fill',label:'문장 완성',q:'예수님을 통해 우리를 구원하신 하나님의 사랑을 생각하며 문장을 완성해 보세요.',en:'God loves me and has ______ through Jesus.',parts:['하나님은 나를 사랑하셔서 예수님을 통해 ',0,' 주셨어요.'],ok:'하나님의 사랑을 잘 표현했어요!'}
 ]},
 fri:{name:'내 삶으로',tag:'INTO MY LIFE',title:'나는 어떻게 살아야 할까요?',en:'How Should I Live?',color:'#FBEBB8',ink:'#6E5410',teaser:'예수님을 믿는 사람은 어떻게 대해야 할까?',qs:[
  {type:'multi',label:'모두 고르기 · 3장 12-14절',q:'예수님을 믿는 사람은 다른 사람을 어떻게 대해야 할까요? 알맞은 것을 모두 골라요.',en:'How should people who believe in Jesus treat others? Check all the correct answers.',opts:[['친절하게 대해요.','Be kind to others.'],['서로 용서해요.','Forgive one another.'],['서로 사랑해요.','Love one another.'],['내 마음에 들지 않으면 무시해요.',"Ignore people I don't like."]],answer:[0,1,2],ok:'잘했어요! 친절, 용서, 사랑으로 대해요.',no:'알맞은 것을 모두 골랐는지 다시 볼까요?'},
  {type:'single',label:'고르기',q:'학교에서 혼자 앉아 있는 친구를 보았어요. 예수님의 사랑을 기억하며 어떻게 행동하면 좋을까요?',en:"You see a classmate sitting alone at school. How can you show Jesus' love?",opts:[['친한 친구들과만 놀아요.','I only play with my close friends.'],['먼저 다가가 인사하고 함께 놀자고 해요.','I go over, say hello, and invite them to play.'],['다른 친구가 다가가기를 기다려요.','I wait for someone else to go over.']],answer:1,ok:'멋져요! 먼저 다가가는 것이 예수님의 사랑이에요.',no:'예수님이라면 어떻게 하셨을까요?'},
  {type:'text',label:'실천하기',q:'이번 주에 예수님의 사랑을 따라 실천하고 싶은 일 한 가지를 써 보세요.',en:"What is one thing you want to do this week to show Jesus' love?",ph:'내가 실천할 일',examples:['먼저 인사하기','친구 도와주기','동생 용서하기'],ok:'꼭 실천해 봐요! 응원할게요.'},
  {type:'fill',label:'기도 완성',q:'예수님이 누구신지 배우게 해 주신 하나님께 감사하며 기도를 완성해 보세요.',en:'Thank God for helping you learn who Jesus is. Complete the prayer.',parts:['하나님, 예수님이 ',0,' 분이심을 알게 해 주셔서 감사해요. 저도 예수님을 닮아 ',1,' 살게 해 주세요. 아멘.'],ok:'아멘! 멋진 기도예요.'}
 ]}
};
function qDay(){return ui.qDate||today();}
function lessonCode(){var w=qDay().getDay();return w>=1&&w<=5?CODE[w]:'fri';}
function ansKey(i){return dkey(qDay())+'-'+i;}
function freshQ(){
 var L=LESSONS[lessonCode?lessonCode():'tue'],a={shown:false,v:[]};
 if(!L)return a;
 L.qs.forEach(function(q,i){var saved=S&&S.answers?S.answers[ansKey(i)]:null;
  var dv=q.type==='single2'?[null,null]:q.type==='multi'||q.type==='pickmany'?[]:q.type==='ox'?q.items.map(function(){return '';}):q.type==='blanks'?q.answers.map(function(){return '';}):q.type==='match'?{sel:null,pairs:{}}:q.type==='text'?(saved||''):q.type==='fill'?(saved||q.parts.filter(function(p){return typeof p==='number';}).map(function(){return '';})):null;a.v[i]=qUnpack(q,saved,dv);});
 L.qs.forEach(function(q,i){if(q.type==='draw')a.v[i]=(((S.qink||{})[ansKey(i)])||[]).length;});
 return a;
}
/* ---- saving the answers: every question type is stored as a string or a list of strings (what the server accepts) ---- */
function qInt(x){var n=parseInt(x,10);return isFinite(n)?n:null;}
function qPack(q,v){
 switch(q.type){
  case 'single':case 'pick':return v===null||v===undefined?null:String(v);
  case 'single2':return [v[0]===null||v[0]===undefined?'':String(v[0]),v[1]===null||v[1]===undefined?'':String(v[1])];
  case 'multi':case 'pickmany':return v.map(String);
  case 'ox':case 'blanks':return v.map(function(x){return x||'';});
  case 'match':return q.left.map(function(_,l){return v.pairs[l]===undefined?'':String(v.pairs[l]);});
 }
 return null;
}
function qUnpack(q,s,dflt){
 if(s===null||s===undefined)return dflt;
 switch(q.type){
  case 'single':case 'pick':{var n=typeof s==='string'?qInt(s):null;return n===null?dflt:n;}
  case 'single2':return Array.isArray(s)&&s.length===2?s.map(function(x){return x===''?null:qInt(x);}):dflt;
  case 'multi':case 'pickmany':return Array.isArray(s)?s.map(qInt).filter(function(x){return x!==null;}):dflt;
  case 'ox':return Array.isArray(s)&&s.length===q.items.length?s.slice():dflt;
  case 'blanks':return Array.isArray(s)&&s.length===q.answers.length?s.slice():dflt;
  case 'match':{if(!Array.isArray(s))return dflt;var m={sel:null,pairs:{}};s.forEach(function(x,l){var r=x===''?null:qInt(x);if(r!==null)m.pairs[l]=r;});return m;}
 }
 return dflt;
}
/* write the open day's choice answers into the saved progress (called after every tap) */
function persistQ(){
 if(!ui.q||!S||!S.answers)return;
 var L=LESSONS[lessonCode()],ch=false;
 L.qs.forEach(function(q,i){var p=qPack(q,ui.q.v[i]);if(p===null)return;var k=ansKey(i);if(JSON.stringify(S.answers[k])!==JSON.stringify(p)){S.answers[k]=p;ch=true;}});
 if(ch)save();
}
/* handwriting as an answer to a typed question (stored with the day's other drawings) */
function inkLen(i){return (((S.qink||{})[ansKey(i)])||[]).length;}
function handBox(q,i){
 var stk=((S.qink||{})[ansKey(i)])||[];
 if(stk.length)return '<button type="button" class="qdraw has hwprev" data-a="qhand" data-v="'+i+'" aria-label="'+t('내 손글씨 열어서 고치기')+'">'+inkSvg(stk,80).replace('xMinYMin','xMidYMid')+'<span class="inkedit">'+ico(IC.pen,14)+'</span></button>';
 return '<button type="button" class="exchip hwbtn" data-a="qhand" data-v="'+i+'">'+ico(IC.pen,16)+t('손글씨로 쓰기')+'</button>';
}
function qOk(q,v){
 if(q.optional)return true;
 switch(q.type){
  case 'single':return v===q.answer;
  case 'single2':return v[0]===q.groups[0].answer&&v[1]===q.groups[1].answer;
  case 'multi':if(q.free)return v.length>0;return v.length===q.answer.length&&q.answer.every(function(x){return v.indexOf(x)>=0;});
  case 'pick':return v!==null&&v!==undefined;
  case 'pickmany':return q.answer?(v.length===q.answer.length&&q.answer.every(function(x){return v.indexOf(x)>=0;})):v.length>0;
  case 'ox':return q.items.every(function(it,i){return v[i]===it[2];});
  case 'blanks':return q.answers.every(function(a,i){return v[i]===a;});
  case 'match':return q.answer.every(function(r,l){return v.pairs[l]===r;});
  case 'text':return (v||'').trim().length>=2;
  case 'fill':return v.every(function(x){return (x||'').trim().length>=1;});
  case 'draw':return v>0;
 }
 return false;
}
function qWrong(q,v){
 if(q.type==='single')return v!==null&&v!==undefined&&v!==q.answer;
 if(q.type==='single2')return (v[0]!==null&&v[0]!==q.groups[0].answer)||(v[1]!==null&&v[1]!==q.groups[1].answer);
 if(q.type==='multi')return v.some(function(x){return q.answer.indexOf(x)<0;});
 return false;
}
function qState(){var L=LESSONS[lessonCode()],ok=L.qs.map(function(q,i){return qOk(q,ui.q.v[i])||((q.type==='text'||q.type==='fill')&&inkLen(i)>0);});return {L:L,ok:ok,n:ok.filter(Boolean).length,total:L.qs.length};}
function qIcon(kind){
 if(kind==='f_happy')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#FCD866"/><circle cx="24" cy="24" r="20" fill="none" stroke="#F0B94A" stroke-width="1.5"/><circle cx="12.5" cy="29" r="3.2" fill="#F7A39A" opacity=".8"/><circle cx="35.5" cy="29" r="3.2" fill="#F7A39A" opacity=".8"/><circle cx="17" cy="21" r="2.6" fill="#3A2620"/><circle cx="31" cy="21" r="2.6" fill="#3A2620"/><path d="M15 28q9 11 18 0z" fill="#8A3A33"/><path d="M19 32q5 3 10 0" fill="#F28B82"/></svg>';
 if(kind==='f_peace')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#FCD866"/><circle cx="24" cy="24" r="20" fill="none" stroke="#F0B94A" stroke-width="1.5"/><circle cx="12.5" cy="29" r="3.2" fill="#F7A39A" opacity=".8"/><circle cx="35.5" cy="29" r="3.2" fill="#F7A39A" opacity=".8"/><path d="M13 22q4-4 8 0M27 22q4-4 8 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><path d="M19 31q5 4 10 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/></svg>';
 if(kind==='f_touch')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#FCD866"/><circle cx="24" cy="24" r="20" fill="none" stroke="#F0B94A" stroke-width="1.5"/><circle cx="12.5" cy="29" r="3.2" fill="#F7A39A" opacity=".8"/><circle cx="35.5" cy="29" r="3.2" fill="#F7A39A" opacity=".8"/><circle cx="17" cy="21" r="3.4" fill="#3A2620"/><circle cx="31" cy="21" r="3.4" fill="#3A2620"/><circle cx="18" cy="19.8" r="1.2" fill="#FFFFFF"/><circle cx="32" cy="19.8" r="1.2" fill="#FFFFFF"/><circle cx="16" cy="22.4" r=".8" fill="#FFFFFF"/><circle cx="30" cy="22.4" r=".8" fill="#FFFFFF"/><path d="M18 31q6 5 12 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><path d="M10 27c-2 3-2 5 0 5s2-2 0-5z" fill="#9CCBE8"/><path d="M38 6c-1-2-4-1-3 1 .5 1.4 3 3 3 3s2.5-1.6 3-3c1-2-2-3-3-1z" fill="#E8628F"/></svg>';
 if(kind==='f_worry')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#FCD866"/><circle cx="24" cy="24" r="20" fill="none" stroke="#F0B94A" stroke-width="1.5"/><circle cx="12.5" cy="29" r="3.2" fill="#F7A39A" opacity=".6"/><circle cx="35.5" cy="29" r="3.2" fill="#F7A39A" opacity=".6"/><circle cx="17" cy="23" r="2.4" fill="#3A2620"/><circle cx="31" cy="23" r="2.4" fill="#3A2620"/><path d="M12 16l9 -2.5M36 16l-9 -2.5" stroke="#3A2620" stroke-width="2" stroke-linecap="round"/><path d="M19 33q5-3 10 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><path d="M40 12c-2 3-3 5-1 6s3-1 1-6z" fill="#9CCBE8"/></svg>';

 if(kind==='sun')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#F8C548" stroke-width="3.2" stroke-linecap="round"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9.5 9.5l4.2 4.2M34.3 34.3l4.2 4.2M38.5 9.5l-4.2 4.2M13.7 34.3l-4.2 4.2"/></g><circle cx="24" cy="24" r="11" fill="#FCD866"/><circle cx="24" cy="24" r="11" fill="none" stroke="#F0B94A" stroke-width="1.5"/></svg>';
 if(kind==='moon')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M31 5a19 19 0 1 0 12 33A16 16 0 0 1 31 5z" fill="#FBE9B7"/><path d="M31 5a19 19 0 1 0 12 33A16 16 0 0 1 31 5z" fill="none" stroke="#EBD08C" stroke-width="1.5"/><circle cx="17" cy="27" r="2.6" fill="#EBD08C"/><circle cx="24" cy="38" r="1.8" fill="#EBD08C"/><circle cx="14" cy="17" r="1.6" fill="#EBD08C"/></svg>';
 if(kind==='stars')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="m0-9 2.6 5.6 6.2.8-4.5 4.3 1.1 6.1L0 4.3-5.4 7.8l1.1-6.1-4.5-4.3 6.2-.8z" transform="translate(17 19) scale(1.45)" fill="#FCD866"/><path d="m0-9 2.6 5.6 6.2.8-4.5 4.3 1.1 6.1L0 4.3-5.4 7.8l1.1-6.1-4.5-4.3 6.2-.8z" transform="translate(35 13) scale(.85)" fill="#FBE08A"/><path d="m0-9 2.6 5.6 6.2.8-4.5 4.3 1.1 6.1L0 4.3-5.4 7.8l1.1-6.1-4.5-4.3 6.2-.8z" transform="translate(34 35) scale(1.05)" fill="#F8C548"/></svg>';
 if(kind==='earth')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#9CCBE8"/><path d="M13 16q6-5 11-1t-1 9q-4 3-6 8-5-4-6-10z" fill="#A9C66F"/><path d="M29 27q6-3 10 2t-3 9q-7 0-7-11z" fill="#A9C66F"/><ellipse cx="17" cy="14" rx="3" ry="4.5" fill="#FFFFFF" opacity=".45"/></svg>';
 if(kind==='tree')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><rect x="21" y="29" width="6" height="15" rx="2.4" fill="#B9825A"/><circle cx="24" cy="19" r="13" fill="#A9C66F"/><circle cx="14" cy="27" r="8.5" fill="#9DBD62"/><circle cx="34" cy="27" r="8.5" fill="#9DBD62"/><circle cx="19" cy="14" r="4" fill="#FFFFFF" opacity=".35"/></svg>';
 if(kind==='animal')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="18" cy="11" rx="4" ry="10" fill="#F3E3D3"/><ellipse cx="30" cy="11" rx="4" ry="10" fill="#F3E3D3"/><ellipse cx="18" cy="12" rx="1.9" ry="6.5" fill="#F6B8C4"/><ellipse cx="30" cy="12" rx="1.9" ry="6.5" fill="#F6B8C4"/><ellipse cx="24" cy="37" rx="13" ry="9" fill="#F3E3D3"/><circle cx="24" cy="25" r="11" fill="#F8EBDD"/><circle cx="20" cy="24" r="1.9" fill="#3A2620"/><circle cx="28" cy="24" r="1.9" fill="#3A2620"/><ellipse cx="24" cy="28.5" rx="2" ry="1.4" fill="#F28B9A"/><circle cx="16.5" cy="28" r="2.2" fill="#F7A39A" opacity=".7"/><circle cx="31.5" cy="28" r="2.2" fill="#F7A39A" opacity=".7"/></svg>';
 if(kind==='ocean')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M2 22q5.5-8 11 0t11 0t11 0t11 0v22H2z" fill="#BFE0F2"/><path d="M2 30q5.5-8 11 0t11 0t11 0t11 0v14H2z" fill="#8CC4E6"/><path d="M2 38q5.5-7 11 0t11 0t11 0t11 0v6H2z" fill="#6FB1DC"/><circle cx="12" cy="14" r="2" fill="#FFFFFF" opacity=".8"/><circle cx="34" cy="10" r="1.6" fill="#FFFFFF" opacity=".8"/><circle cx="26" cy="17" r="1.3" fill="#FFFFFF" opacity=".8"/></svg>';
 if(kind==='flower')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 45V25" stroke="#8DB57A" stroke-width="3.4" stroke-linecap="round"/><path d="M24 38q-9-1-10-9 8 0 10 9zM24 36q9 0 10-8-8-1-10 8z" fill="#A9C66F"/><path d="M12 10l6 5 6-8 6 8 6-5v11a12 12 0 0 1-24 0z" fill="#F2A79E"/><path d="M24 7l6 8-6 6-6-6z" fill="#F7BFB8"/></svg>';
 if(kind==='people')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M7 46q0-10 17-10t17 10z" fill="#9CCBE8"/><circle cx="24" cy="23" r="14" fill="#F9D9B5"/><path d="M10 21a14 14 0 0 1 28 0q-7-9-14-8q-7-1-14 8z" fill="#6B4A3A"/><circle cx="19" cy="25" r="1.9" fill="#3A2620"/><circle cx="29" cy="25" r="1.9" fill="#3A2620"/><circle cx="15" cy="29" r="2.3" fill="#F7A39A" opacity=".8"/><circle cx="33" cy="29" r="2.3" fill="#F7A39A" opacity=".8"/><path d="M20.5 30q3.5 3 7 0" fill="none" stroke="#3A2620" stroke-width="1.6" stroke-linecap="round"/></svg>';
 if(kind==='wood')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="30" width="38" height="9" rx="4.5" fill="#B9825A"/><circle cx="40" cy="34.5" r="3.4" fill="#EBCFA6"/><circle cx="40" cy="34.5" r="1.3" fill="#C99466"/><rect x="9" y="19" width="30" height="9" rx="4.5" fill="#CC9667"/><circle cx="36" cy="23.5" r="3.4" fill="#EBCFA6"/><circle cx="36" cy="23.5" r="1.3" fill="#B9825A"/><rect x="14" y="8" width="21" height="9" rx="4.5" fill="#B9825A"/><circle cx="32" cy="12.5" r="3.4" fill="#EBCFA6"/><circle cx="32" cy="12.5" r="1.3" fill="#C99466"/></svg>';
 if(kind==='fire')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4c2 8 12 11 12 23a12 12 0 0 1-24 0c0-6 3-9 6-12 0 3 1 5 3 5-2-6-1-12 3-16z" fill="#F59B4B"/><path d="M24 22c1 5 7 7 7 13a7 7 0 0 1-14 0c0-4 2-6 4-8 0 2 1 3 3 3z" fill="#FBD36A"/><ellipse cx="22" cy="36" rx="2" ry="2.6" fill="#FFFFFF" opacity=".6"/></svg>';
 if(kind==='bread')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 31C3 14 15 9 24 9s21 5 19 22q0 7-7 7H12q-7 0-7-7z" fill="#E9B26B"/><path d="M13 21l4 8M24 17l4 9M34 21l4 7" stroke="#F8DDA8" stroke-width="3.4" stroke-linecap="round" fill="none"/><ellipse cx="24" cy="41" rx="17" ry="2.4" fill="#C99466" opacity=".4"/></svg>';
 if(kind==='knife')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 33 32 7c2-3 7-2 7 1 0 3-3 6-5 9L19 38z" fill="#D9DEE6"/><path d="M32 7c2-3 7-2 7 1 0 3-3 6-5 9z" fill="#BCC3CF"/><rect x="5" y="32" width="17" height="8" rx="4" transform="rotate(-34 13 36)" fill="#8A5A3C"/><circle cx="10" cy="37" r="1.2" fill="#E9C9A8"/><circle cx="15" cy="33" r="1.2" fill="#E9C9A8"/></svg>';
 if(kind==='talk')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="17" cy="18" rx="12" ry="10" fill="#F6B8C4"/><path d="M9 25l-3 9 11-5z" fill="#F6B8C4"/><ellipse cx="31" cy="29" rx="12" ry="10" fill="#9CCBE8"/><path d="M39 36l3 9-11-5z" fill="#9CCBE8"/><g fill="#FFFFFF"><circle cx="12" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/><circle cx="22" cy="18" r="1.8"/><circle cx="26" cy="29" r="1.8"/><circle cx="31" cy="29" r="1.8"/><circle cx="36" cy="29" r="1.8"/></g></svg>';
 if(kind==='share')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M3 45q0-11 11-11t11 11z" fill="#9CCBE8"/><path d="M23 45q0-11 11-11t11 11z" fill="#F2A79E"/><circle cx="14" cy="24" r="9" fill="#F9D9B5"/><circle cx="34" cy="24" r="9" fill="#F7CDAE"/><path d="M5 20q9-10 18-2v-4q-9-8-18 2z" fill="#6B4A3A"/><path d="M26 19q8-9 17-1l-1-4q-8-7-16 1z" fill="#4A3228"/><g fill="#3A2620"><circle cx="11" cy="24" r="1.4"/><circle cx="17" cy="24" r="1.4"/><circle cx="31" cy="24" r="1.4"/><circle cx="37" cy="24" r="1.4"/></g><path d="M12 28q2 2 4 0M32 28q2 2 4 0" stroke="#3A2620" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M24 9c-1-2-4-1-3 1 .5 1.4 3 3 3 3s2.5-1.6 3-3c1-2-2-3-3-1z" fill="#E8628F"/></svg>';
 if(kind==='leaf')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40q0-26 30-30 2 26-24 32z" fill="#A9C66F"/><path d="M10 38Q20 24 34 14" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".75"/><path d="M40 8q4-2 5 2" fill="none" stroke="#9CCBE8" stroke-width="2.4" stroke-linecap="round"/></svg>';
 if(kind==='kite')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4 38 19 24 34 10 19z" fill="#F6B8C4"/><path d="M24 4 38 19H24z" fill="#FBE3A0"/><path d="M10 19H24V34z" fill="#C6E2B0"/><path d="M24 34c-4 4 4 7 0 11" fill="none" stroke="#B79A8A" stroke-width="2" stroke-linecap="round"/><path d="M21 40h-4l2-3zM30 41h4l-2 3z" fill="#B7A8EE"/></svg>';
 if(kind==='rock')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 38q2-14 14-16 8-6 17 1 7 4 8 15z" fill="#C9BFB4"/><path d="M13 36q2-8 9-9" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".6"/><ellipse cx="24" cy="40" rx="18" ry="3" fill="#B8AB9E" opacity=".5"/></svg>';
 if(kind==='heart')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 41S8 31.5 8 19.5A8.5 8.5 0 0 1 24 15a8.5 8.5 0 0 1 16 4.5C40 31.5 24 41 24 41z" fill="#F2A79E"/><ellipse cx="17" cy="19" rx="3" ry="4" fill="#FFFFFF" opacity=".5"/></svg>';
 if(kind==='cross')return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M8 42q16-9 32 0z" fill="#A9C66F"/><rect x="21" y="6" width="6" height="34" rx="2" fill="#7A5C4E"/><rect x="12" y="14" width="24" height="6" rx="2" fill="#7A5C4E"/><g stroke="#F8C548" stroke-width="2" stroke-linecap="round"><path d="M24 2v2M14 6l1.5 1.5M34 6l-1.5 1.5"/></g></svg>';
 return '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 30c4-1 8-5 12-5h8a3 3 0 0 1 0 6h-6" fill="none" stroke="#F2C3A0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 18c-4 1-8 5-12 5h-8a3 3 0 0 1 0-6h6" fill="none" stroke="#FBD9BF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 12.5c-.8-1.3-3-.8-2.6.8.3 1 2.6 2.4 2.6 2.4s2.3-1.4 2.6-2.4c.4-1.6-1.8-2.1-2.6-.8z" fill="#E8628F"/></svg>';
}
function qBody(q,i,v){
 var h='',sel,on;
 var en=function(x){return isEn()?'':'<span style="display:block;font-size:12px;font-weight:400;color:#75685F;margin-top:2px">'+x+'</span>';};
 var ol=function(o){return isEn()?o[1]:o[0]+en(o[1]);};
 if(q.type==='draw'){var stk=((S.qink||{})[ansKey(i)])||[];h+='<button type="button" class="qdraw'+(stk.length?' has':'')+'" data-a="qdraw" data-v="'+i+'" aria-label="'+(stk.length?t('내 그림 열어서 고치기'):t('그림 그리기 시작'))+'">'+(stk.length?inkSvg(stk,150).replace('xMinYMin','xMidYMid')+'<span class="inkedit">'+ico(IC.pen,14)+'</span>':'<span class="qdraw-empty">'+ico(IC.pen,28,'#7A3A35')+'<b>'+t('눌러서 그림을 그려 보세요')+'</b><span>'+t('손가락, 애플펜슬, 마우스로 그릴 수 있어요')+'</span></span>')+'</button>';}
 else if(q.type==='single'||q.type==='pick'){
  q.opts.forEach(function(o,j){on=v===j;var cls=on?(q.type==='pick'?' good':(j===q.answer?' good':' bad')):'';
   h+='<button type="button" class="opt'+cls+'" data-a="qs" data-v="'+i+':'+j+'" aria-pressed="'+on+'"><span style="display:flex;gap:10px;align-items:flex-start">'+(q.star?'<span style="flex-shrink:0;margin-top:1px">'+(on?star5(22,'#F8C548'):star5(22,'#E4DDD3'))+'</span>':'')+'<span>'+(q.type==='single'?['①','②','③','④'][j]+' ':'')+ol(o)+'</span></span></button>';});
 }else if(q.type==='single2'){
  q.groups.forEach(function(g,gi){h+='<div style="font-size:12px;font-weight:700;color:'+QCOL[i%4].lab+'">'+(q.groupLabels?q.groupLabels[gi]:g.label)+'</div>';g.opts.forEach(function(o,j){on=v[gi]===j;h+='<button type="button" class="opt'+(on?(j===g.answer?' good':' bad'):'')+'" data-a="qg" data-v="'+i+':'+gi+':'+j+'" aria-pressed="'+on+'">'+['①','②'][j]+' '+ol(o)+'</button>';});});
 }else if(q.type==='multi'){
  q.opts.forEach(function(o,j){on=v.indexOf(j)>=0;h+='<button type="button" class="opt'+(on?(q.answer.indexOf(j)>=0?' good':' bad'):'')+'" data-a="qm" data-v="'+i+':'+j+'" aria-pressed="'+on+'"><span style="display:flex;gap:10px;align-items:flex-start"><span class="tick'+(on?' on':'')+'">'+(on?chk(14,3.4):'')+'</span><span>'+ol(o)+'</span></span></button>';});
 }else if(q.type==='pickmany'){
  h+='<div style="display:grid;grid-template-columns:repeat('+(q.opts.length===3||q.opts.length===6?3:2)+',minmax(0,1fr));gap:8px">';q.opts.forEach(function(o,j){on=v.indexOf(j)>=0;h+='<button type="button" class="pic'+(on?(q.answer&&q.answer.indexOf(j)<0?' on bad':' on'):'')+'"'+(on&&q.xmark?' style="border-color:#D98C84;background:#FBE9E6"':'')+' data-a="qm" data-v="'+i+':'+j+'" aria-pressed="'+on+'">'+qIcon(o[2])+'<span style="font-size:12px;font-weight:700;line-height:1.35">'+(isEn()?o[1]:o[0])+'</span>'+(on?'<span class="picchk"'+(q.xmark?' style="background:#D98C84"':'')+'>'+(q.xmark?xmk(12):chk(12,3.6))+'</span>':'')+'</button>';});h+='</div>';
 }else if(q.type==='ox'){
  q.items.forEach(function(it,k){h+='<div class="ox"><p>'+ol(it)+'</p>'+['O','X'].map(function(x){on=v[k]===x;return '<button type="button" class="oxb'+(on?(it[2]===x?' good':' bad'):'')+'" data-a="qox" data-v="'+i+':'+k+':'+x+'" aria-label="'+(x==='O'?''+t('맞아요')+'':''+t('틀려요')+'')+'" aria-pressed="'+on+'">'+x+'</button>';}).join('')+'</div>';});
 }else if(q.type==='blanks'){
  var wd=function(w){var j=q.words.indexOf(w);return isEn()&&q.wordsEn&&j>=0?q.wordsEn[j]:w;};
  q.lines.forEach(function(ln){h+='<div style="font-size:16px;line-height:2.3">';ln.forEach(function(p){if(typeof p==='number'){var w=v[p];h+='<button type="button" class="blank'+(w?(w===q.answers[p]?' good':' bad'):'')+'" data-a="qc" data-v="'+i+':'+p+'" aria-label="'+t('빈칸')+(w?', '+wd(w):'')+'">'+(w?wd(w):'&#12288;')+'</button>';}else h+=p;});h+='</div>';});
  h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+q.words.map(function(w,j){return '<button type="button" class="word" data-a="qw" data-v="'+i+':'+j+'">'+wd(w)+'</button>';}).join('')+'</div>'+(qOk(q,v)?'':'<div class="meta">'+t('빈칸을 누르면 지울 수 있어요')+'</div>');
 }else if(q.type==='match'){
  var marks=['ⓐ','ⓑ','ⓒ'];
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
  var lefts='',rights='';
  q.left.forEach(function(o,l){var paired=v.pairs[l],isSel=v.sel===l,good=paired!==undefined&&paired===q.answer[l],bad=paired!==undefined&&!good;lefts+='<button type="button" class="opt match'+(isSel?' sel':good?' good':bad?' bad':'')+'" data-a="ql" data-v="'+i+':'+l+'" aria-pressed="'+isSel+'">'+['①','②','③'][l]+' '+ol(o)+(paired!==undefined?'<span class="pairtag">'+marks[paired]+'</span>':'')+'</button>';});
  q.right.forEach(function(o,r){rights+='<button type="button" class="opt match'+(v.sel!==null?' target':'')+'" data-a="qr" data-v="'+i+':'+r+'">'+marks[r]+' '+ol(o)+'</button>';});
  h+='<div style="display:flex;flex-direction:column;gap:8px">'+lefts+'</div><div style="display:flex;flex-direction:column;gap:8px">'+rights+'</div></div>';
  h+='<div class="meta">'+(v.sel!==null?''+t('이제 오른쪽에서 짝을 골라요')+'':''+t('왼쪽 문장을 먼저 눌러요')+'')+'</div>';
 }else if(q.type==='text'){
  h+='<label class="sr" for="qt-'+i+'">'+t('답 쓰기')+'</label><textarea id="qt-'+i+'" class="qtext'+(q.bubble?' bubble':'')+'" data-qt="'+i+'" rows="3" maxlength="160" placeholder="'+q.ph+'">'+esc(v||'')+'</textarea>'+handBox(q,i);
  if(q.examples)h+='<div class="row" style="gap:8px;flex-wrap:wrap">'+q.examples.map(function(e){return '<button type="button" class="exchip" data-a="qx" data-v="'+i+':'+e+'">'+e+'</button>';}).join('')+'</div>';
 }else if(q.type==='fill'){
  h+='<div style="font-size:16px;line-height:2.4;padding:12px 14px;border-radius:16px;background:#FFFFFF">';q.parts.forEach(function(p){if(typeof p==='number')h+='<input class="qfill" data-qf="'+i+':'+p+'" aria-label="'+t('빈칸 {n}',{n:p+1})+'" maxlength="40" value="'+esc(v[p]||'')+'">';else h+=p;});h+='</div>'+handBox(q,i);
 }
 return h;
}
function xmk(n){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round"/></svg>';}
function star5(n,c){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.3l-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z" fill="'+c+'"/></svg>';}
function qProg(st){return '<div class="between"><span class="meta" style="font-weight:500">'+t('오늘의 진행')+'</span><span style="font-size:13px;font-weight:700">'+t('{n} / {t} 문제',{n:st.n,t:st.total})+'</span></div><div style="display:grid;grid-template-columns:repeat('+st.total+',minmax(0,1fr));gap:6px;margin-top:8px">'+st.ok.map(function(o,i){var c=QCOL[i%4];return '<div><div style="height:10px;border-radius:5px;background:'+(o?c.full:c.pale)+'"></div><div style="font-size:10px;font-weight:700;color:'+c.num+';margin-top:3px">0'+(i+1)+'</div></div>';}).join('')+'</div>';}
/* the day's flow: questions → memory practice → "오늘 묵상 완료!" → celebration.
   Finishing before the memory practice asks first (the child can still finish without it). */
function qBtn(st){var all=st.n===st.total,code=lessonCode();
 if(all&&ui.q&&ui.q.finAsk&&!ui.q.shown&&!memDone(code,qDay()))return '<div class="finask" role="group" aria-label="'+t('아직 오늘의 암송 연습을 안 했어요')+'"><div class="disp" style="font-size:19px;line-height:1.4">'+t('아직 오늘의 암송 연습을 안 했어요')+'</div><div style="font-size:13px;color:#5E514A">'+t('암송까지 마치고 묵상을 완료해 볼까요?')+'</div><button type="button" class="btn dark" data-a="memOpen" data-v="'+code+'" style="height:50px;font-size:17px">'+t('암송 연습하러 가기')+'</button><button type="button" class="ghost" data-a="finish" data-v="force">'+t('오늘은 암송 없이 완료할게요')+'</button></div>';
 return '<button type="button" class="btn '+(all?'orange':'off')+'" data-a="finish">'+(all?''+t('오늘 묵상 완료!')+'':t('{n}문제 남았어요',{n:st.total-st.n}))+'</button>';}
V.quiz=function(){
 var st=qState(),L=st.L,code=lessonCode(),d=qDay(),isToday=d.getTime()===today().getTime(),LL=lessonL(code);
 var cards='';LL.qs.forEach(function(q,i){var c=QCOL[i%4],v=ui.q.v[i],ok=st.ok[i];
  cards+='<section id="qcard-'+i+'" style="border-radius:24px;padding:16px;display:flex;flex-direction:column;gap:10px;background:'+c.bg+';border:2px solid '+(ok?c.full:'transparent')+'"><div class="row" style="gap:8px"><span class="chip" style="background:'+c.full+';color:'+c.chip+'">0'+(i+1)+'</span><span style="font-size:12px;font-weight:700;color:'+c.lab+'">'+vrefs(q.label)+'</span><span class="donecheck" id="qchk-'+i+'"'+(ok?'':' hidden')+'>'+chk(13,3.6)+'</span>'+('speechSynthesis' in window?'<button type="button" class="qlisten'+(qSpeak.i===i?' on':'')+'" data-a="qspeak" data-v="'+i+'" aria-pressed="'+(qSpeak.i===i)+'" aria-label="'+t('질문 소리로 듣기')+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg><b>'+(qSpeak.i===i?t('멈추기'):t('읽어 주기'))+'</b></button>':'')+'</div><div style="font-size:15px;line-height:1.6;font-weight:500">'+q.q+(isEn()?'':'<span style="display:block;font-size:12px;font-weight:400;color:#75685F;margin-top:2px">'+q.en+'</span>')+'</div>'+(q.helpbox?'<div class="hintbox" style="display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:16px;background:#FFFFFF;border-left:5px solid #E9B84C;box-shadow:0 1px 0 rgba(0,0,0,.04)"><div style="font-size:12px;font-weight:700;color:#8A6410;letter-spacing:.2px">💡 '+q.helpbox.title+'</div>'+q.helpbox.items.map(function(h){return '<div style="font-size:14px;line-height:1.5">'+(h[1]?'<b style="color:#6E5410">'+h[0]+'</b> · '+h[1]:h[0])+'</div>';}).join('')+'</div>':'')+qBody(q,i,v)+'<div class="fb" id="qfb-'+i+'"'+(ok?'':' hidden')+'>'+vrefs(q.ok)+moreBox(q.more)+'</div>'+(qWrong(q,v)&&q.no?'<div class="fb no">'+vrefs(q.no)+'</div>':'')+'</section>';});
 return '<div class="stack">'+
 '<div class="row">'+backBtn('go','home',''+t('뒤로')+'','')+'<div><div style="font-size:11px;font-weight:700;letter-spacing:.06em;color:'+L.ink+'">'+L.tag+'</div><h1 class="disp" style="font-size:20px">'+dayFull(d.getDay()<1||d.getDay()>5?5:d.getDay())+' · '+LL.name+'</h1><div class="meta">'+(isEn()?LL.en:L.title+' · '+L.en)+'</div></div></div>'+
 (!isToday?'<div class="chip" style="align-self:flex-start;background:#FFFFFF;color:#5E514A;border:2px dashed #CBBFB3">'+(d>today()?t('관리자 미리 보기')+' · ':'')+t('{d} 큐티로 기록돼요',{d:mdDay(d)})+'</div>':'')+
 '<div id="qprog">'+qProg(st)+'</div>'+actCard(L)+cards+(st.n===st.total?foundCard(L):'')+confCard(L)+prayCard(L)+memQuizCard()+'<div id="qbtn">'+qBtn(st)+'</div></div>';
};
/* all questions answered: point to the next step (memory practice, or the finish button if it's done) */
function quizAllDone(scroll){
 if(memDone(lessonCode(),qDay())){var b=document.querySelector('#qbtn .btn');if(b)b.classList.add('nudge');toast(t('다 풀었어요! 이제 ‘오늘 묵상 완료!’를 눌러요'));return;}
 var mb=document.querySelector('#memcard .btn');if(mb)mb.classList.add('nudge');toast(t('다 풀었어요! 이제 오늘의 암송 연습을 해요'));
 if(scroll){var c=document.getElementById('memcard');if(c)c.scrollIntoView({block:'center',behavior:'smooth'});}
}
function quizChrome(){
 var st=qState();
 var p=document.getElementById('qprog');if(p)p.innerHTML=qProg(st);
 if(st.n!==st.total&&ui.q)ui.q.finAsk=false;
 var b=document.getElementById('qbtn');if(b)b.innerHTML=qBtn(st);
 st.ok.forEach(function(o,i){var c=document.getElementById('qcard-'+i),k=document.getElementById('qchk-'+i),f=document.getElementById('qfb-'+i);if(c)c.style.borderColor=o?QCOL[i%4].full:'transparent';if(k)k.hidden=!o;if(f)f.hidden=!o;});
 if(st.n===st.total&&ui.q&&!ui.q.allSeen&&!ui.q.shown){ui.q.allSeen=true;quizAllDone(false);}
}

/* ===================== Bible verse pop-up for references in the daily QT =====================
   Colossians text: chapter 1:13-20 comes from VERSES; the other referenced verses are below
   (개역개정 checked against the Korean Bible Society text, ESV against esv.org). */
var BIBLE_MORE={
 2:{6:['그러므로 너희가 그리스도 예수를 주로 받았으니 그 안에서 행하되','Therefore, as you received Christ Jesus the Lord, so walk in him,'],
    7:['그 안에 뿌리를 박으며 세움을 받아 교훈을 받은 대로 믿음에 굳게 서서 감사함을 넘치게 하라','rooted and built up in him and established in the faith, just as you were taught, abounding in thanksgiving.'],
    8:['누가 철학과 헛된 속임수로 너희를 사로잡을까 주의하라 이것은 사람의 전통과 세상의 초등학문을 따름이요 그리스도를 따름이 아니니라','See to it that no one takes you captive by philosophy and empty deceit, according to human tradition, according to the elemental spirits of the world, and not according to Christ.']},
 3:{12:['그러므로 너희는 하나님이 택하사 거룩하고 사랑 받는 자처럼 긍휼과 자비와 겸손과 온유와 오래 참음을 옷 입고','Put on then, as God’s chosen ones, holy and beloved, compassionate hearts, kindness, humility, meekness, and patience,'],
    13:['누가 누구에게 불만이 있거든 서로 용납하여 피차 용서하되 주께서 너희를 용서하신 것 같이 너희도 그리하고','bearing with one another and, if one has a complaint against another, forgiving each other; as the Lord has forgiven you, so you also must forgive.'],
    14:['이 모든 것 위에 사랑을 더하라 이는 온전하게 매는 띠니라','And above all these put on love, which binds everything together in perfect harmony.']}
};
function passage(bk,ch,a,b){var out=[],B=CUR.bible&&CUR.bible[bk]&&CUR.bible[bk][ch],en=isEn();for(var n=a;n<=b;n++){var v=B&&B[n];if(v&&(en?v[1]:v[0]))out.push({n:n,ko:v[0],en:v[1]});}return out;}
function refText(bk,ch,a,b){var nm=BKN[bk]||BKN[CUR.code];return isEn()?nm[1]+' '+ch+':'+a+(b>a?'–'+b:''):nm[0]+' '+ch+':'+a+(b>a?'-'+b:'');}
function vbtn(label,bk,ch,a,b){ch=+ch||1;a=+a;b=+(b||a);if(!passage(bk,ch,a,b).length)return label;
 return '<button type="button" class="vref" data-a="verse" data-v="'+bk+':'+ch+':'+a+'-'+b+'" aria-label="'+t('{r} 말씀 보기',{r:refText(bk,ch,a,b)})+'" aria-haspopup="dialog">'+label+'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 1-2-2z"/><path d="M13 3h5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-5z"/></svg></button>';}
/* turn verse references inside lesson text into buttons (one pass, so nothing is linked twice).
   A reference without a book name belongs to this week's book; "갈 3:28", "Gal 3:28" etc. name another book. */
function vrefs(s){if(!s)return s;
 if(isEn()){s=s.replace(/vv\. (\d+), (\d+)/g,'v. $1, v. $2');return s.replace(/(?:(John|1 Corinthians|1 Peter|2 Peter|Colossians|Galatians|Philemon|Hebrews|Genesis|Joshua|James|1 Cor|1 Pet|2 Pet|Col|Gal|Phlm|Heb|Gen|Josh|Jas)\.? )?(\d+):(\d+)(?:[–-](\d+))?|\b(?:vv?\.|verses?) (\d+)(?:[–-](\d+))?/g,function(m,bn,c,a,b,a2,b2){return c?vbtn(m,bn?BK_EN[bn]:CUR.code,c,a,b):vbtn(m,CUR.code,(CUR.book&&CUR.book.ch)||1,a2,b2);});}
 s=s.replace(/(\d+(?:-\d+)?), (\d+(?:-\d+)?절)/g,'$1절, $2');
 return s.replace(/(요한복음|고린도전서|베드로전서|베드로후서|골로새서|갈라디아서|빌레몬서|히브리서|창세기|야고보서|여호수아|고전|벧전|벧후|골|갈|몬|히|창|약) (\d+):(\d+)(?:[–-](\d+))?|(?:(\d+)장 )?(\d+)(?:-(\d+))?절|(\d+):(\d+)(?:[–-](\d+))?/g,function(m,bn,c,a,b,c2,a2,b2,c3,a3,b3){if(bn)return vbtn(m,BK_KO[bn],c,a,b);if(a2)return vbtn(m,CUR.code,c2||(CUR.book&&CUR.book.ch)||1,a2,b2);return vbtn(m,CUR.code,c3,a3,b3);});}
function versePop(){var v=ui.verse;if(!v)return '';var ps=passage(v.bk,v.ch,v.a,v.b),en=isEn();
 return '<div class="overlay" data-a="verseClose" id="vpop"><div class="dialog vdlg" data-a="noop" role="dialog" aria-modal="true" aria-labelledby="vtitle">'+
 '<button type="button" class="icon-btn vclose" data-a="verseClose" aria-label="'+t('닫기')+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A2620" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>'+
 '<span class="chip" style="background:#FBEBB8;color:#6E5410">'+star4(12,'#E0A82E')+t('오늘의 말씀')+'</span>'+
 '<h2 class="disp" id="vtitle" style="font-size:24px;line-height:1.3">'+refText(v.bk,v.ch,v.a,v.b)+'</h2><div class="meta" style="margin-top:-4px">'+(en?'ESV':t('개역개정'))+'</div>'+
 '<div class="vbody">'+ps.map(function(x){return '<div class="verse"><span class="vn">'+x.n+'</span><div class="vt">'+(en?x.en:x.ko)+'</div></div>';}).join('')+'</div>'+
 '<button type="button" class="btn dark" data-a="verseClose" style="height:50px;font-size:18px;margin-top:6px">'+t('다 읽었어요!')+'</button></div></div>';}

/* ===================== Thank-you notes: typing + handwriting ===================== */
var NOTE_COLS={mon:['#F6D6D1','#7A3A35'],tue:['#E1DBF8','#4F4290'],wed:['#DCE7C6','#44572A'],thu:['#FBE3D2','#8A4A22'],fri:['#FBEBB8','#6E5410']};
function ico(p,n,c,sw){return '<svg width="'+(n||18)+'" height="'+(n||18)+'" viewBox="0 0 24 24" fill="none" stroke="'+(c||'currentColor')+'" stroke-width="'+(sw||2.2)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';}
var IC={
 kb:'<rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8"/>',
 pen:'<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="m14.5 5.5 3 3"/>',
 eraser:'<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 check:'<path d="M20 6 9 17l-5-5"/>'
};
function inkSvg(st,h){
 /* saved handwriting -> small SVG preview; coordinates are stored relative to page width so nothing is distorted */
 if(!st||!st.length)return '';
 var maxY=0.3,paths='';
 st.forEach(function(s){var p=s.p,d='',ws=0,n=0;for(var i=0;i<p.length;i+=3){var x=p[i]/1e4,y=p[i+1]/1e4;if(y>maxY)maxY=y;d+=(i?'L':'M')+x.toFixed(4)+' '+y.toFixed(4);ws+=p[i+2];n++;}
  var w=s.w*(0.55+0.9*(n?ws/n/100:0.5));paths+='<path d="'+d+'" fill="none" stroke="'+s.c+'" stroke-width="'+w.toFixed(4)+'" stroke-linecap="round" stroke-linejoin="round"/>';});
 return '<svg width="100%" height="'+h+'" viewBox="0 0 1 '+(maxY+0.04).toFixed(3)+'" preserveAspectRatio="xMinYMin meet" aria-hidden="true">'+paths+'</svg>';
}
V.thanks=function(){
 var W=week(),n=weekDone();
 var notes='';W.days.filter(function(d){return d.wd>=1&&d.wd<=5;}).forEach(function(d){
  var lk=d.date>today()&&!adminPreview();
  var c=CODE[d.wd],isT=d.date.getTime()===W.t.getTime(),k=W.wk+'-'+c,col=NOTE_COLS[c],mode=S.noteMode[k]||'type',ink=S.ink[k],hasInk=!!(ink&&ink.length),hasTxt=!!S.notes[k];
  var tab=function(m,label,icon,has){var on=mode===m;return '<button type="button" class="ntab'+(on?' on':'')+'" data-a="thMode" data-v="'+k+'|'+m+'" aria-pressed="'+on+'" style="'+(on?'color:#FFFFFF':'color:'+col[1])+'">'+ico(icon,15)+label+(has&&!on?'<b class="ndot" aria-label="'+t('저장된 노트 있음')+'"></b>':'')+'</button>';};
  var body=mode==='hand'
   ?'<button type="button" class="inkprev" data-a="inkOpen" data-v="'+k+'" aria-label="'+(hasInk?t('{d} 손글씨 감사 노트 열기',{d:dayFull(d.wd)}):t('{d} 손글씨 감사 노트 쓰기',{d:dayFull(d.wd)}))+'">'+(hasInk?inkSvg(ink,46):'<span class="inkempty">'+ico(IC.pen,18,col[1])+''+t('눌러서 크게 써 보세요')+'</span>')+(hasInk?'<span class="inkedit">'+ico(IC.pen,14)+'</span>':'')+'</button>'
   :'<div class="ntxt'+(noteCanDone(k)?' can':'')+'"><textarea id="n-'+c+'" data-note="'+k+'" rows="2" maxlength="120" placeholder="'+t('{d}, 하나님께 감사한 일',{d:dayFull(d.wd)})+'">'+esc(S.notes[k]||'')+'</textarea><button type="button" class="ndone" data-a="noteDone" data-v="'+k+'"'+(noteCanDone(k)?'':' hidden')+'>'+ico(IC.check,14,'#FFFFFF',3)+t('다 썼어요')+'</button></div>';
  notes+='<div class="note" style="background:'+col[0]+';'+(isT?'box-shadow:inset 0 0 0 2px #4A2C25':'')+'"><span class="nstk" id="stk-'+k+'">'+(S.stickers[k]?stickerSvg(c,26):'')+'</span><label for="n-'+c+'" class="npot" style="color:'+col[1]+'"><span class="fpwrap" id="fp-'+k+'">'+flowerSvg(c,S.stickers[k]?'bloom':'sprout',86,d.date)+'</span><span class="sr">'+dayFull(d.wd)+' '+(isT?t('오늘'):dnum(d.date))+', </span><span class="sr" id="fps-'+k+'">'+flowerLabel(k)+'</span></label><div class="nbody">'+(lk?'<div class="nlock"><span class="lockic">'+lockI(18)+'</span><span>'+t('아직 오지 않은 날이에요 · 그날 쓸 수 있어요')+'</span></div>':'<div class="ntabs" role="group" aria-label="'+t('쓰는 방법')+'" style="--nc:'+col[1]+'">'+tab('type',''+t('키보드로 쓰기')+'',IC.kb,hasTxt)+tab('hand',''+t('손글씨로 쓰기')+'',IC.pen,hasInk)+'</div>'+body)+'</div></div>';
 });
 return '<div class="stack"><div style="padding-top:6px"><h1 class="disp h1">'+t('감사 노트')+'</h1><div class="meta">Things I Thank God For</div></div>'+
 wkThanksBar()+stkBanner()+
 '<div class="stack" style="gap:10px">'+notes+'</div></div>';
};

/* ===================== Thank-you flowers =====================
   Each weekday note has its own flowerpot: a sprout until that day's note is complete, then a bloomed flower.
   "Bloomed" is the day's sticker record (S.stickers[week-day key]), so flowers and stickers share one saved,
   account-synced completion status, a new week starts with fresh sprouts, and nothing can be rewarded twice.
   The growing animation plays only at the moment a note is newly completed. */
var FLW={mon:['#F4B3AB','#E8828A','round','#F8C548','#FFFFFF'],tue:['#C9BCF2','#9B8AE3','tulip','#F2A79E'],wed:['#BFD892','#86AE55','round','#9CCBE8','#FFFFFF'],thu:['#F7C1A6','#E58650','tulip','#B7A8EE'],fri:['#FAD77A','#E9B03A','round','#F2A79E','#FFFFFF']};
function flowerSvg(c,state,w,d){
 /* viewBox 100x120: a round, solid-color flowerpot with a pill-shaped name sign (day + date), and the plant above it */
 var f=FLW[c]||FLW.mon,g=state==='grow',en=isEn(),h=Math.round(w*1.2);
 var day=en?DAY_EN[CODE.indexOf(c)]:LABEL[CODE.indexOf(c)]+'요일',sub=d?(d.getTime()===today().getTime()?t('오늘'):(en?MON_EN[d.getMonth()]+' '+d.getDate():(d.getMonth()+1)+'.'+d.getDate())):'',isT=sub===t('오늘');
 var face=function(x,y){return '<circle cx="'+(x-2.8)+'" cy="'+y+'" r="1.15" fill="#3A2620"/><circle cx="'+(x+2.8)+'" cy="'+y+'" r="1.15" fill="#3A2620"/><path d="M'+(x-2)+' '+(y+2.6)+'q2 1.8 4 0" fill="none" stroke="#3A2620" stroke-width="1.1" stroke-linecap="round"/>';};
 var sprout='<g class="fp-sprout"><path d="M50 58V47" stroke="#6F9A47" stroke-width="3.6" stroke-linecap="round"/><path d="M50 50C46 40 36 37 29 41c2 8 11 12 21 9z" fill="#8DB061"/><path d="M50 48c4-11 15-14 22-9-2 9-12 13-22 9z" fill="#A9C66F"/></g>';
 var plant;
 if(state!=='sprout'){
  var head='';
  if(f[2]==='tulip')head='<path class="fp-pet" d="M35 22c0-9 3-15 7-18l8 7 8-7c4 3 7 9 7 18a15 15 0 0 1-30 0z" fill="'+f[3]+'"/><ellipse cx="41" cy="17" rx="2.4" ry="4.6" fill="#FFFFFF" opacity=".4"/>'+face(50,25);
  else{for(var i=0;i<5;i++){var a=(i*72-90)*Math.PI/180;head+='<circle class="fp-pet" style="--d:'+(i*.08).toFixed(2)+'s" cx="'+(50+11.5*Math.cos(a)).toFixed(1)+'" cy="'+(22+11.5*Math.sin(a)).toFixed(1)+'" r="10.5" fill="'+f[3]+'"/>';}head+='<circle cx="50" cy="22" r="8" fill="'+f[4]+'"/>'+face(50,21.5);}
  plant=(g?sprout:'')+'<path class="fp-stem" d="M50 58V30" stroke="#6F9A47" stroke-width="3.8" stroke-linecap="round" fill="none"/>'+
   '<path class="fp-leaf fp-l" d="M50 51C46 41 36 38 29 42c2 8 11 12 21 9z" fill="#8DB061"/><path class="fp-leaf fp-r" d="M50 44c4-10 14-13 21-9-2 8-11 12-21 9z" fill="#A9C66F"/>'+
   '<g class="fp-head">'+head+'</g>'+
   (g?'<g class="fp-spark"><path d="m14 18 1.8 4.4 4.4 1.8-4.4 1.8L14 30.4l-1.8-4.4-4.4-1.8 4.4-1.8z" fill="#F8C548"/><path d="m86 8 1.5 3.5 3.5 1.5-3.5 1.5L86 18l-1.5-3.5L81 13l3.5-1.5z" fill="#F8C548"/><path d="m84 40 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#FFFFFF"/></g>':'');
 }else plant=sprout;
 var pot='<ellipse cx="50" cy="117.5" rx="30" ry="2.4" fill="rgba(74,44,37,.12)"/>'+
  '<path d="M15 70h70v12c0 19-12 34-28 34H43c-16 0-28-15-28-34z" fill="'+f[0]+'"/>'+
  '<ellipse cx="50" cy="61" rx="33" ry="6.5" fill="#6B4A3C"/>'+
  '<rect x="9" y="60" width="82" height="17" rx="8.5" fill="'+f[1]+'"/><rect x="16" y="63.5" width="18" height="4" rx="2" fill="#FFFFFF" opacity=".4"/>'+
  '<circle cx="21" cy="96" r="4" fill="'+f[1]+'" opacity=".45"/><circle cx="79" cy="96" r="4" fill="'+f[1]+'" opacity=".45"/>'+
  '<rect x="28" y="'+(sub?83:86)+'" width="44" height="'+(sub?26:20)+'" rx="'+(sub?13:10)+'" fill="'+(isT?'#FBEBB8':'#FFFFFF')+'"/>'+
  '<text x="50" y="'+(sub?95.5:99.5)+'" text-anchor="middle" font-family="Jua, sans-serif" font-size="'+(en?11.5:11)+'" fill="#3A2620">'+day+'</text>'+
  (sub?'<text x="50" y="105" text-anchor="middle" font-family="Noto Sans KR, sans-serif" font-weight="700" font-size="7.5" fill="'+(isT?'#6E5410':'#75685F')+'">'+sub+'</text>':'');
 return '<svg class="fpot'+(g?' grow':'')+'" width="'+w+'" height="'+h+'" viewBox="0 0 100 120" aria-hidden="true">'+plant+pot+'</svg>';
}
function flowerLabel(k){return S.stickers[k]?t('꽃이 피었어요'):t('새싹이에요');}
/* the typed note's "done" button shows only while the note is written but not yet completed */
function noteCanDone(k){return !S.stickers[k]&&(S.notes[k]||'').trim().length>=3;}
function bloomFlower(k){
 var c=k.split('-').pop(),fp=document.getElementById('fp-'+k);if(fp)fp.innerHTML=flowerSvg(c,'grow',86,keyDate(k));
 var sr=document.getElementById('fps-'+k);if(sr)sr.textContent=flowerLabel(k);
 var ta=document.querySelector('[data-note="'+k+'"]'),w=ta&&ta.parentNode;
 if(w&&w.classList.contains('ntxt')){w.classList.remove('can');var b=w.querySelector('.ndone');if(b)b.hidden=true;}
 var W=week();if(k.indexOf(W.wk+'-')===0&&weekStickers(W)>=5)setTimeout(gardenParty,2300);
}
function gardenParty(){
 if(view!=='thanks')return;
 var el=document.createElement('div');el.className='fpfx';el.setAttribute('aria-hidden','true');el.innerHTML=confetti();document.body.appendChild(el);
 toast(t('감사 꽃 5송이가 모두 피었어요!'));
 setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},3400);
}

/* ---- Full-screen handwriting notebook ---- */
var Ink=(function(){
 var COLORS=[['#3A2620','갈색'],['#E0743A','주황'],['#6F9A47','초록'],['#7B68D0','보라'],['#E8628F','분홍']];
 var cfg=null,el,cv,ctx,key,strokes,undoS,redoS,tool,color,cur,dpr,Wpx,Hpx,penSeen,active,dirty,erased,lastDownT=0,lastEvT=0,lastCancelT=0,tid=null,ro=null,fitTries=0;
 function snap(){return JSON.stringify(strokes);}
 function open(k,o){
  cfg=o||null;key=k;strokes=JSON.parse(JSON.stringify(cfg?(cfg.get()||[]):(S.ink[k]||[])));undoS=[];redoS=[];tool='pen';color=COLORS[0][0];cur=null;penSeen=false;active=null;dirty=false;lastDownT=0;lastEvT=0;lastCancelT=0;tid=null;fitTries=0;
  var c=k.split('-').pop(),col=NOTE_COLS[c]||['#E1DBF8','#4F4290'],W=week(),d=W.days.filter(function(x){return CODE[x.wd]===c;})[0]||W.days[0];
  el=document.createElement('div');el.className='ink';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',cfg?cfg.label:t('{d} 손글씨 감사 노트',{d:dayFull(d.wd)}));
  var sw='';COLORS.forEach(function(x,i){sw+='<button type="button" class="isw'+(i?'':' on')+'" data-ic="'+x[0]+'" aria-label="'+t('{c} 펜',{c:t(x[1])})+'" style="--sw:'+x[0]+'"></button>';});
  el.innerHTML='<div class="ink-in"><div class="ink-top"><button type="button" class="icon-btn" data-ik="close" aria-label="'+(cfg?cfg.closeLabel:t('닫고 감사 노트로 돌아가기'))+'">'+ico(IC.x,20,'#3A2620',2.6)+'</button><div style="flex:1;min-width:0;display:flex;align-items:center;gap:8px">'+(cfg?cfg.chip:'<span class="chip" style="background:'+col[0]+';color:'+col[1]+'">'+dayFull(d.wd)+' · '+md(d.date)+'</span><span class="disp ink-title">'+t('손글씨 감사 노트')+'</span>')+'</div><button type="button" class="ink-save" data-ik="save">'+ico(IC.check,18,'#FFFFFF',2.8)+''+t('저장')+'</button></div>'+
  (cfg&&cfg.ask?'<div class="ink-q">'+cfg.ask+'</div>':'')+'<div class="ink-tools" role="toolbar" aria-label="'+t('손글씨 도구')+'"><div class="itg"><button type="button" class="itb on" data-ik="pen" aria-label="'+t('펜')+'" aria-pressed="true">'+ico(IC.pen,20)+'<span>'+t('펜')+'</span></button><button type="button" class="itb" data-ik="eraser" aria-label="'+t('지우개')+'" aria-pressed="false">'+ico(IC.eraser,20)+'<span>'+t('지우개')+'</span></button></div><div class="itg isws">'+sw+'</div><div class="itg"><button type="button" class="itb" data-ik="undo" aria-label="'+t('되돌리기')+'">'+ico(IC.undo,20)+'</button><button type="button" class="itb" data-ik="redo" aria-label="'+t('다시 하기')+'">'+ico(IC.redo,20)+'</button><button type="button" class="itb" data-ik="clear" aria-label="'+t('모두 지우기')+'">'+ico(IC.trash,20)+'</button></div></div>'+
  '<div class="ink-page"><canvas aria-label="'+t('손글씨를 쓰는 곳')+'"></canvas><div class="ink-hint">'+(cfg?cfg.hint:t('여기에 하나님께 감사한 일을 써 보세요'))+'</div></div>'+
  '<div class="ink-ask" hidden></div></div>';
  document.body.appendChild(el);document.body.style.overflow='hidden';
  cv=el.querySelector('canvas');ctx=cv.getContext('2d');
  el.addEventListener('click',onClick);
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',onCancel);cv.addEventListener('lostpointercapture',up);
  /* some phones lose the pointer (system gesture, capture lost): finish the stroke from the document, and keep a touch-event path as a backup */
  document.addEventListener('pointerup',docUp);document.addEventListener('pointercancel',docUp);
  cv.addEventListener('touchstart',tStart,{passive:false});cv.addEventListener('touchmove',tMove,{passive:false});cv.addEventListener('touchend',tEnd);cv.addEventListener('touchcancel',tEnd);
  el.addEventListener('touchmove',function(e){if(!e.target.closest('.ink-tools'))e.preventDefault();},{passive:false});
  window.addEventListener('resize',fit);document.addEventListener('keydown',onKey);
  fit();updTools();
  /* layout can settle late on iPhones (toolbars, the open animation): measure again, and whenever the page size changes */
  setTimeout(fit,350);
  if(window.ResizeObserver){try{ro=new ResizeObserver(function(){fit();});ro.observe(el.querySelector('.ink-page'));}catch(x){ro=null;}}
  setTimeout(function(){var b=el&&el.querySelector('[data-ik=pen]');if(b)b.focus({preventScroll:true});},50);
 }
 function fit(){
  if(!el)return;var page=el.querySelector('.ink-page');dpr=Math.min(window.devicePixelRatio||1,3);
  Wpx=page.clientWidth;Hpx=page.clientHeight;if(!Wpx||!Hpx){if(fitTries++<40)setTimeout(fit,100);return;}fitTries=0;cv.width=Math.round(Wpx*dpr);cv.height=Math.round(Hpx*dpr);cv.style.width=Wpx+'px';cv.style.height=Hpx+'px';
  redraw();
 }
 function bg(){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,Wpx,Hpx);
  if(cfg&&cfg.plain)return;var gap=Wpx*0.1;ctx.lineWidth=1;ctx.strokeStyle='#E6DDD0';
  for(var y=gap*1.2;y<Hpx;y+=gap){ctx.beginPath();ctx.moveTo(0,Math.round(y)+0.5);ctx.lineTo(Wpx,Math.round(y)+0.5);ctx.stroke();}
  ctx.strokeStyle='#F2C3BC';ctx.beginPath();ctx.moveTo(Math.round(Wpx*0.08)+0.5,0);ctx.lineTo(Math.round(Wpx*0.08)+0.5,Hpx);ctx.stroke();
 }
 function seg(s,i){
  /* smooth quadratic segment ending at point i (flat array: x,y,pressure) */
  var p=s.p,S1=Wpx/1e4,x0,y0,cx,cy,x1,y1;
  var px=function(j){return p[j]*S1;},py=function(j){return p[j+1]*S1;};
  if(i===0){ctx.beginPath();ctx.arc(px(0),py(0),Math.max(0.6,s.w*Wpx*(0.55+0.9*p[2]/100)/2),0,7);ctx.fillStyle=s.c;ctx.fill();return;}
  var a=i-3,b=i;
  x0=a===0?px(0):(px(a-3)+px(a))/2;y0=a===0?py(0):(py(a-3)+py(a))/2;cx=px(a);cy=py(a);x1=(px(a)+px(b))/2;y1=(py(a)+py(b))/2;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);
  ctx.lineWidth=s.w*Wpx*(0.55+0.9*p[b+2]/100);ctx.strokeStyle=s.c;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 }
 function tail(s){var p=s.p,n=p.length;if(n<6)return;var S1=Wpx/1e4;ctx.beginPath();ctx.moveTo((p[n-6]*S1+p[n-3]*S1)/2,(p[n-5]*S1+p[n-2]*S1)/2);ctx.lineTo(p[n-3]*S1,p[n-2]*S1);ctx.lineWidth=s.w*Wpx*(0.55+0.9*p[n-1]/100);ctx.strokeStyle=s.c;ctx.lineCap='round';ctx.stroke();}
 function redraw(){bg();strokes.forEach(function(s){for(var i=0;i<s.p.length;i+=3)seg(s,i);tail(s);});var h=el.querySelector('.ink-hint');if(h)h.hidden=strokes.length>0||!!cur;}
 function pt(e){var r=cv.getBoundingClientRect();var pr=e.pointerType==='pen'?(e.pressure||0.5):0.5;return [Math.round((e.clientX-r.left)/Wpx*1e4),Math.round((e.clientY-r.top)/Wpx*1e4),Math.round(pr*100)];}
 function down(e){
  lastDownT=Date.now();
  if(e.pointerType==='pen')penSeen=true;
  /* palm rejection: once a pencil/stylus is used, ignore finger/palm touches; also ignore a very large contact (a palm).
     A fingertip can report a wide contact on some phones, so the limit is generous and needs both sides to be large. */
  if(e.pointerType==='touch'&&(penSeen||(e.width>120&&e.height>120)))return;
  if(active!==null){if(Date.now()-lastEvT>700)finishStray();else return;}
  lastEvT=Date.now();
  if(e.button&&e.button!==0)return;
  e.preventDefault();active=e.pointerId;try{cv.setPointerCapture(e.pointerId);}catch(x){}
  el.querySelector('.ink-hint').hidden=true;
  if(tool==='eraser'){erased=false;var b=snap();eraseAt(pt(e));cur={eraser:true,before:b};return;}
  cur={c:color,w:0.009,p:pt(e)};seg(cur,0);
 }
 function move(e){
  if(e.pointerId!==active||!cur)return;e.preventDefault();lastEvT=Date.now();
  var evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!evs.length)evs=[e];
  evs.forEach(function(ev){var q=pt(sane(ev,e)?ev:e);
   if(cur.eraser){eraseAt(q);return;}
   var p=cur.p,n=p.length;if(Math.abs(q[0]-p[n-3])+Math.abs(q[1]-p[n-2])<8)return;
   p.push(q[0],q[1],q[2]);seg(cur,p.length-3);});
 }
 function up(e){
  if(e.pointerId!==active)return;active=null;if(!cur)return;
  if(cur.eraser){if(erased){undoS.push(cur.before);redoS=[];dirty=true;}}
  else{undoS.push(snap());redoS=[];strokes.push(cur);dirty=true;}
  cur=null;redraw();updTools();
 }
 /* a coalesced event with a bad position (seen on some iOS versions) is replaced by the real event */
 function sane(ev,e){return !!ev&&isFinite(ev.clientX)&&isFinite(ev.clientY)&&!(ev.clientX===0&&ev.clientY===0&&(e.clientX||e.clientY))&&Math.abs(ev.clientX-e.clientX)<240&&Math.abs(ev.clientY-e.clientY)<240;}
 function finishStray(){if(cur){if(cur.eraser){if(erased){undoS.push(cur.before);redoS=[];dirty=true;}}else if(cur.p.length>=3){undoS.push(snap());redoS=[];strokes.push(cur);dirty=true;}cur=null;}active=null;redraw();updTools();}
 function docUp(e){if(active!==null&&e.pointerId===active)up(e);}
 function onCancel(e){lastCancelT=Date.now();up(e);}
 /* backup path: if the phone never sends pointer events (or cancels them mid-stroke), draw from touch events */
 function tPos(e){for(var i=0;i<e.touches.length;i++)if(e.touches[i].identifier===tid)return e.touches[i];return null;}
 function tBegin(t){tid=t.identifier;down({pointerType:'touch',pointerId:'t'+tid,clientX:t.clientX,clientY:t.clientY,button:0,width:0,height:0,preventDefault:function(){}});}
 function tStart(e){if(Date.now()-lastDownT<400||active!==null||!e.changedTouches.length)return;e.preventDefault();tBegin(e.changedTouches[0]);}
 function tMove(e){
  e.preventDefault();
  if(active===null&&Date.now()-lastCancelT<1500&&e.touches.length===1){tBegin(e.touches[0]);return;}
  if(tid===null||active!=='t'+tid)return;
  var t=tPos(e);if(t)move({pointerType:'touch',pointerId:active,clientX:t.clientX,clientY:t.clientY,preventDefault:function(){}});
 }
 function tEnd(e){if(tid!==null&&active==='t'+tid&&!tPos(e)){up({pointerId:active});tid=null;}}
 function eraseAt(q){var r=320,n=strokes.length;strokes=strokes.filter(function(s){for(var i=0;i<s.p.length;i+=3){if(Math.abs(s.p[i]-q[0])<r&&Math.abs(s.p[i+1]-q[1])<r)return false;}return true;});if(strokes.length!==n){erased=true;redraw();}}
 function updTools(){
  if(!el)return;
  el.querySelectorAll('[data-ik=pen],[data-ik=eraser]').forEach(function(b){var on=b.getAttribute('data-ik')===tool;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  el.querySelectorAll('.isw').forEach(function(b){b.classList.toggle('on',tool==='pen'&&b.getAttribute('data-ic')===color);});
  el.querySelector('[data-ik=undo]').disabled=!undoS.length;el.querySelector('[data-ik=redo]').disabled=!redoS.length;el.querySelector('[data-ik=clear]').disabled=!strokes.length;
 }
 function ask(msg,btns){var a=el.querySelector('.ink-ask');a.innerHTML='<div class="ink-askbox" role="alertdialog" aria-label="'+msg+'"><div class="disp" style="font-size:20px;line-height:1.35">'+msg+'</div><div class="stack" style="gap:8px;margin-top:14px">'+btns.map(function(b){return '<button type="button" class="'+b[2]+'" data-ik="'+b[0]+'" style="height:50px;font-size:17px">'+b[1]+'</button>';}).join('')+'</div></div>';a.hidden=false;var f=a.querySelector('button');if(f)f.focus();}
 function hideAsk(){var a=el.querySelector('.ink-ask');a.hidden=true;a.innerHTML='';}
 function commit(){if(cfg){cfg.set(strokes.slice());save();dirty=false;return;}if(strokes.length)S.ink[key]=strokes.slice();else delete S.ink[key];Cloud.touch('ink.'+key);S.noteMode[key]='hand';save();dirty=false;}
 function close(){
  window.removeEventListener('resize',fit);document.removeEventListener('keydown',onKey);
  document.removeEventListener('pointerup',docUp);document.removeEventListener('pointercancel',docUp);if(ro){try{ro.disconnect();}catch(x){}ro=null;}
  if(el){el.remove();el=null;}document.body.style.overflow='';render();
 }
 function onKey(e){if(e.key==='Escape'){e.preventDefault();act('close');}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act(e.shiftKey?'redo':'undo');}}
 function onClick(e){var sw=e.target.closest('[data-ic]');if(sw){color=sw.getAttribute('data-ic');tool='pen';updTools();return;}var b=e.target.closest('[data-ik]');if(b&&!b.disabled)act(b.getAttribute('data-ik'));}
 function act(a){
  if(a==='pen'||a==='eraser'){tool=a;updTools();}
  else if(a==='undo'&&undoS.length){redoS.push(snap());strokes=JSON.parse(undoS.pop());dirty=true;redraw();updTools();}
  else if(a==='redo'&&redoS.length){undoS.push(snap());strokes=JSON.parse(redoS.pop());dirty=true;redraw();updTools();}
  else if(a==='clear'){ask(''+t('이 페이지를 모두 지울까요?')+'',[['clearYes',''+t('네, 모두 지울래요')+'','btn orange'],['askNo',''+t('아니요')+'','btn ghostbtn']]);}
  else if(a==='clearYes'){undoS.push(snap());redoS=[];strokes=[];dirty=true;hideAsk();redraw();updTools();}
  else if(a==='askNo'){hideAsk();}
  else if(a==='save'){var kk=key,cf=cfg;commit();close();if(cf){if(cf.onSave)cf.onSave();}else if(!awardSticker(kk))toast(t('손글씨 감사 노트를 저장했어요'));}
  else if(a==='close'){if(!el.querySelector('.ink-ask').hidden){hideAsk();return;}if(dirty)ask(cfg?t('그린 그림을 저장할까요?'):''+t('쓴 내용을 저장할까요?')+'',[['save',''+t('저장하고 닫기')+'','btn dark'],['discard',''+t('저장하지 않고 닫기')+'','btn ghostbtn'],['askNo',''+t('계속 쓰기')+'','btn ghostbtn']]);else close();}
  else if(a==='discard'){close();}
 }
 return {open:open,isOpen:function(){return !!el;}};
})();
/* ===================== Parent guide (#31) ===================== */
var PG_ART={
 week:'<g stroke="#F8C548" stroke-width="3" stroke-linecap="round"><path d="M40 4v8M17 12l5 6M63 12l-5 6M6 30h8M66 30h8"/></g><circle cx="40" cy="38" r="17" fill="#FCD866" opacity=".45"/><path d="M2 76Q40 46 78 76z" fill="#A9C66F"/><path d="M20 78Q50 58 78 72V78z" fill="#7FA44E"/><rect x="37" y="22" width="6" height="36" rx="2" fill="#7A5C4E"/><rect x="28" y="30" width="24" height="6" rx="2" fill="#7A5C4E"/><circle cx="18" cy="68" r="3" fill="#F2A79E"/><circle cx="62" cy="66" r="3" fill="#FFFFFF"/><circle cx="68" cy="72" r="2.4" fill="#F8C548"/>',
 mon:'<circle cx="58" cy="22" r="16" fill="#FFFFFF"/><circle cx="43" cy="40" r="3.5" fill="#FFFFFF"/><circle cx="38" cy="46" r="2.2" fill="#FFFFFF"/><path d="M58 31s-7-4.2-7-8.8a3.6 3.6 0 0 1 7-1.4 3.6 3.6 0 0 1 7 1.4c0 4.6-7 8.8-7 8.8z" fill="#E8628F"/><path d="M8 80a20 20 0 0 1 40 0z" fill="#F8C548"/><circle cx="28" cy="54" r="15" fill="#FBD9BF"/><path d="M13 53a15 15 0 0 1 30 0c-4-5-9-6.5-15-6.5S17 48 13 53z" fill="#5A3A2E"/><circle cx="23" cy="56" r="1.8" fill="#3A2620"/><circle cx="33" cy="56" r="1.8" fill="#3A2620"/><circle cx="19" cy="61" r="2.4" fill="#F7A39A"/><circle cx="37" cy="61" r="2.4" fill="#F7A39A"/><path d="M24.5 61.5q3.5 3 7 0" fill="none" stroke="#3A2620" stroke-width="1.6" stroke-linecap="round"/>',
 tue:'<path d="M6 60V22q15-7 32 2v38q-17-9-32-2z" fill="#FFFFFF"/><path d="M70 60V22q-15-7-32 2v38q17-9 32-2z" fill="#FFF6D9"/><g stroke="#CBBFB3" stroke-width="2" stroke-linecap="round"><path d="M12 31h18M12 38h18M12 45h13M45 31h18M45 38h12"/></g><path d="M21 49v8M18 52h6" stroke="#E0743A" stroke-width="2" stroke-linecap="round"/><circle cx="57" cy="50" r="11" fill="#E1F1F8" stroke="#7A5C4E" stroke-width="4"/><path d="M65 58l9 9" stroke="#7A5C4E" stroke-width="5" stroke-linecap="round"/><path d="m55 46 1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#F8C548"/>',
 wed:'<path d="M4 64h72" stroke="#7FA44E" stroke-width="3" stroke-linecap="round"/><path d="M36 64q-9 3-18 10M44 64q9 3 18 10M40 64v14M38 66q-4 6-10 10M42 66q4 6 10 10" stroke="#8A5A3A" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M35 64V38h10v26z" fill="#8A5A3A"/><circle cx="40" cy="26" r="18" fill="#7FA44E"/><circle cx="25" cy="33" r="12" fill="#A9C66F"/><circle cx="55" cy="33" r="12" fill="#A9C66F"/><circle cx="33" cy="22" r="3" fill="#F2A79E"/><circle cx="49" cy="30" r="3" fill="#F8C548"/><circle cx="26" cy="36" r="2.6" fill="#F8C548"/>',
 thu:'<path d="M40 14s-6-3.6-6-7.6a3 3 0 0 1 6-1.2 3 3 0 0 1 6 1.2c0 4-6 7.6-6 7.6z" fill="#E8628F"/><path d="M12 48c6-14 22-18 34-12 8 4 12 12 20 10-4 8-14 12-24 12H24c-6 0-10-4-12-10z" fill="#FFFFFF"/><path d="M24 44c4-15 15-21 26-19-2 11-11 19-26 19z" fill="#EDE7DE"/><circle cx="54" cy="42" r="1.9" fill="#3A2620"/><path d="M63 43l7 2.4-7 2.4z" fill="#F8C548"/><path d="M68 47q5 7 2 14" stroke="#5E8C3E" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="73" cy="52" rx="3.4" ry="1.7" fill="#7FA44E" transform="rotate(30 73 52)"/><ellipse cx="68" cy="56" rx="3.4" ry="1.7" fill="#7FA44E" transform="rotate(-30 68 56)"/><ellipse cx="72" cy="60" rx="3.4" ry="1.7" fill="#7FA44E" transform="rotate(30 72 60)"/>',
 fri:'<path d="M40 22s-7-4.2-7-8.8a3.6 3.6 0 0 1 7-1.4 3.6 3.6 0 0 1 7 1.4c0 4.6-7 8.8-7 8.8z" fill="#E8628F"/><rect x="13" y="46" width="20" height="26" rx="10" fill="#9B8AE3"/><rect x="47" y="46" width="20" height="26" rx="10" fill="#F2A79E"/><path d="M31 56q9 6 18 0" fill="none" stroke="#FBD9BF" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="36" r="10" fill="#FBD9BF"/><path d="M13 35a10 10 0 0 1 20 0c-3-3-6-4.4-10-4.4S16 32 13 35z" fill="#5A3A2E"/><circle cx="20" cy="37" r="1.4" fill="#3A2620"/><circle cx="26" cy="37" r="1.4" fill="#3A2620"/><path d="M20.5 40.5q2.5 2 5 0" fill="none" stroke="#3A2620" stroke-width="1.3" stroke-linecap="round"/><circle cx="57" cy="36" r="10" fill="#F2C3A0"/><circle cx="47.5" cy="33" r="4" fill="#3A2620"/><circle cx="66.5" cy="33" r="4" fill="#3A2620"/><path d="M47 35a10 10 0 0 1 20 0c-3-3-6-4.4-10-4.4S50 32 47 35z" fill="#3A2620"/><circle cx="54" cy="37" r="1.4" fill="#3A2620"/><circle cx="60" cy="37" r="1.4" fill="#3A2620"/><path d="M54.5 40.5q2.5 2 5 0" fill="none" stroke="#3A2620" stroke-width="1.3" stroke-linecap="round"/>'
};
function pgArt(k,n){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 80 80" aria-hidden="true">'+PG_ART[k]+'</svg>';}
var PG={
 week:{chip:'이번 주 말씀 한눈에 보기',title:'예수님이 누구신지 바로 알아야 해요!',sub:'골로새서 — 예수님은 누구신가요?',period:'2026.10.19–10.25 · 부모님을 위한 묵상 가이드',ref:'골로새서 1:13-20',color:'#FBEBB8',ink:'#6E5410',desc:'한 주의 핵심 메시지와 주제',
  refs:[['본문','골로새서 1:13–20'],['참고 말씀','골로새서 1–4장'],['암송 말씀','골로새서 1:15']],
  parts:[
   ['예수님을 바르게 아는 것이 왜 중요할까요?',[
    '이번 주에는 바울이 골로새교회에 보낸 편지를 함께 묵상합니다.',
    '골로새교회는 에바브라를 통해 복음을 전해 듣고 세워진 것으로 알려져 있습니다. 성도들은 예수님을 믿고 서로 사랑하며 복음 안에서 성장하고 있었습니다. 그러나 교회 안에는 성도들의 믿음을 흔드는 잘못된 가르침도 퍼지고 있었습니다. 어떤 사람들은 예수님을 믿는 것 외에도 특별한 규칙을 지키거나 다른 영적 존재를 의지해야 한다는 식으로 가르쳤습니다.',
    '이러한 소식을 들은 바울은 골로새교회 성도들에게 편지를 보냅니다. 그런데 바울은 잘못된 가르침을 반박하는 데서 출발하지 않습니다. 먼저 예수 그리스도가 누구신지를 분명하게 가르칩니다.',
    '예수님은 보이지 않는 하나님의 형상이시며, 모든 것을 창조하신 분입니다. 만물보다 먼저 계셨고, 지금도 모든 것을 붙들고 계십니다. 또한 교회의 머리가 되시며, 십자가를 통해 하나님과 우리 사이에 화평을 이루신 분입니다.']],
   ['바울이 이처럼 예수님에 대해 자세히 설명한 이유는 무엇일까요?',[
    '성도들이 예수님을 바르게 알고 그분 안에 굳게 서기를 바랐기 때문입니다. 예수님이 누구신지를 바로 알 때, 우리는 잘못된 가르침을 분별할 수 있습니다. 그리고 다른 무엇보다 예수님을 의지하는 믿음을 가질 수 있습니다.',
    '이번 묵상에서 아이들이 배워야 할 것은 예수님에 관한 여러 가지 사실이 아닙니다. 예수님이 누구신지 아는 것이 우리의 믿음과 삶에 어떤 의미가 있는지 발견하도록 돕는 것이 중요합니다.',
    '예수님이 교회의 머리이시라면 우리는 그분의 말씀을 따라 살아야 합니다. 예수님이 우리를 죄에서 구원하시고 하나님과 화목하게 하셨다면, 우리도 그 사랑을 기억하며 다른 사람을 사랑하고 용서하는 삶을 살아가야 합니다.']]],
  three:['예수님은 우리를 구원하시고 모든 것을 창조하신 하나님의 아들이십니다.','예수님을 바르게 알 때 잘못된 가르침을 분별하고 믿음 안에 굳게 설 수 있습니다.','예수님을 믿는 사람은 그분의 사랑을 따라 살아갑니다.'],
  verse:['골로새서 1:15','그는 보이지 아니하는 하나님의 형상이시요 모든 피조물보다 먼저 나신 이시니']},
 mon:{day:'월요일',name:'마음 열기',title:'예수님은 어떤 분이실까요?',color:'#F6D6D1',ink:'#7A3A35',
  focus:'같은 장면 속에서 어려움과 기쁨의 이유를 함께 발견하기',
  body:['월요일에는 그림을 자세히 살펴보며 바울이 처한 상황을 생각해 봅니다. 먼저 아이들이 바울의 손에 있는 쇠사슬, 곁에서 감시하는 군인, 창살이 있는 창문 등을 찾아보도록 도와주세요. 바울이 자유롭게 다닐 수 없었다는 사실을 이해하고, 그런 상황에서 어떤 마음이 들었을지 상상해 보는 것입니다.',
   '그다음에는 같은 그림을 다시 살펴보도록 해 주세요. 바울은 편지를 쓰고 있고, 그 주변에는 말씀을 듣는 사람들이 모여 있습니다. 바울은 어려운 상황에서도 사람들과 만나고 복음을 전할 수 있었습니다.',
   '이때 중요한 것은 그림이 달라진 것이 아니라 아이들이 바라보는 부분이 달라졌다는 것입니다.',
   '아이들이 어려운 부분을 먼저 발견했다고 해서 잘못된 것이 아닙니다. 충분히 그 어려움을 느끼고 이해한 후, 같은 상황 안에 또 무엇이 있는지 살펴보도록 안내해 주세요.',
   '세 번째 질문에서는 바울이 무엇을 바라보았기 때문에 기쁨을 잃지 않았을지 자신의 생각을 이야기하도록 격려해 주세요. 아직 정확한 답을 몰라도 괜찮습니다. 화요일부터 성경을 읽으며 그 이유를 하나씩 확인하게 됩니다.']},
 tue:{day:'화요일',name:'말씀 찾기',sub:'말씀에서 사실 찾기',title:'말씀에 있는 그대로 찾아요',color:'#E1DBF8',ink:'#4F4290',
  focus:'바울이 실제로 감사하고 기뻐한 이유를 말씀에서 확인하기',
  body:['화요일에는 그림에서 상상했던 내용을 성경에 기록된 사실과 연결해 봅니다.',
   '빌립보서 1장 3–5절에서 바울은 빌립보교회 성도들을 기억할 때마다 하나님께 감사하고 기쁨으로 기도한다고 말합니다. 이때 아이들이 바울이 단순히 좋은 추억 때문에 기뻐한 것이 아니라, 빌립보교회가 처음부터 복음을 위한 일에 함께했기 때문에 감사했다는 사실을 발견하도록 도와주세요.',
   '이어서 12–14절에서는 바울이 갇힌 이후에 어떤 일이 일어났는지 살펴봅니다. 로마 군인들을 비롯한 많은 사람이 바울이 그리스도를 위해 갇혔다는 것을 알게 되었고, 다른 성도들도 더욱 담대하게 말씀을 전하게 되었습니다.',
   '특히 3번 OX 문제와 4번 서술형 질문에서는 바울이 갇혔다고 해서 복음을 전하는 일이 멈춘 것이 아니라는 사실에 주목해 주세요.',
   '아이들이 성경에서 답을 찾을 때에는 해당 구절을 다시 읽어 주고, 답이 되는 표현을 직접 찾도록 기다려 주시면 좋겠습니다.',
   '바울은 갇혀 있었지만 복음은 계속 전해지고 있었습니다. 이것이 화요일에 아이들이 발견해야 할 중요한 사실입니다.']},
 wed:{day:'수요일',name:'숨은 이야기',sub:'숨은 마음 발견하기',title:'왜 그렇게 하셨을까요?',color:'#DCE7C6',ink:'#44572A',
  focus:'바울이 무엇을 가장 소중하게 생각했는지 발견하기',
  body:['수요일에는 성경에 나타난 바울의 말과 행동을 통해 그의 마음을 조금 더 깊이 살펴봅니다.',
   '바울은 갇혀 있었지만 자신이 당한 일보다 복음이 전해지는 것을 중요하게 생각했습니다. 자신의 상황이 나아지지 않았어도 더 많은 사람이 예수님을 알게 되고, 다른 성도들이 용기를 내어 말씀을 전한다는 사실에 기뻐했습니다.',
   '아이들이 첫 번째 질문에서 바울의 마음을 \'기뻐요\', \'감사해요\'라고 선택했다면, 거기에서 한 걸음 더 나아가 왜 그런 마음이 들었을지 함께 이야기해 주세요.',
   '특히 두 번째와 세 번째 질문에서는 바울이 무엇을 원했고, 무엇 때문에 기뻐했는지를 구별해서 생각하도록 도와주시면 좋겠습니다.',
   '여기서 바울이 자유를 원하지 않았다거나, 힘들지 않았다고 설명할 필요는 없습니다. 바울 역시 자유롭고 편안한 상황을 원했을 수 있습니다. 그러나 그의 편지에는 자신의 편안함보다 복음이 전해지는 것을 기뻐하는 마음이 드러납니다.',
   '마지막 질문에서는 바울의 마음을 가장 잘 나타내는 문장을 선택하게 됩니다. 아이들이 왜 그 문장을 골랐는지 짧게 이야기해 보게 해 주세요.',
   '이번 수요일에는 아이들이 \'내가 무엇을 가장 소중하게 생각하느냐에 따라 기쁨의 이유도 달라질 수 있다\'는 사실을 바울의 마음을 통해 발견하면 좋겠습니다.']},
 thu:{day:'목요일',name:'하나님 마음',sub:'하나님의 마음 발견하기',title:'하나님의 마음을 알아가요!',color:'#FBE3D2',ink:'#8A4A22',
  focus:'어려움 속에서도 계속 일하시는 하나님을 발견하기',
  body:['목요일에는 바울의 마음에서 시선을 옮겨 하나님께서 어떤 일을 하고 계셨는지 살펴봅니다.',
   '바울은 더 이상 이전처럼 여러 지역을 자유롭게 다니며 복음을 전할 수 없었습니다. 하지만 하나님께서는 그 상황 가운데서도 복음이 전해지게 하셨습니다. 바울이 갇힌 이유를 로마 군인들이 알게 되었고, 다른 성도들도 담대하게 하나님의 말씀을 전하게 되었습니다.',
   '두 번째 연결하기 활동에서는 바울의 갇힘이 어떤 결과로 이어졌는지 구체적으로 확인하도록 도와주세요. 아이들이 바울이 할 수 없는 일만 바라보는 대신, 그 상황에서도 하나님께서 이루고 계신 일을 발견하는 것이 중요합니다.',
   '또한 빌립보서 1장 6절에서 바울은 하나님께서 빌립보교회 성도들 가운데 시작하신 선한 일을 끝까지 이루실 것이라고 확신합니다. 바울의 기쁨에는 하나님이 신실하신 분이라는 믿음이 있었습니다.',
   '다만 아이들에게 하나님께서 모든 어려움을 반드시 좋은 결과로 바꾸어 주신다고 설명하지는 않도록 주의해 주세요. 하나님을 믿어도 어려운 상황이 계속될 수 있습니다.',
   '우리가 배우는 것은 하나님께서 어려움 속에서도 우리를 버리지 않으시며, 그분의 선한 일을 계속 이루어 가시는 분이라는 사실입니다.',
   '아이들이 하나님이 어떤 분이신지를 한 문장으로 이야기할 수 있다면 목요일 묵상의 중요한 목표를 이룬 것입니다.']},
 fri:{day:'금요일',name:'내 삶으로',sub:'말씀을 삶에 적용하기',title:'나는 어떻게 살아야 할까요?',color:'#D6ECF5',ink:'#2F5A72',
  focus:'같은 상황을 다시 바라보고, 사랑을 실천할 기회 발견하기',
  body:['금요일에는 한 주 동안 살펴본 바울의 모습을 아이들의 일상과 연결해 봅니다.',
   '첫 번째 활동에서는 친구가 아파서 함께 놀지 못하거나, 엄마의 부탁 때문에 하고 싶은 일을 잠시 멈춰야 하는 상황을 살펴봅니다. 두 상황 모두 아이들이 충분히 속상할 수 있는 일입니다.',
   '그러나 같은 상황을 다시 바라보면 친구를 위해 기도하고 따뜻한 말을 전할 수도 있고, 엄마를 도와드리며 사랑을 표현할 수도 있다는 사실을 발견하게 됩니다.',
   '이 질문을 통해서는 속상한 일을 좋은 일이라고 생각하도록 만드는 것이 아니라, 속상한 상황에서도 내가 할 수 있는 선한 일이 있다는 것을 강조해 주세요.',
   '두 번째 질문에서는 친구에게 자신의 믿음을 이야기하는 상황을 생각해 봅니다. 친구에게 예수님을 믿는 이유를 설명하는 것이 부끄럽거나 어려울 수 있습니다. 하지만 바울의 모습을 기억하며 작은 용기를 내어 자신의 믿음을 나누는 방법을 생각해 보도록 격려해 주세요.',
   '세 번째 질문에서는 이번 주에 실제로 속상했거나 힘들었던 일을 돌아봅니다. 아이가 힘들었던 경험을 나눌 때에는 먼저 그 마음을 충분히 들어주세요. 그리고 그 상황 가운데 감사할 수 있었던 일이나 자신을 도와준 사람이 있었는지 함께 생각해 보세요.',
   '감사할 일을 바로 찾지 못하더라도 괜찮습니다. 모든 어려움에서 반드시 좋은 점을 찾아내야 하는 것은 아니기 때문입니다.',
   '이번 금요일에는 아이들이 어려운 상황만 바라보는 데서 벗어나, 그 속에서도 하나님을 신뢰하고 사랑을 실천할 수 있는 작은 기회를 발견하는 것으로 한 주의 묵상을 마무리하면 좋겠습니다.']}
};
function pgBg(art,rich){if(rich)return '<div class="pbg rich" role="img" aria-label="'+t('햇님 아래 언덕에서 부모님과 아이가 함께 성경을 읽는 그림')+'"><svg width="100%" height="100%" viewBox="0 0 900 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="900" height="300" fill="#DCE7C6"/><ellipse cx="640" cy="70" rx="120" ry="70" fill="#E8F0D6"/><ellipse cx="120" cy="72" rx="30" ry="9" fill="#F4F8EA"/><ellipse cx="134" cy="64" rx="17" ry="11" fill="#F4F8EA"/><ellipse cx="318" cy="40" rx="24" ry="8" fill="#F4F8EA"/><ellipse cx="502" cy="44" rx="34" ry="11" fill="#F4F8EA"/><ellipse cx="520" cy="34" rx="20" ry="13" fill="#F4F8EA"/><ellipse cx="790" cy="58" rx="28" ry="9" fill="#F4F8EA"/><ellipse cx="804" cy="50" rx="16" ry="10" fill="#F4F8EA"/><g stroke="#F2B33A" stroke-width="3.5" stroke-linecap="round"><path d="M640 18v-10M600 60h-10M680 60h10M612 32l-7-7M668 32l7-7M612 88l-7 7M668 88l7 7"/></g><circle cx="640" cy="60" r="27" fill="#F8C548"/><circle cx="632" cy="57" r="2.6" fill="#3A2620"/><circle cx="648" cy="57" r="2.6" fill="#3A2620"/><circle cx="626" cy="64" r="3.6" fill="#F7A39A"/><circle cx="654" cy="64" r="3.6" fill="#F7A39A"/><path d="M634 66q6 6 12 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><path d="M716 118q4-4 8 0q4-4 8 0M744 104q3-3 6 0q3-3 6 0" fill="none" stroke="#3A2620" stroke-width="1.5" stroke-linecap="round"/><path d="M0 196Q200 146 450 182T900 166V300H0z" fill="#B8D48E"/><path d="M60 186L76 124L92 186z" fill="#6F9A47"/><path d="M86 190L96 150L106 190z" fill="#7FA44E"/><path d="M262 178L278 116L294 178z" fill="#6F9A47"/><path d="M288 182L298 144L308 182z" fill="#7FA44E"/><rect x="452" y="150" width="7" height="30" rx="3" fill="#8A5A3A"/><circle cx="455" cy="140" r="20" fill="#7FA44E"/><circle cx="443" cy="148" r="12" fill="#8DB061"/><circle cx="467" cy="148" r="12" fill="#8DB061"/><circle cx="449" cy="134" r="2.6" fill="#F2A79E"/><circle cx="463" cy="142" r="2.6" fill="#F8C548"/><path d="M690 172L705 112L720 172z" fill="#6F9A47"/><path d="M714 176L723 140L732 176z" fill="#7FA44E"/><path d="M792 120v14M786 126h12" stroke="#D99A1E" stroke-width="3" stroke-linecap="round"/><path d="M768 156 792 134l24 22z" fill="#E0743A"/><rect x="773" y="155" width="38" height="28" fill="#FFFFFF"/><circle cx="792" cy="163" r="3.4" fill="#9B8AE3"/><path d="M786 183v-9a6 6 0 0 1 12 0v9z" fill="#7A5C4E"/><path d="M0 238Q250 206 500 230T900 222V300H0z" fill="#9CC069"/><ellipse cx="580" cy="224" rx="62" ry="11" fill="#F6D6D1"/><ellipse cx="580" cy="222" rx="50" ry="7" fill="#FBE3D2"/><rect x="536" y="170" width="34" height="48" rx="17" fill="#9B8AE3"/><circle cx="553" cy="153" r="15" fill="#FBD9BF"/><circle cx="566" cy="141" r="6" fill="#5A3A2E"/><path d="M538 152a15 15 0 0 1 30 0c-4-5-9-7-15-7s-11 2-15 7z" fill="#5A3A2E"/><circle cx="548" cy="156" r="1.8" fill="#3A2620"/><circle cx="558" cy="156" r="1.8" fill="#3A2620"/><circle cx="544" cy="161" r="2.4" fill="#F7A39A"/><circle cx="562" cy="161" r="2.4" fill="#F7A39A"/><path d="M549.5 161.5q3.5 3 7 0" fill="none" stroke="#3A2620" stroke-width="1.6" stroke-linecap="round"/><rect x="596" y="186" width="24" height="32" rx="12" fill="#F8C548"/><circle cx="608" cy="174" r="11" fill="#F2C3A0"/><path d="M597 173a11 11 0 0 1 22 0c-3-3.5-6.5-5-11-5s-8 1.5-11 5z" fill="#3A2620"/><circle cx="604" cy="176" r="1.5" fill="#3A2620"/><circle cx="612" cy="176" r="1.5" fill="#3A2620"/><circle cx="601" cy="180" r="2" fill="#F7A39A"/><circle cx="615" cy="180" r="2" fill="#F7A39A"/><path d="M605 180.5q3 2.5 6 0" fill="none" stroke="#3A2620" stroke-width="1.4" stroke-linecap="round"/><path d="M564 190q6 6 12 12" stroke="#FBD9BF" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M600 198q-4 3-8 5" stroke="#F2C3A0" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M566 210V194q8-5 16 1v15q-8-5-16 0z" fill="#FFFFFF"/><path d="M598 210V194q-8-5-16 1v15q8-5 16 0z" fill="#FFF6D9"/><path d="M574 197v7M571 200h6" stroke="#E0743A" stroke-width="1.8" stroke-linecap="round"/><path d="M587 199h7M587 203h5" stroke="#CBBFB3" stroke-width="1.6" stroke-linecap="round"/><path d="M582 209v8" stroke="#E8628F" stroke-width="2" stroke-linecap="round"/><path d="M582 136s-7-4.2-7-8.8a3.6 3.6 0 0 1 7-1.4 3.6 3.6 0 0 1 7 1.4c0 4.6-7 8.8-7 8.8z" fill="#E8628F"/><path d="m604 124 1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#F8C548"/><path d="m560 116 1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#FFFFFF"/><g><circle cx="320" cy="250" r="4" fill="#FFFFFF"/><circle cx="320" cy="250" r="1.8" fill="#F8C548"/><circle cx="346" cy="258" r="4" fill="#F2A79E"/><circle cx="346" cy="258" r="1.8" fill="#FFFFFF"/><circle cx="470" cy="248" r="4" fill="#F8C548"/><circle cx="470" cy="248" r="1.8" fill="#FFFFFF"/><circle cx="672" cy="246" r="4" fill="#FFFFFF"/><circle cx="672" cy="246" r="1.8" fill="#F8C548"/><circle cx="700" cy="254" r="4" fill="#F2A79E"/><circle cx="700" cy="254" r="1.8" fill="#FFFFFF"/><circle cx="160" cy="252" r="4" fill="#F8C548"/><circle cx="160" cy="252" r="1.8" fill="#FFFFFF"/><circle cx="830" cy="248" r="4" fill="#FFFFFF"/><circle cx="830" cy="248" r="1.8" fill="#F2A79E"/></g></svg></div>';return '<div class="pbg" aria-hidden="true"><svg width="100%" height="100%" viewBox="0 0 390 300" preserveAspectRatio="xMidYMin slice"><rect width="390" height="300" fill="#DCE7C6"/><ellipse cx="300" cy="44" rx="28" ry="8" fill="#F4F8EA"/><ellipse cx="314" cy="37" rx="16" ry="10" fill="#F4F8EA"/><ellipse cx="70" cy="60" rx="22" ry="7" fill="#F4F8EA"/><path d="M0 214Q90 170 190 204T390 190V300H0z" fill="#B8D48E"/><path d="M0 242Q110 214 230 236T390 228V300H0z" fill="#9CC069"/><path d="M322 226L336 166L350 226z" fill="#6F9A47"/><path d="M346 230L355 196L364 230z" fill="#7FA44E"/><circle cx="36" cy="222" r="13" fill="#7FA44E"/><circle cx="54" cy="216" r="17" fill="#6F9A47"/></svg>'+(art?'<span class="pbg-art">'+art+'</span>':'')+'</div>';}
V.parent=function(){
 var w=pgData('week'),cards='';
 ['mon','tue','wed','thu','fri'].forEach(function(k){var g=pgData(k);cards+='<button type="button" class="pcard" data-a="pg" data-v="'+k+'" style="background:'+g.color+';min-height:0" aria-label="'+t('{d} 부모 가이드',{d:g.day})+': '+g.name+', '+g.title+'"><span class="pcard-text"><span class="pchip" style="color:'+g.ink+'">'+g.day+' · '+g.name+'</span><span class="disp" style="font-size:19px;line-height:1.3">'+g.title+'</span><span style="font-size:13px;color:#5E514A">'+g.focus+'</span></span><span class="pgo">'+arrowc(g.ink)+'</span></button>';});
 return pgBg('',1)+'<div class="pfront"><div class="ptitle"><h1 class="disp h1" style="color:#2F3F1C">'+t('부모 가이드')+'</h1><div style="font-size:13px;font-weight:500;color:#44572A">'+wkLabel()+' · '+pk('ref')+' · '+t('가정에서 함께하는 묵상')+'</div>'+wkBackChip()+'</div>'+
 '<div class="ppanel bleed"><div class="stack" style="gap:14px">'+
 '<button type="button" class="pcard big" data-a="pg" data-v="week" style="background:'+w.color+'" aria-label="'+t('이번 주 말씀 한눈에 보기')+'"><span class="pcard-text"><span class="pchip" style="color:'+w.ink+'">'+w.chip+'</span><span class="disp" style="font-size:22px;line-height:1.3">'+w.title+'</span><span style="font-size:13px;color:#5C4508">'+w.ref+' · '+w.desc+'</span><span class="pmore" style="color:'+w.ink+'">'+t('이번 주 가이드 보기')+''+arrowc(w.ink)+'</span></span><span class="pcard-art">'+pgArt('week',100)+'</span></button>'+
 '<div class="meta" style="font-weight:700;padding-left:4px">'+t('요일별 가이드')+'</div>'+cards+'</div></div></div>';
};
function arrowc(c){return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';}
V.pguide=function(){
 var k=ui.pg||'week',g=pgData(k),isW=k==='week';
 var paras=function(a){return a.map(function(t){return '<p style="margin:0;font-size:15px;line-height:1.75;color:#4A3730">'+t+'</p>';}).join('');};
 var ic=function(p,c){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';};
 var target=ic('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',g.ink);
 var body='';
 if(isW){
  body+='<div class="card" style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:14px">'+g.refs.map(function(r){return '<span style="font-weight:700;color:#75685F">'+r[0]+'</span><span>'+r[1]+'</span>';}).join('')+'</div>';
  g.parts.forEach(function(p){body+='<div class="card stack" style="gap:10px"><div class="disp" style="font-size:19px;line-height:1.4">'+p[0]+'</div>'+paras(p[1])+'</div>';});
  if(g.three)body+='<div style="padding:16px;border-radius:22px;background:#FBEBB8"><div style="font-size:15px;font-weight:700;color:#5C4508">'+(g.threeTitle||t('이번 주, 아이들이 마음에 담을 세 가지'))+'</div><ol style="margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:12px">'+g.three.map(function(x,i){var two=Array.isArray(x);return '<li style="display:flex;gap:10px;align-items:flex-start"><span style="flex-shrink:0;width:26px;height:26px;border-radius:13px;background:#FFFFFF;color:#6E5410;font-family:var(--display);display:flex;align-items:center;justify-content:center">'+(i+1)+'</span><span style="font-size:15px;line-height:1.6">'+(two?'<b style="display:block;margin-bottom:2px">'+x[0]+'</b><span style="color:#4A3730">'+x[1]+'</span>':x)+'</span></li>';}).join('')+'</ol>'+(g.threeAfter?'<div class="stack" style="gap:8px;margin-top:12px">'+paras(g.threeAfter)+'</div>':'')+'</div>';
  body+='<div style="padding:16px;border-radius:22px;background:#E1DBF8"><div class="row" style="gap:8px">'+star4(18,'#9B8AE3')+'<span style="font-size:12px;font-weight:700;color:#5B4A9E">'+t('이번 주 암송')+' · '+g.verse[0]+'</span></div><div class="disp" style="font-size:18px;line-height:1.55;margin-top:8px">'+g.verse[1]+'</div></div>'
  if(g.closing)body+=pgClosing(g.closing);
 }else{
  body+='<div class="row" style="align-items:flex-start;gap:14px;padding:14px;border-radius:20px;background:'+g.color+'"><span class="icon-btn" style="background:#FFFFFF">'+target+'</span><div style="min-width:0"><div style="font-size:13px;font-weight:700;color:'+g.ink+'">'+t('묵상 초점')+'</div><div style="font-size:16px;font-weight:500;line-height:1.55">'+g.focus+'</div></div></div>';
  body+='<div class="card stack" style="gap:12px">'+paras(g.body)+'</div>';
  if(g.insight)body+=pgInsight(g);
  if(g.tip)body+=pgTip(g);
  if(k==='fri'&&pgData('week').closing)body+=pgClosing(pgData('week').closing);
  var W=week(),d=W.days[['mon','tue','wed','thu','fri'].indexOf(k)];
  body+='<button type="button" class="btn dark" data-a="lesson" data-v="'+d.key+'" style="height:52px;font-size:18px">'+t('아이 묵상 화면 보기')+''+arrow()+'</button>';
 }
 var head=isW?'<span class="pchip" style="color:'+g.ink+';background:'+g.color+'">'+g.chip+'</span><h1 class="disp" style="font-size:25px;line-height:1.3;margin-top:8px">'+g.title+'</h1><div class="meta" style="font-size:13px">'+g.sub+'<br>'+g.period+'</div>'
  :'<span class="pchip" style="color:'+g.ink+';background:'+g.color+'">'+g.day+' · '+g.name+'</span><h1 class="disp" style="font-size:25px;line-height:1.3;margin-top:8px">'+g.title+'</h1><div class="meta" style="font-size:13px">'+(g.sub?g.day+' | '+g.sub:wkLabel()+' · '+pk('ref'))+'</div>';
 return pgBg('',1)+
 '<div class="pfront"><div class="row" style="padding-top:4px">'+backBtn('go','parent',''+t('부모 가이드 목록으로')+'','')+'<span class="chip" style="background:#FFFFFF;color:#44572A">'+t('부모 가이드')+'</span></div>'+
 '<div class="ppanel bleed" style="margin-top:180px"><div class="stack" style="gap:12px"><div>'+head+'</div>'+body+
 '<button type="button" class="ghost" data-a="go" data-v="parent" style="align-self:center">'+t('부모 가이드 목록으로 돌아가기')+'</button></div></div></div>';
};
V.calendar=function(){
 var n=new Date(),td=today(),base=new Date(n.getFullYear(),n.getMonth()+ui.calOff,1),y=base.getFullYear(),m=base.getMonth(),dim=new Date(y,m+1,0).getDate(),cells='',done=0;
 for(var i=0;i<base.getDay();i++)cells+='<span aria-hidden="true"></span>';
 for(var d=1;d<=dim;d++){
  var dt=new Date(y,m,d),k=dkey(dt),w=dt.getDay(),sun=w===0,sat=w===6,fut=dt>td,isT=dt.getTime()===td.getTime(),dn=!sun&&!sat&&!!S.days[k];if(dn)done++;
  var fri=w===5,mon=mondayOf(dt),gs=fri?giftState(mon):'locked',wk=dkey(mon);
  var fresh=ui.justDone===k;
  var cls=sun?'sun':sat?'sat':(dn||gs==='ready')?'done':isT?'today':fut?'future':'';
  var inner='',extra='',attrs='disabled style="cursor:default"',lab=md(dt)+(isEn()?', ':' ');
  if(sun){inner=church(40);lab+=''+t('주일, 교회 가는 날')+'';}
  else if(sat){inner=family(40);lab+=''+t('토요일, 가족과 함께하는 날')+'';}
  else if(fri&&gs==='ready'){
   inner='<span class="giftwrap">'+giftSvg(46,'animation:wiggle 1.4s ease-in-out infinite')+'</span>';
   extra='<span class="giftpill">'+t('선물 받기')+'</span>';
   attrs='data-a="gift" data-v="'+wk+'"';lab+=''+t('이번 주 큐티를 모두 마쳤어요. 선물 받기')+'';
  }
  else if(dn){
   inner='<span class="'+(fresh?'smile-new':'')+'" style="display:flex">'+flower(44)+'</span><span class="cbadge">'+chk(10)+'</span>'+(fri&&gs==='claimed'?'<span class="gotgift" title="'+t('선물을 받았어요')+'">'+giftSvg(16)+'</span>':'')+(fresh?star4(14,'#F8C548','position:absolute;left:-8px;top:-6px;animation:twinkle 1.2s ease-in-out 3')+star4(10,'#B7A8EE','position:absolute;right:-6px;top:-8px;animation:twinkle 1.4s ease-in-out .3s 3'):'');
   lab+=''+t('큐티 완료')+''+(fri&&gs==='claimed'?''+t(', 선물을 받았어요')+'':'');
  }
  else if(isT){attrs='data-a="go" data-v="quiz"';lab+=''+t('오늘, 큐티 하러 가기')+'';}
  else lab+=fut?''+t('아직 오지 않은 날')+'':''+t('큐티 안 함')+'';
  cells+='<button type="button" class="cday" '+attrs+' aria-label="'+lab+'"><span class="c '+cls+'">'+inner+'</span>'+(extra||'<span class="n'+(isT?' today':'')+'">'+d+'</span>')+'</button>';
 }
 var streak=0,c=new Date(td);for(var j=0;j<120;j++){var wd=c.getDay();if(wd!==0&&wd!==6){if(S.days[dkey(c)])streak++;else if(c.getTime()!==td.getTime())break;}c.setDate(c.getDate()-1);}
 var W=week(),cur=giftState(W.days[0].date);
 var banner='';
 if(cur==='ready')banner='<button type="button" data-a="gift" data-v="'+W.wk+'" class="giftbanner"><span style="flex-shrink:0;display:flex">'+giftSvg(56,'animation:wiggle 1.4s ease-in-out infinite')+'</span><span style="flex:1;text-align:left"><span class="disp" style="display:block;font-size:20px">'+t('선물이 도착했어요!')+'</span><span style="font-size:13px;color:#5C4508">'+t('월~금 큐티를 모두 마쳤어요')+'</span></span><span class="giftpill" style="font-size:13px;padding:8px 14px">'+t('선물 받기')+'</span></button>';
 else if(cur==='claimed')banner='<div class="row" style="padding:12px 14px;border-radius:20px;background:#FFFFFF">'+giftSvg(36)+'<div style="flex:1;font-size:13px;color:#5E514A"><b style="color:#3A2620">'+t('이번 주 선물을 받았어요!')+'</b><br>'+t('옷장에서 언제든 바꿔 입을 수 있어요')+'</div><button type="button" data-a="closet" class="chip" style="border:0;background:#F3F0EA;padding:8px 12px;font-size:12px">'+t('옷장 가기')+'</button></div>';
 else banner='<div class="row" style="padding:12px 14px;border-radius:20px;background:#FFFFFF">'+giftSvg(36,'opacity:.45')+'<div style="flex:1;font-size:13px;color:#5E514A">'+t('월~금 큐티를 모두 마치면 <b style="color:#3A2620">금요일</b>에 선물이 열려요 · 이번 주 {n} / 5',{n:weekDone()})+'</div></div>';
 var demo='';if(adminPreview())W.days.forEach(function(x){if(x.wd>=1&&x.wd<=5&&!S.days[x.key])demo+='<button type="button" data-a="demoDay" data-v="'+x.key+'" style="height:40px;padding:0 14px;border:0;border-radius:20px;background:#F3F0EA;font-size:13px;font-weight:700">'+dayL(x.wd)+' '+dnum(x.date)+'</button>';});
 var hillsBg='<div class="calhills" aria-hidden="true"><svg width="100%" height="100%" viewBox="0 0 390 200" preserveAspectRatio="xMidYMin slice"><path d="M0 46Q70 18 150 36T300 28T390 32V200H0z" fill="#A9C66F"/><path d="M0 70Q100 46 210 64T390 56V200H0z" fill="#7FA44E"/><g fill="#F8C548"><circle cx="40" cy="88" r="4"/><circle cx="120" cy="92" r="4"/><circle cx="214" cy="94" r="4"/><circle cx="306" cy="92" r="4"/></g><g fill="#FFFFFF"><circle cx="78" cy="96" r="3"/><circle cx="168" cy="88" r="3"/><circle cx="262" cy="98" r="3"/><circle cx="350" cy="86" r="3"/></g></svg></div>';
 return hillsBg+'<div class="stack calpage" style="gap:12px"><div class="row">'+backBtn('go','home',''+t('홈으로')+'','')+'<h1 class="disp" style="font-size:24px">'+t('나의 큐티 달력')+'</h1></div>'+
 '<div class="calcard"><div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="icon-btn" type="button" data-a="calM" data-v="-1" aria-label="'+t('이전 달')+'" style="background:#F3F0EA">'+back()+'</button><div class="disp" style="font-size:22px">'+monthTitle(y,m)+'</div><button class="icon-btn" type="button" data-a="calM" data-v="1" aria-label="'+t('다음 달')+'" style="background:#F3F0EA">'+fwd()+'</button></div>'+
 '<div class="cal-h">'+calHead()+'</div><div class="cal">'+cells+'</div></div>'+
 banner+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div style="padding:12px 14px;border-radius:20px;background:#FBEBB8"><div style="font-size:12px;font-weight:500;color:#6E5410">'+t('이번 달 완료')+'</div><div class="disp" style="font-size:24px">'+t('{n}일',{n:done})+'</div></div><div style="padding:12px 14px;border-radius:20px;background:#DCE7C6"><div style="font-size:12px;font-weight:500;color:#44572A">'+t('연속 큐티')+'</div><div class="disp" style="font-size:24px">'+t('{n}일째',{n:streak})+'</div></div></div>'+
 (demo?'<div style="padding:14px;border-radius:20px;border:2px dashed #CBBFB3;background:rgba(255,255,255,.85);display:flex;flex-direction:column;gap:10px"><div style="font-size:12px;font-weight:700;color:#5E514A">'+t('관리자 미리 보기 · 이번 주 다른 요일의 큐티 열어 보기')+'</div><div style="display:flex;flex-wrap:wrap;gap:8px">'+demo+'</div><div class="meta">'+t('고른 날짜로 문제를 풀고, 다 풀면 그날에 기록돼요')+'</div></div>':'')+
 '</div>';
};
/* ===================== Full-body avatar + wardrobe =====================
   Outfit is stored per slot in S.outfit. Items are drawn on the matching body part; tops reuse SHIRTS.
   Every item may carry g:'m' (boys only) or g:'f' (girls only); no g = both. Boys never see skirts.
   Weekly rewards follow SCHEDULE (keyed by each week's Monday, YYYY-M-D); after the schedule ends they rotate through REWARD_ORDER. */
var SLOTS=['shirt','outer','bottom','shoes','glove','head','fa','face','hair','acc','prop'];
var SLOT_LABEL={shirt:'티셔츠 · 스웨터',outer:'판초',bottom:'바지 · 치마',shoes:'신발',glove:'장갑',head:'모자 · 리본',fa:'안경 · 머리띠',face:'표정',hair:'머리',acc:'가방 · 목도리',prop:'소품'};
function slotLabel(sl){return sl==='bottom'&&S.gender!=='girl'?'바지':SLOT_LABEL[sl];}
function gk(){return S.gender==='girl'?'f':'m';}
function shade(h,p){var n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,tg=p<0?0:255,q=Math.abs(p);r=Math.round((tg-r)*q+r);g=Math.round((tg-g)*q+g);b=Math.round((tg-b)*q+b);return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
function mir(s){return '<g transform="translate(120 0) scale(-1 1)">'+s+'</g>';}
/* tops: the original tees + winter sweaters (long sleeves) */
SHIRTS[0].def=true;SHIRTS[0].en='Basic Tee';
SHIRTS.forEach(function(s){if(s.id==='heart')s.g='f';});
SHIRTS.push(
 {id:'sw_snow',name:'눈꽃 스웨터',en:'Snowflake Sweater',color:'#EADFC8',pattern:'snow',long:1},
 {id:'sw_stripe',name:'줄무늬 스웨터',en:'Striped Sweater',color:'#3F5A8F',pattern:'stripe',long:1},
 {id:'sw_bear',name:'곰돌이 스웨터',en:'Teddy Sweater',color:'#B98A62',pattern:'bear',long:1},
 {id:'sw_turtle',name:'노랑 목폴라',en:'Yellow Turtleneck',color:'#F2BE3E',pattern:'none',long:1,neck:'turtle'},
 {id:'sw_hoodie',name:'파랑 후드티',en:'Blue Hoodie',color:'#5F86C4',pattern:'hoodie',long:1,neck:'hood',g:'m'},
 {id:'sw_argyle',name:'체크 니트',en:'Argyle Knit',color:'#9AA3B5',pattern:'argyle',long:1,g:'m'},
 {id:'sw_heart',name:'하트 니트',en:'Heart Knit',color:'#F4B6BF',pattern:'hearts',long:1,g:'f'},
 {id:'sw_cardi',name:'라벤더 가디건',en:'Lavender Cardigan',color:'#C9BEF2',pattern:'cardi',long:1,neck:'cardi',g:'f'},
 {id:'sw_mint',name:'민트 꽈배기',en:'Mint Cable Knit',color:'#B7DDC9',pattern:'cable',long:1,g:'f'}
);
Object.assign(SHIRT_EN,{sw_snow:'Snowflake Sweater',sw_stripe:'Striped Sweater',sw_bear:'Teddy Sweater',sw_turtle:'Yellow Turtleneck',sw_hoodie:'Blue Hoodie',sw_argyle:'Argyle Knit',sw_heart:'Heart Knit',sw_cardi:'Lavender Cardigan',sw_mint:'Mint Cable Knit'});
Object.assign(PAT_TEE,{
 snow:'<g stroke="#8FB8E6" stroke-width="1.6" stroke-linecap="round"><path d="M24 22v14M17.9 25.5l12.2 7M17.9 32.5l12.2-7"/></g><circle cx="24" cy="29" r="1.6" fill="#8FB8E6"/>',
 stripe:'<g fill="#FFFFFF"><rect x="4" y="23" width="40" height="3.2"/><rect x="4" y="29.5" width="40" height="3.2"/><rect x="4" y="36" width="40" height="3.2"/></g>',
 bear:'<circle cx="24" cy="29.5" r="6.6" fill="#8A5A3A"/><circle cx="18.8" cy="24" r="2.5" fill="#8A5A3A"/><circle cx="29.2" cy="24" r="2.5" fill="#8A5A3A"/><circle cx="24" cy="31.6" r="2.7" fill="#F1D6B8"/><circle cx="21.6" cy="28.2" r=".9" fill="#3A2620"/><circle cx="26.4" cy="28.2" r=".9" fill="#3A2620"/><circle cx="24" cy="30.6" r=".9" fill="#3A2620"/>',
 hoodie:'<path d="M15 36h18l1.4 7H13.6z" fill="#000" opacity=".12"/><path d="M21 22v8M27 22v8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/><circle cx="21" cy="31" r="1.1" fill="#FFFFFF"/><circle cx="27" cy="31" r="1.1" fill="#FFFFFF"/>',
 argyle:'<g fill="none" stroke="#FFFFFF" stroke-opacity=".75" stroke-width="1.5"><path d="M24 21l7 8-7 8-7-8z"/><path d="M10 29l7-8M38 29l-7-8M10 29l7 8M38 29l-7 8"/></g><path d="M24 24.5l3.6 4.5-3.6 4.5-3.6-4.5z" fill="#E8A5B0"/>',
 hearts:'<g fill="#FFFFFF"><path d="M24 36s-5-3-5-6.2a2.6 2.6 0 0 1 5-1.3 2.6 2.6 0 0 1 5 1.3c0 3.2-5 6.2-5 6.2z"/></g><g fill="#E8628F" opacity=".85"><circle cx="14" cy="26" r="1.5"/><circle cx="34" cy="26" r="1.5"/><circle cx="16" cy="36" r="1.5"/><circle cx="32" cy="36" r="1.5"/></g>',
 cardi:'<path d="M24 20v24" stroke="#A89BE0" stroke-width="1.4"/><g fill="#FFFFFF"><circle cx="24" cy="25" r="1.3"/><circle cx="24" cy="31" r="1.3"/><circle cx="24" cy="37" r="1.3"/></g>',
 cable:'<g fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"><path d="M18 22q3 3 0 6t0 6t0 6M24 22q-3 3 0 6t0 6t0 6M30 22q3 3 0 6t0 6t0 6"/></g>'
});
/* ----- items ----- */
var ITEMS={
 bottom:[
  {id:'b_basic',name:'기본 바지',en:'Basic Pants',type:'pants',shape:'straight',color:'#6F86B5',def:true,g:'m'},
  {id:'b_skirt_basic',name:'기본 치마',en:'Basic Skirt',type:'skirt',shape:'a',color:'#9DB4DD',def:true,g:'f'},
  {id:'b_shorts_sky',name:'하늘 반바지',en:'Sky Shorts',type:'shorts',color:'#9CCBE8'},
  {id:'b_shorts_mint',name:'초록 반바지',en:'Green Shorts',type:'shorts',color:'#A9C66F'},
  {id:'b_shorts_denim',name:'청반바지',en:'Denim Shorts',type:'shorts',shape:'cargo',color:'#5F86C4',g:'m'},
  {id:'b_pants_choco',name:'초코 바지',en:'Chocolate Pants',type:'pants',shape:'straight',color:'#7A5C4E'},
  {id:'b_skirt_pink',name:'핑크 주름치마',en:'Pink Pleated Skirt',type:'skirt',shape:'pleat',color:'#F2A79E',g:'f'},
  {id:'b_skirt_lav',name:'라벤더 튤립치마',en:'Lavender Tutu',type:'skirt',shape:'tutu',color:'#B7A8EE',g:'f'},
  {id:'b_skirt_plaid',name:'체크 치마',en:'Plaid Skirt',type:'skirt',shape:'plaid',color:'#D96A6A',g:'f'},
  {id:'b_skirt_mint',name:'민트 프릴치마',en:'Mint Frill Skirt',type:'skirt',shape:'tier',color:'#A8D8C4',g:'f'},
  {id:'p_jeans',name:'청바지',en:'Blue Jeans',type:'pants',shape:'jean',color:'#5E7FB5'},
  {id:'p_cargo',name:'카고 바지',en:'Cargo Pants',type:'pants',shape:'cargo',color:'#B9A88A'},
  {id:'p_jogger',name:'회색 조거팬츠',en:'Gray Joggers',type:'pants',shape:'jogger',color:'#9AA0AD'},
  {id:'p_cord',name:'골덴 바지',en:'Corduroy Pants',type:'pants',shape:'cord',color:'#8A5A3A',g:'m'},
  {id:'p_navy',name:'네이비 슬랙스',en:'Navy Slacks',type:'pants',shape:'straight',color:'#3E4A6E',g:'m'},
  {id:'p_wide',name:'크림 와이드팬츠',en:'Cream Wide Pants',type:'pants',shape:'wide',color:'#EDE0C8',g:'f'},
  {id:'p_flare',name:'나팔 청바지',en:'Flare Jeans',type:'pants',shape:'flare',color:'#8FB0DA',g:'f'},
  {id:'p_legging',name:'라벤더 레깅스',en:'Lavender Leggings',type:'pants',shape:'legging',color:'#B7A8EE',g:'f'},
  {id:'p_pinkjog',name:'핑크 조거팬츠',en:'Pink Joggers',type:'pants',shape:'jogger',color:'#F2A79E',g:'f'}],
 hair:[
  {id:'h_default',name:'원래 머리',en:'My Hair',def:true},
  {id:'h_black',name:'까만 머리',en:'Black Hair',color:'#2E2420'},
  {id:'h_caramel',name:'캐러멜 머리',en:'Caramel Hair',color:'#B07A4A'},
  {id:'h_honey',name:'꿀색 머리',en:'Honey Hair',color:'#D9A441'},
  {id:'h_berry',name:'베리 머리',en:'Berry Hair',color:'#9A4A52',g:'f'},
  {id:'h_spiky',name:'삐죽삐죽 머리',en:'Spiky Hair',style:'spiky',g:'m'},
  {id:'h_curly',name:'곱슬 머리',en:'Curly Hair',style:'curly',g:'m'},
  {id:'h_quiff',name:'올림 머리',en:'Quiff',style:'quiff',color:'#4A3226',g:'m'},
  {id:'h_bun',name:'똥머리',en:'Top Bun',style:'bun',g:'f'},
  {id:'h_buns',name:'양갈래 똥머리',en:'Twin Buns',style:'buns',g:'f'},
  {id:'h_pig',name:'땋은 양갈래',en:'Pigtails',style:'pig',g:'f'},
  {id:'h_pony',name:'포니테일',en:'Ponytail',style:'pony',g:'f'},
  {id:'h_long',name:'긴 웨이브 머리',en:'Long Wavy Hair',style:'long',color:'#7A4A2A',g:'f'}],
 shoes:[
  {id:'s_basic',name:'하얀 운동화',en:'White Sneakers',type:'sneaker',color:'#FFFFFF',def:true},
  {id:'s_pink',name:'핑크 운동화',en:'Pink Sneakers',type:'sneaker',color:'#E8628F',g:'f'},
  {id:'s_yellow',name:'노란 운동화',en:'Yellow Sneakers',type:'sneaker',color:'#F8C548'},
  {id:'s_lav',name:'보라 운동화',en:'Purple Sneakers',type:'sneaker',color:'#9B8AE3',g:'f'},
  {id:'s_boots',name:'초코 부츠',en:'Chocolate Boots',type:'boots',color:'#7A5C4E'},
  {id:'s_rain',name:'하늘 장화',en:'Sky Rain Boots',type:'boots',color:'#9CCBE8'},
  {id:'s_ugg',name:'카라멜 어그부츠',en:'Caramel Ugg Boots',type:'ugg',color:'#C99A6A'},
  {id:'s_ugg_pink',name:'핑크 어그부츠',en:'Pink Ugg Boots',type:'ugg',color:'#F0B4C2',g:'f'},
  {id:'s_ugg_gray',name:'회색 어그부츠',en:'Gray Ugg Boots',type:'ugg',color:'#A9ADB8',g:'m'},
  {id:'s_fur',name:'하얀 털부츠',en:'Fluffy White Boots',type:'ugg',color:'#F4EEE6',cuff:'#FFFFFF',g:'f'},
  {id:'s_snow',name:'눈길 부츠',en:'Snow Boots',type:'snow',color:'#4F6FA8',g:'m'},
  {id:'s_hitop',name:'빨강 농구화',en:'Red High-tops',type:'hitop',color:'#E0523A',g:'m'},
  {id:'s_mary',name:'리본 구두',en:'Ribbon Mary Janes',type:'mary',color:'#C2456F',g:'f'},
  {id:'s_ballet',name:'발레 슈즈',en:'Ballet Flats',type:'ballet',color:'#F4B6C6',g:'f'}],
 head:[
  {id:'hd_none',name:'없음',en:'None',def:true},
  {id:'hd_cap',name:'주황 모자',en:'Orange Cap',type:'cap',color:'#E0743A'},
  {id:'hd_bow',name:'핑크 리본',en:'Pink Bow',type:'bow',color:'#E8628F',g:'f'},
  {id:'hd_crown',name:'반짝 왕관',en:'Sparkly Crown',type:'crown',color:'#F8C548'},
  {id:'hd_flower',name:'꽃 핀',en:'Flower Clip',type:'flower',color:'#F2A79E',g:'f'},
  {id:'hd_beanie',name:'보라 털모자',en:'Purple Beanie',type:'beanie',color:'#9B8AE3'},
  {id:'hd_pompom',name:'빨강 방울모자',en:'Red Pom-pom Hat',type:'pompom',color:'#E0523A'},
  {id:'hd_bear',name:'곰돌이 모자',en:'Teddy Bear Hat',type:'bear',color:'#A8764E'},
  {id:'hd_earflap',name:'귀덮개 모자',en:'Earflap Hat',type:'earflap',color:'#7C93B8',g:'m'},
  {id:'hd_dino',name:'공룡 모자',en:'Dino Hat',type:'dino',color:'#7FB36A',g:'m'},
  {id:'hd_bunny',name:'토끼 모자',en:'Bunny Hat',type:'bunny',color:'#FFFFFF',g:'f'},
  {id:'hd_cat',name:'고양이 모자',en:'Kitty Hat',type:'cat',color:'#B9B2C9',g:'f'}],
 fa:[
  {id:'fa_none',name:'없음',en:'None',def:true},
  {id:'a_glasses',name:'동그란 안경',en:'Round Glasses',type:'round'},
  {id:'fa_sq',name:'네모 안경',en:'Square Glasses',type:'square'},
  {id:'a_hglasses',name:'하트 안경',en:'Heart Glasses',type:'heart',g:'f'},
  {id:'fa_sun',name:'멋쟁이 선글라스',en:'Cool Sunglasses',type:'sun'},
  {id:'fa_ribbon',name:'리본 머리띠',en:'Ribbon Headband',type:'ribbon',color:'#F2A79E',g:'f'},
  {id:'fa_cat',name:'고양이 귀 머리띠',en:'Kitty Ear Headband',type:'catband',color:'#4A3730',g:'f'},
  {id:'fa_bunny',name:'토끼 귀 머리띠',en:'Bunny Ear Headband',type:'bunnyband',color:'#FFFFFF',g:'f'},
  {id:'fa_bear',name:'곰돌이 귀 머리띠',en:'Teddy Ear Headband',type:'bearband',color:'#A8764E'},
  {id:'fa_muff',name:'폭신 귀마개',en:'Fluffy Earmuffs',type:'muff',color:'#F6EBDD'},
  {id:'fa_phone',name:'민트 헤드폰',en:'Mint Headphones',type:'phone',color:'#A8D8C4'}],
 face:[
  {id:'f_none',name:'기본 얼굴',en:'Basic Face',def:true},
  {id:'f_blush',name:'발그레 볼',en:'Rosy Cheeks'},
  {id:'f_wink',name:'윙크',en:'Wink'},
  {id:'f_freckles',name:'주근깨',en:'Freckles'},
  {id:'f_hearts',name:'하트 볼',en:'Heart Cheeks'},
  {id:'f_grin',name:'활짝 웃음',en:'Big Smile'}],
 acc:[
  {id:'a_none',name:'없음',en:'None',def:true},
  {id:'a_bag',name:'크로스백',en:'Crossbody Bag'},
  {id:'a_scarf',name:'목도리',en:'Scarf'},
  {id:'a_backpack',name:'책가방',en:'Backpack'}],
 glove:[
  {id:'gl_none',name:'맨손',en:'Bare Hands',def:true},
  {id:'gl_red',name:'빨강 벙어리장갑',en:'Red Mittens',type:'mitten',color:'#E0523A',cuff:'#FFFFFF'},
  {id:'gl_bear',name:'곰발 장갑',en:'Bear Paw Mittens',type:'paw',color:'#A8764E',cuff:'#F1D6B8'},
  {id:'gl_snow',name:'눈꽃 장갑',en:'Snowflake Gloves',type:'snow',color:'#3F5A8F',cuff:'#FFFFFF'},
  {id:'gl_blue',name:'파랑 털장갑',en:'Blue Knit Gloves',type:'mitten',color:'#6FA3E0',cuff:'#3F5A8F',g:'m'},
  {id:'gl_gray',name:'줄무늬 장갑',en:'Striped Gloves',type:'stripe',color:'#9AA0AD',cuff:'#4A5568',g:'m'},
  {id:'gl_pink',name:'핑크 털장갑',en:'Pink Fluffy Mittens',type:'mitten',color:'#F4B6C6',cuff:'#FFFFFF',g:'f'},
  {id:'gl_mint',name:'민트 하트장갑',en:'Mint Heart Gloves',type:'heart',color:'#A8D8C4',cuff:'#FFFFFF',g:'f'},
  {id:'gl_cream',name:'폭신 크림장갑',en:'Fluffy Cream Mittens',type:'mitten',color:'#F3E6D2',cuff:'#E0B7A0',g:'f'}],
 outer:[
  {id:'o_none',name:'없음',en:'None',def:true},
  {id:'o_cream',name:'크림 판초',en:'Cream Poncho',color:'#F1E4CC',trim:'#E8B9A0',pat:'plain'},
  {id:'o_red',name:'빨강 판초',en:'Red Poncho',color:'#D9524A',trim:'#FFFFFF',pat:'plain'},
  {id:'o_snow',name:'눈꽃 판초',en:'Snowflake Poncho',color:'#3F5A8F',trim:'#FFFFFF',pat:'snow'},
  {id:'o_bear',name:'곰돌이 판초',en:'Teddy Poncho',color:'#B98A62',trim:'#F1D6B8',pat:'bear'},
  {id:'o_plaid',name:'체크 판초',en:'Plaid Poncho',color:'#C4473F',trim:'#2E2E36',pat:'plaid',g:'m'},
  {id:'o_pink',name:'핑크 방울 판초',en:'Pink Pom-pom Poncho',color:'#F4B6C6',trim:'#FFFFFF',pat:'dots',g:'f'},
  {id:'o_lav',name:'라벤더 하트 판초',en:'Lavender Heart Poncho',color:'#C9BEF2',trim:'#FFFFFF',pat:'hearts',g:'f'},
  {id:'o_mint',name:'민트 판초',en:'Mint Poncho',color:'#B7DDC9',trim:'#FFFFFF',pat:'plain',g:'f'}],
 prop:[
  {id:'p_none',name:'없음',en:'None',def:true},
  {id:'x_tree',name:'크리스마스 트리',en:'Christmas Tree',type:'tree',side:1},
  {id:'x_sled',name:'썰매',en:'Sled',type:'sled',side:1},
  {id:'x_teddy',name:'산타 곰돌이',en:'Santa Teddy',type:'teddy',side:1},
  {id:'x_snowman',name:'눈사람',en:'Snowman',type:'snowman',side:1},
  {id:'x_gift',name:'선물 상자',en:'Gift Boxes',type:'gift',side:1},
  {id:'x_santa',name:'산타 모자',en:'Santa Hat',type:'santa'},
  {id:'x_antler',name:'루돌프 뿔',en:'Reindeer Antlers',type:'antler'},
  {id:'k_helmet_red',name:'빨강 스키 헬멧',en:'Red Ski Helmet',type:'helmet',color:'#E0523A'},
  {id:'k_helmet_blue',name:'파랑 스키 헬멧',en:'Blue Ski Helmet',type:'helmet',color:'#4F86D6',g:'m'},
  {id:'k_helmet_pink',name:'핑크 스키 헬멧',en:'Pink Ski Helmet',type:'helmet',color:'#F28CB0',g:'f'},
  {id:'k_skis',name:'스키와 스틱',en:'Skis and Poles',type:'skis'},
  {id:'k_board',name:'스노보드',en:'Snowboard',type:'board',side:1},
  {id:'k_tube',name:'눈썰매 튜브',en:'Snow Tube',type:'tube',side:1}]
};
var DEF_OUTFIT={shirt:'starter'};
function slotItems(slot){var L=slot==='shirt'?SHIRTS:ITEMS[slot],g=gk();return L.filter(function(x){return !x.g||x.g===g;});}
function defId(slot){var L=slotItems(slot);for(var i=0;i<L.length;i++)if(L[i].def)return L[i].id;return L[0].id;}
function itemOf(slot,id){var L=slotItems(slot);for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return L[0];}
function slotOfItem(id){for(var i=0;i<SLOTS.length;i++){if(slotItems(SLOTS[i]).some(function(x){return x.id===id;}))return SLOTS[i];}return null;}
function itemName(slot,id){if(slot==='shirt')return shirtName(id);var it=itemOf(slot,id);return isEn()?(it.en||it.name):it.name;}
function owns(slot,id){var L=slotItems(slot),it=null;for(var i=0;i<L.length;i++)if(L[i].id===id)it=L[i];return !!it&&(!!it.def||S.unlocked.indexOf(id)>=0);}
function outfit(){var o={};SLOTS.forEach(function(k){var v=(S.outfit&&S.outfit[k])||'';if(k==='shirt')v=S.equipped||v;if(!slotItems(k).some(function(x){return x.id===v;}))v=defId(k);o[k]=v;});return o;}
function defOutfit(){var o={};SLOTS.forEach(function(k){o[k]=defId(k);});return o;}
/* ----- weekly gifts: [slot, optional list of item ids]; several entries = pick one from each ----- */
var WINTER_SHOES=['s_ugg','s_ugg_pink','s_ugg_gray','s_fur','s_snow','s_boots','s_rain','s_hitop','s_mary','s_ballet'];
var SCHEDULE={
 '2026-10-19':{c:[['shirt',['mint','star','heart','dots','cross']]],title:'새 티셔츠',en:'New Tees'},
 '2026-10-26':{c:[['bottom',['b_shorts_sky','b_shorts_mint','b_shorts_denim','b_pants_choco','b_skirt_pink','b_skirt_lav','b_skirt_plaid','b_skirt_mint']]],title:'새 바지와 치마',titleM:'새 바지',en:'New Pants and Skirts',enM:'New Pants'},
 '2026-11-2':{c:[['shoes',WINTER_SHOES]],title:'따뜻한 겨울 신발',en:'Cozy Winter Shoes'},
 '2026-11-9':{c:[['fa']],title:'안경과 머리띠',en:'Glasses and Headbands'},
 '2026-11-16':{c:[['shirt',['sw_snow','sw_stripe','sw_bear','sw_turtle','sw_hoodie','sw_argyle','sw_heart','sw_cardi','sw_mint']]],title:'포근한 스웨터',en:'Cozy Sweaters'},
 '2026-11-23':{c:[['bottom',['p_jeans','p_cargo','p_jogger','p_cord','p_navy','p_wide','p_flare','p_legging','p_pinkjog']]],title:'새 긴바지',en:'New Long Pants'},
 '2026-11-30':{c:[['hair']],title:'새 머리 모양',en:'New Hairstyles'},
 '2026-12-7':{c:[['glove'],['head',['hd_beanie','hd_pompom','hd_bear','hd_earflap','hd_dino','hd_bunny','hd_cat']]],title:'장갑과 모자',en:'Gloves and Hats'},
 '2026-12-14':{c:[['outer']],title:'귀여운 판초',en:'Cute Ponchos'},
 '2026-12-21':{c:[['prop',['x_tree','x_sled','x_teddy','x_snowman','x_gift','x_santa','x_antler']]],title:'크리스마스 선물',en:'Christmas Gifts'},
 '2026-12-28':{c:[['prop',['k_helmet_red','k_helmet_blue','k_helmet_pink','k_skis','k_board','k_tube']]],title:'스키 놀이',en:'Ski Fun'}
};
var REWARD_ORDER=['acc','head','face','hair','shoes','fa','shirt','bottom','outer','glove','prop'];
var REWARD_TITLE={shirt:'새 티셔츠',outer:'새 판초',bottom:'새 바지와 치마',hair:'새 머리 모양',shoes:'새 신발',glove:'새 장갑',acc:'새 액세서리',head:'새 모자와 리본',fa:'안경과 머리띠',face:'새 얼굴 꾸미기',prop:'새 소품'};
var REWARD_TITLE_EN={shirt:'New Tops',outer:'New Ponchos',bottom:'New Pants and Skirts',hair:'New Hairstyles',shoes:'New Shoes',glove:'New Gloves',acc:'New Accessories',head:'New Hats and Ribbons',fa:'Glasses and Headbands',face:'New Faces',prop:'New Props'};
var REWARD_BASE=new Date(2026,9,19);
function rTitle(r){return isEn()?r.en:r.title;}
/* the gift for a week (Monday key): {category, cats:[{slot,items}], items (all), title, en} */
function reward(wk){
 var key=wk||week().wk,p=key.split('-'),mon=new Date(+p[0],+p[1]-1,+p[2]),k=mon.getFullYear()+'-'+(mon.getMonth()+1)+'-'+mon.getDate();
 var sc=SCHEDULE[k],cs,title,en;
 if(sc){cs=sc.c;title=(S.gender!=='girl'&&sc.titleM)||sc.title;en=(S.gender!=='girl'&&sc.enM)||sc.en;}
 else{var n=Math.round((mon-REWARD_BASE)/(7*864e5)),sl=REWARD_ORDER[((n%REWARD_ORDER.length)+REWARD_ORDER.length)%REWARD_ORDER.length];cs=[[sl]];title=REWARD_TITLE[sl];en=REWARD_TITLE_EN[sl];}
 var cats=[],all=[];
 cs.forEach(function(c){var ids=slotItems(c[0]).filter(function(x){return !x.def&&(!c[1]||c[1].indexOf(x.id)>=0);}).map(function(x){return x.id;});if(ids.length){cats.push({slot:c[0],items:ids});all=all.concat(ids);}});
 return {category:cats.length?cats[0].slot:cs[0][0],cats:cats,items:all,title:title,en:en};
}
function rewardWeekOf(id){/* first upcoming week (from this week) whose gift includes the item */
 var W=week(),m=new Date(W.days[0].date);for(var i=0;i<16;i++){var r=reward(dkey(m));if(r.items.indexOf(id)>=0)return {i:i,date:new Date(m)};m.setDate(m.getDate()+7);}return null;}

function recolor(str,from,to){return to&&from?str.split(from).join(to):str;}
var HAIR_BASE={boy:['#5A3A2E','#2E2420','#7A4A2A'],girl:['#5A3A2E','#3A2620','#8A5A3A']};
function eyeOpen(cx){return '<ellipse cx="'+cx+'" cy="27.6" rx="1.9" ry="2.3" fill="#3A2620"/><circle cx="'+(cx-.6)+'" cy="26.7" r=".85" fill="#fff"/><circle cx="'+(cx+.7)+'" cy="28.5" r=".4" fill="#fff"/>';}
/* hair styles: extra hair behind the head (b) and on top of it (t) */
function hairStyle(st,c){
 var b='',t='';
 if(st==='bun')t='<circle cx="24" cy="13.6" r="4.2" fill="'+c+'"/>';
 else if(st==='buns')t='<circle cx="13.5" cy="15.5" r="4.3" fill="'+c+'"/><circle cx="34.5" cy="15.5" r="4.3" fill="'+c+'"/><circle cx="14.6" cy="19.4" r="1.4" fill="#F2A79E"/><circle cx="33.4" cy="19.4" r="1.4" fill="#F2A79E"/>';
 else if(st==='pig'){b='<path d="M12.5 24q-6 2-6.5 12q-.4 5 2.6 6.2q3.2 1 4.2-3q1.2-6 1.4-12z" fill="'+c+'"/><path d="M35.5 24q6 2 6.5 12q.4 5-2.6 6.2q-3.2 1-4.2-3q-1.2-6-1.4-12z" fill="'+c+'"/>';t='<path d="M12.4 22.6l-4-1.6v4.2zM12.4 22.6l2.6-3.6v5z" fill="#E8628F"/><path d="M35.6 22.6l4-1.6v4.2zM35.6 22.6l-2.6-3.6v5z" fill="#E8628F"/><circle cx="12.4" cy="22.6" r="1.3" fill="#C2456F"/><circle cx="35.6" cy="22.6" r="1.3" fill="#C2456F"/>';}
 else if(st==='pony'){b='<path d="M34 20q10 0 9.5 12q-.5 8-4.5 10q-3 1-2.6-3q.6-6 .4-9q-.6-5-2.8-10z" fill="'+c+'"/>';t='<circle cx="34.2" cy="20.4" r="1.8" fill="#E8628F"/><path d="M34.2 20.4l-3.6-2.4v4.8zM34.2 20.4l3.6-2.4v4.8z" fill="#E8628F"/>';}
 else if(st==='long')b='<path d="M10 25a14 14 0 0 1 28 0v17q-4 3-7 0q-3 2.5-7 0q-3 2.5-7 0q-3 2.5-7 0z" fill="'+c+'"/>';
 else if(st==='spiky')t='<path d="M12.6 23.6L12 13.4l5.6 4.2L19 8l4.6 7.4L29 8.6l.8 8.4 5.4-3.4-.6 10z" fill="'+c+'"/>';
 else if(st==='curly')t='<g fill="'+c+'"><circle cx="14" cy="19.5" r="3.9"/><circle cx="18" cy="14.8" r="4.3"/><circle cx="24" cy="12.6" r="4.6"/><circle cx="30" cy="14.8" r="4.3"/><circle cx="34" cy="19.5" r="3.9"/><circle cx="24" cy="17.2" r="4"/></g>';
 else if(st==='quiff')t='<path d="M12.8 24.5q-1-11 10-12.6q11-1 12.4 6.4q.6 3.4-.4 6.2q-4-5-10-5.4q-7 .2-12 5.4z" fill="'+c+'"/><circle cx="20" cy="12.6" r="4.3" fill="'+c+'"/>';
 return {b:b,t:t};
}
/* head parts in the 48×48 portrait coordinates (head centre 24,26 r11) */
function headParts(av,o,gender,idx){
 var base=(HAIR_BASE[gender]||HAIR_BASE.boy)[(idx||1)-1],hi=itemOf('hair',o.hair),hc=hi.color,girl=gender==='girl';
 var back=recolor(av.back,base,hc),front=recolor(av.front,base,hc),hairCol=hc||base;
 var f=itemOf('face',o.face).id;
 var eyes=f==='f_wink'?'<path d="M18.2 27.8q1.8-2 3.6 0" fill="none" stroke="#3A2620" stroke-width="1.3" stroke-linecap="round"/>'+eyeOpen(28.2):eyeOpen(19.8)+eyeOpen(28.2);
 /* girls get little lashes, boys get eyebrows */
 var lash=girl?'<path d="M17.6 26l-1.7-.9M18.1 25l-.8-1.6M30.4 26l1.7-.9M29.9 25l.8-1.6" fill="none" stroke="#3A2620" stroke-width=".9" stroke-linecap="round"/>':'<path d="M17.6 23.4q2.2-1.1 4.4 0M26 23.4q2.2-1.1 4.4 0" fill="none" stroke="#5A3A2E" stroke-width="1.1" stroke-linecap="round"/>';
 var cheeks=f==='f_blush'?'<ellipse cx="17" cy="31" rx="2.8" ry="2" fill="#F28C9A" opacity=".85"/><ellipse cx="31" cy="31" rx="2.8" ry="2" fill="#F28C9A" opacity=".85"/>':
  f==='f_hearts'?'<path d="M17.5 32.6s-2-1.2-2-2.5a1 1 0 0 1 2-.5 1 1 0 0 1 2 .5c0 1.3-2 2.5-2 2.5z" fill="#E8628F"/><path d="M30.5 32.6s-2-1.2-2-2.5a1 1 0 0 1 2-.5 1 1 0 0 1 2 .5c0 1.3-2 2.5-2 2.5z" fill="#E8628F"/>':
  '<ellipse cx="16.6" cy="31.6" rx="2.7" ry="1.8" fill="#F7A39A" opacity=".8"/><ellipse cx="31.4" cy="31.6" rx="2.7" ry="1.8" fill="#F7A39A" opacity=".8"/>'+(f==='f_freckles'?'<g fill="#C98A6A"><circle cx="16.6" cy="30" r=".45"/><circle cx="18" cy="31.4" r=".45"/><circle cx="16.9" cy="32" r=".45"/><circle cx="31.4" cy="30" r=".45"/><circle cx="30" cy="31.4" r=".45"/><circle cx="31.1" cy="32" r=".45"/></g>':'');
 var mouth=f==='f_grin'?'<path d="M20.8 31h6.4a3.2 3.2 0 0 1-6.4 0z" fill="#5A2E22"/>':'<path d="M22.2 31.6q1.8 1.9 3.6 0" fill="none" stroke="#B5523F" stroke-width="1.3" stroke-linecap="round"/>';
 var hs=hairStyle(hi.style,hairCol),top=hs.t;back+=hs.b;
 /* glasses and headbands (face-accessory slot) */
 var fa=itemOf('fa',o.fa),gl='',fb='';
 if(fa.type==='round')gl='<g fill="#fff" fill-opacity=".25" stroke="#7A5C4E" stroke-width="1.1"><circle cx="19.8" cy="27.6" r="3.7"/><circle cx="28.2" cy="27.6" r="3.7"/></g><path d="M23.5 27q.5-.6 1 0M16.1 27l-2.4-.8M31.9 27l2.4-.8" fill="none" stroke="#7A5C4E" stroke-width="1"/>';
 else if(fa.type==='square')gl='<g fill="#fff" fill-opacity=".25" stroke="#3F5A8F" stroke-width="1.2"><rect x="15.6" y="24.2" width="8.4" height="6.8" rx="2"/><rect x="24" y="24.2" width="8.4" height="6.8" rx="2"/></g><path d="M23.6 26.6h.8M15.6 25.6l-2.4-.6M32.4 25.6l2.4-.6" fill="none" stroke="#3F5A8F" stroke-width="1.1"/>';
 else if(fa.type==='sun')gl='<g fill="#2E2E36" stroke="#2E2E36" stroke-width="1"><rect x="15.4" y="24.4" width="8.8" height="6.4" rx="3"/><rect x="23.8" y="24.4" width="8.8" height="6.4" rx="3"/></g><path d="M17.4 26l2 .1M25.8 26l2 .1" stroke="#fff" stroke-opacity=".7" stroke-width=".9" stroke-linecap="round"/><path d="M24 26.4h-.2M15.4 25.4l-2.4-.6M32.6 25.4l2.4-.6" stroke="#2E2E36" stroke-width="1.1"/>';
 else if(fa.type==='heart')gl='<g fill="#E8628F" opacity=".9"><path d="M19.8 31.2s-3.8-2.2-3.8-4.6a1.9 1.9 0 0 1 3.8-.8 1.9 1.9 0 0 1 3.8.8c0 2.4-3.8 4.6-3.8 4.6z"/><path d="M28.2 31.2s-3.8-2.2-3.8-4.6a1.9 1.9 0 0 1 3.8-.8 1.9 1.9 0 0 1 3.8.8c0 2.4-3.8 4.6-3.8 4.6z"/></g><path d="M23.5 26.6h1" stroke="#C2456F" stroke-width=".9"/>';
 else if(fa.type==='ribbon')fb='<path d="M13.2 22Q24 9.5 34.8 22" fill="none" stroke="'+fa.color+'" stroke-width="2.6" stroke-linecap="round"/><path d="M31.6 14.6l-5.2-3.2v6.6zM31.6 14.6l5-3.2v6.6z" fill="'+shade(fa.color,-.12)+'"/><circle cx="31.6" cy="14.6" r="1.7" fill="#E8628F"/>';
 else if(fa.type==='catband')fb='<path d="M13 23Q24 10 35 23" fill="none" stroke="'+fa.color+'" stroke-width="2.2" stroke-linecap="round"/><path d="M14.4 17.8l-.6-8 5.8 4zM33.6 17.8l.6-8-5.8 4z" fill="'+fa.color+'"/><path d="M15.2 15.6l-.2-3.4 2.4 1.8zM32.8 15.6l.2-3.4-2.4 1.8z" fill="#F4B6C6"/>';
 else if(fa.type==='bunnyband')fb='<path d="M13 23Q24 10 35 23" fill="none" stroke="#F4B6C6" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="17.4" cy="9.6" rx="2.8" ry="7.4" fill="#FFFFFF" stroke="#E7DDE0" stroke-width=".7" transform="rotate(-8 17.4 9.6)"/><ellipse cx="30.6" cy="9.6" rx="2.8" ry="7.4" fill="#FFFFFF" stroke="#E7DDE0" stroke-width=".7" transform="rotate(8 30.6 9.6)"/><ellipse cx="17.4" cy="10.4" rx="1.3" ry="5" fill="#F4B6C6" transform="rotate(-8 17.4 10.4)"/><ellipse cx="30.6" cy="10.4" rx="1.3" ry="5" fill="#F4B6C6" transform="rotate(8 30.6 10.4)"/>';
 else if(fa.type==='bearband')fb='<path d="M13 23Q24 10 35 23" fill="none" stroke="'+fa.color+'" stroke-width="2.2" stroke-linecap="round"/><circle cx="15.4" cy="15.6" r="3.6" fill="'+fa.color+'"/><circle cx="32.6" cy="15.6" r="3.6" fill="'+fa.color+'"/><circle cx="15.4" cy="15.8" r="1.8" fill="#F1D6B8"/><circle cx="32.6" cy="15.8" r="1.8" fill="#F1D6B8"/>';
 else if(fa.type==='muff')fb='<path d="M12.6 27Q24 4 35.4 27" fill="none" stroke="#6B5B66" stroke-width="2" stroke-linecap="round"/><g fill="'+fa.color+'" stroke="#E4D3C0" stroke-width=".7"><circle cx="12.4" cy="27.6" r="4.6"/><circle cx="35.6" cy="27.6" r="4.6"/></g><g fill="#fff" opacity=".8"><circle cx="11" cy="26.4" r="1.2"/><circle cx="13.6" cy="29" r="1.2"/><circle cx="37" cy="26.4" r="1.2"/><circle cx="34.4" cy="29" r="1.2"/></g>';
 else if(fa.type==='phone')fb='<path d="M12.4 27Q24 5 35.6 27" fill="none" stroke="'+fa.color+'" stroke-width="2.4" stroke-linecap="round"/><g fill="'+fa.color+'" stroke="'+shade(fa.color,-.18)+'" stroke-width=".9"><rect x="8.8" y="23.4" width="6.2" height="9" rx="3.1"/><rect x="33" y="23.4" width="6.2" height="9" rx="3.1"/></g><g fill="#fff" opacity=".6"><rect x="10.2" y="25.2" width="3.4" height="5.4" rx="1.7"/><rect x="34.4" y="25.2" width="3.4" height="5.4" rx="1.7"/></g>';
 /* hats */
 var h=itemOf('head',o.head),hat='';
 if(h.type==='cap')hat='<path d="M12.6 22.5a11.4 11.4 0 0 1 22.8 0z" fill="'+h.color+'"/><path d="M29 21h9.5a1.8 1.8 0 0 1 0 3.6H29z" fill="'+h.color+'"/><circle cx="24" cy="11.6" r="1.4" fill="'+h.color+'"/><path d="M24 14.2l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="#fff" opacity=".9"/>';
 else if(h.type==='beanie')hat='<path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="'+h.color+'"/><rect x="12" y="20.6" width="24" height="4" rx="2" fill="#C9BEF2"/><circle cx="24" cy="10.6" r="3.2" fill="#C9BEF2"/><path d="M17.5 20.6l1.6-6M24 20.6v-8.4M30.5 20.6l-1.6-6" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round"/>';
 else if(h.type==='bow')hat='<path d="M31.5 16 25 11.6v8.8zM31.5 16l6.5-4.4v8.8z" fill="'+h.color+'"/><circle cx="28" cy="14.6" r=".8" fill="#fff" opacity=".8"/><circle cx="35" cy="14.6" r=".8" fill="#fff" opacity=".8"/><circle cx="31.5" cy="16" r="2" fill="#C2456F"/>';
 else if(h.type==='crown')hat='<path d="M17 17.5l1.2-6 3.4 3.4L24 9.6l2.4 5.3 3.4-3.4 1.2 6z" fill="'+h.color+'" stroke="#E0A82E" stroke-width=".6" stroke-linejoin="round"/><circle cx="24" cy="14.8" r=".9" fill="#E8628F"/>';
 else if(h.type==='flower')hat='<g fill="'+h.color+'"><circle cx="32.5" cy="14.6" r="1.7"/><circle cx="34.6" cy="16.2" r="1.7"/><circle cx="33.8" cy="18.6" r="1.7"/><circle cx="31.2" cy="18.6" r="1.7"/><circle cx="30.4" cy="16.2" r="1.7"/></g><circle cx="32.5" cy="16.9" r="1.1" fill="#F8C548"/>';
 else if(h.type==='pompom')hat='<path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="'+h.color+'"/><path d="M16 21.4l1.4-6M21 20.4l.8-8M27 20.4l-.8-8M32 21.4l-1.4-6" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/><rect x="11.6" y="20.6" width="24.8" height="4.6" rx="2.3" fill="#FFFFFF"/><circle cx="24" cy="10.2" r="3.9" fill="#FFFFFF"/>';
 else if(h.type==='bear')hat='<circle cx="14" cy="15" r="3.9" fill="'+h.color+'"/><circle cx="34" cy="15" r="3.9" fill="'+h.color+'"/><circle cx="14" cy="15.3" r="2" fill="#F1D6B8"/><circle cx="34" cy="15.3" r="2" fill="#F1D6B8"/><path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="'+h.color+'"/><rect x="12" y="20.8" width="24" height="4" rx="2" fill="'+shade(h.color,.3)+'"/>';
 else if(h.type==='earflap')hat='<path d="M12.2 22.6q-2 9 .6 13.6q3 1.4 4-1.6v-12z" fill="'+h.color+'"/><path d="M35.8 22.6q2 9-.6 13.6q-3 1.4-4-1.6v-12z" fill="'+h.color+'"/><path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="'+shade(h.color,-.1)+'"/><rect x="12" y="20.8" width="24" height="3.6" rx="1.8" fill="#FFFFFF" opacity=".85"/><path d="M13.6 36.4l-.4 3.4M34.4 36.4l.4 3.4" stroke="#E0523A" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="11.4" r="2.2" fill="#FFFFFF"/>';
 else if(h.type==='dino')hat='<path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="'+h.color+'"/><path d="M19.4 12.4l2-4.6 2.6 4.4 2.6-4.4 2 4.6z" fill="#F29A4A"/><circle cx="17.6" cy="15.6" r="2.6" fill="#FFFFFF"/><circle cx="30.4" cy="15.6" r="2.6" fill="#FFFFFF"/><circle cx="17.8" cy="15.8" r="1.2" fill="#3A2620"/><circle cx="30.2" cy="15.8" r="1.2" fill="#3A2620"/><path d="M13.4 22.2l2 2.6 2-2.6 2 2.6 2-2.6M24.6 22.2l2 2.6 2-2.6 2 2.6 2-2.6" fill="none" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/>';
 else if(h.type==='bunny')hat='<ellipse cx="17.6" cy="8.6" rx="2.9" ry="7.6" fill="#FFFFFF" stroke="#E7DDE0" stroke-width=".7" transform="rotate(-10 17.6 8.6)"/><ellipse cx="30.4" cy="8.6" rx="2.9" ry="7.6" fill="#FFFFFF" stroke="#E7DDE0" stroke-width=".7" transform="rotate(10 30.4 8.6)"/><ellipse cx="17.6" cy="9.4" rx="1.3" ry="5.2" fill="#F4B6C6" transform="rotate(-10 17.6 9.4)"/><ellipse cx="30.4" cy="9.4" rx="1.3" ry="5.2" fill="#F4B6C6" transform="rotate(10 30.4 9.4)"/><path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="#FFFFFF" stroke="#E7DDE0" stroke-width=".7"/><circle cx="24" cy="12.6" r="0" fill="none"/>';
 else if(h.type==='cat')hat='<path d="M13.4 18.4L12.8 7.6l7 5.4zM34.6 18.4l.6-10.8-7 5.4z" fill="'+h.color+'"/><path d="M14.6 15.6l-.2-4.4 3.2 2.4zM33.4 15.6l.2-4.4-3.2 2.4z" fill="#F4B6C6"/><path d="M12.6 23a11.4 11.4 0 0 1 22.8 0z" fill="'+h.color+'"/><path d="M20 16.5l.6 4M24 15.6v5M28 16.5l-.6 4" stroke="#fff" stroke-opacity=".4" stroke-width="1.3" stroke-linecap="round"/>';
 /* props worn on the head */
 var pr=itemOf('prop',o.prop),ph='';
 if(pr.type==='santa')ph='<path d="M13 21.6Q24 4.4 40 10.6Q31 12.6 35.6 21.6Z" fill="#D9423A"/><rect x="11.6" y="19.6" width="25" height="4.8" rx="2.4" fill="#FFFFFF"/><circle cx="40.6" cy="10.4" r="3.2" fill="#FFFFFF"/>';
 else if(pr.type==='antler')ph='<g fill="none" stroke="#8A5A3A" stroke-width="1.9" stroke-linecap="round"><path d="M16.6 15Q13 8.6 14.6 3.6M15 9Q12 7.4 10.4 8"/><path d="M31.4 15Q35 8.6 33.4 3.6M33 9Q36 7.4 37.6 8"/></g><circle cx="24" cy="29.7" r="1.7" fill="#E0523A"/><circle cx="23.5" cy="29.2" r=".5" fill="#fff"/>';
 else if(pr.type==='helmet'){var hc2=pr.color;ph='<circle cx="12.2" cy="28" r="3.4" fill="'+shade(hc2,-.18)+'"/><circle cx="35.8" cy="28" r="3.4" fill="'+shade(hc2,-.18)+'"/><path d="M11.8 25.4a12.2 12.2 0 0 1 24.4 0z" fill="'+hc2+'"/><path d="M24 13.2v12.2" stroke="#fff" stroke-opacity=".55" stroke-width="2.2"/><rect x="11.8" y="19" width="24.4" height="4.2" rx="2.1" fill="#34456A"/><rect x="16.6" y="16.8" width="14.8" height="7.6" rx="3.8" fill="#8FDCF0" stroke="#FFFFFF" stroke-width=".9"/><path d="M19 19.2l3 .2" stroke="#fff" stroke-width="1" stroke-linecap="round"/>';}
 return {back:back,head:'<circle cx="24" cy="26" r="11" fill="'+av.skin+'"/>'+front+eyes+lash+cheeks+mouth+gl+fb+top+hat+ph};
}

/* ----- bottoms (pants shapes for both, skirts for girls only) ----- */
function bottomSvg(bt){
 var c=bt.color,d=shade(c,-.16),l=shade(c,.3),sh=bt.shape||'',s='',leg;
 if(bt.type==='skirt'){
  if(sh==='tutu')return '<path d="M44 116h32l4 9H40z" fill="'+d+'"/><ellipse cx="60" cy="139" rx="38" ry="11" fill="'+c+'"/><ellipse cx="60" cy="134" rx="32" ry="9.4" fill="'+l+'"/><ellipse cx="60" cy="129" rx="25" ry="7.6" fill="'+shade(c,.55)+'"/><g fill="#FFFFFF" opacity=".7"><circle cx="40" cy="138" r="1.2"/><circle cx="52" cy="144" r="1.2"/><circle cx="68" cy="145" r="1.2"/><circle cx="80" cy="138" r="1.2"/></g>';
  if(sh==='tier')return '<path d="M34 134h52l6 13q-32 8-64 0z" fill="'+shade(c,.12)+'"/><path d="M37 125h46l5 11q-28 6-56 0z" fill="'+l+'"/><path d="M41 116h38l4 11q-23 5-46 0z" fill="'+c+'"/><path d="M36 143q6 2 12 0t12 0t12 0t12 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>';
  s='<path d="M39 116h42l10 30q-31 7-62 0z" fill="'+c+'"/>';
  if(sh==='pleat')s+='<path d="M47 118l-6 28M54 118l-3 29M60 118v30M66 118l3 29M73 118l6 28" stroke="'+d+'" stroke-width="1.3" opacity=".7"/><path d="M33 141q27 6 54 0" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".6"/>';
  else if(sh==='plaid')s+='<g stroke="'+shade(c,-.35)+'" stroke-width="1.5" opacity=".75"><path d="M46 118v26M53 118v28M60 118v29M67 118v28M74 118v26M41 126h38M38 134h44M35 142h50"/></g><g stroke="#FFFFFF" stroke-width=".9" opacity=".65"><path d="M49.5 118v27M63.5 118v28M70.5 118v27M39.5 130h41M36.5 138h47"/></g><path d="M33 141q27 6 54 0" fill="none" stroke="#fff" stroke-width="1.3" opacity=".6"/>';
  else s+='<path d="M33 141q27 6 54 0" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".6"/><circle cx="48" cy="130" r="1.3" fill="#fff" opacity=".7"/><circle cx="60" cy="134" r="1.3" fill="#fff" opacity=".7"/><circle cx="72" cy="130" r="1.3" fill="#fff" opacity=".7"/>';
  return s;
 }
 s='<path d="M37 118h46l2 14H35z" fill="'+c+'"/>';
 if(bt.type==='shorts'){
  s+='<rect x="43" y="124" width="16" height="20" rx="6" fill="'+c+'"/><rect x="61" y="124" width="16" height="20" rx="6" fill="'+c+'"/><path d="M43.5 141.4h15M61.5 141.4h15" stroke="'+d+'" stroke-width="1.6" stroke-linecap="round"/>';
  if(sh==='cargo')s+='<rect x="44" y="130" width="6.2" height="7.4" rx="1.4" fill="'+d+'"/><rect x="69.8" y="130" width="6.2" height="7.4" rx="1.4" fill="'+d+'"/>';
  return s;
 }
 /* long pants: left leg, mirrored for the right */
 if(sh==='wide')leg='<path d="M38 123H59.5V167H31z" fill="'+c+'"/><path d="M48 128v36" stroke="'+d+'" stroke-width="1.2" opacity=".5"/>';
 else if(sh==='flare')leg='<path d="M43.5 123H59V168H32.5q7-22 11-45z" fill="'+c+'"/><path d="M45 128q1 14-4 34" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="2 2"/>';
 else if(sh==='legging')leg='<rect x="46" y="123" width="12" height="44" rx="5.6" fill="'+c+'"/><path d="M49 128v34" stroke="#fff" stroke-opacity=".3" stroke-width="1.4" stroke-linecap="round"/>';
 else if(sh==='jogger')leg='<rect x="43.5" y="123" width="15.5" height="40" rx="6" fill="'+c+'"/><rect x="42.6" y="156" width="17.4" height="9" rx="4.4" fill="'+d+'"/><path d="M46 126v28" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>';
 else if(sh==='cargo')leg='<rect x="43.5" y="123" width="15.5" height="43" rx="6" fill="'+c+'"/><rect x="43.6" y="136" width="7" height="10" rx="1.6" fill="'+d+'"/><path d="M44.6 139h5" stroke="'+l+'" stroke-width="1.1"/><circle cx="47.1" cy="143" r=".9" fill="'+l+'"/><path d="M43.6 158h15.4" stroke="'+d+'" stroke-width="1.6"/>';
 else if(sh==='cord')leg='<rect x="43.5" y="123" width="15.5" height="43" rx="6" fill="'+c+'"/><path d="M47 126v38M51 126v38M55 126v38" stroke="'+d+'" stroke-width="1.1" opacity=".7"/>';
 else if(sh==='jean')leg='<rect x="43.5" y="123" width="15.5" height="43" rx="6" fill="'+c+'"/><path d="M45.4 128v34" stroke="#fff" stroke-opacity=".4" stroke-width="1.1" stroke-dasharray="2 2"/><path d="M43.6 160h15.4" stroke="'+l+'" stroke-width="1.6"/>';
 else leg='<rect x="43.5" y="123" width="15.5" height="43" rx="6" fill="'+c+'"/>';
 s+=leg+mir(leg);
 s+='<path d="M37.5 121.4h45" stroke="'+d+'" stroke-width="1.6"/>';
 if(sh==='jean'||sh==='flare')s+='<path d="M40 124q4 5 9 3M80 124q-4 5-9 3" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.1"/>';
 return s;
}
/* ----- shoes: left shoe drawn, right one mirrored ----- */
function shoeSvg(sh){
 var c=sh.color,ty=sh.type,sole=c==='#FFFFFF'?'#CBBFB3':'rgba(58,38,32,.28)',L;
 if(ty==='boots')L='<rect x="43.5" y="150" width="15" height="22" rx="5" fill="'+c+'"/><path d="M41 168h20v6a2 2 0 0 1-2 2H43a2 2 0 0 1-2-2z" fill="'+c+'"/><path d="M41 173.5h20" stroke="'+sole+'" stroke-width="2.6" stroke-linecap="round"/>';
 else if(ty==='ugg'){var cf=sh.cuff||shade(c,.55);L='<path d="M43.5 151h15.5v14q6 1.6 6 8.6q0 2.4-2.4 2.4H41.6q-2.4 0-2.4-2.4q0-6 4.3-8.2z" fill="'+c+'"/><rect x="38.4" y="172" width="27.2" height="4.4" rx="2.2" fill="#F3E3C6"/><path d="M45 160q2 6 8 7.4" stroke="'+shade(c,-.22)+'" stroke-width="1" fill="none" stroke-linecap="round" stroke-dasharray="1.6 1.6"/><g fill="'+cf+'"><circle cx="44.6" cy="151" r="2.8"/><circle cx="48.4" cy="150" r="2.9"/><circle cx="52.4" cy="150" r="2.9"/><circle cx="56.2" cy="151" r="2.8"/></g>';}
 else if(ty==='snow')L='<rect x="43" y="146" width="16" height="26" rx="5" fill="'+c+'"/><path d="M40.4 167h21v7a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2z" fill="'+c+'"/><rect x="40.4" y="173" width="21" height="3.6" rx="1.8" fill="#2E3A52"/><rect x="42" y="143.6" width="18" height="6.4" rx="3.2" fill="#FFFFFF"/><path d="M47 154h8M47 158.4h8M47 162.8h8" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round"/>';
 else if(ty==='hitop')L='<path d="M41 175q-1-10 5-12.6v-8q3-1.6 9.4 0v8q6 2.6 6.6 12.6z" fill="'+c+'"/><path d="M40.4 175q0-4.6 5-5.6h3.6q6.8 1 8.6 5.6z" fill="#FFFFFF"/><circle cx="50.8" cy="158" r="2.2" fill="#FFFFFF"/><path d="M40.5 175.4h21" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/><path d="M47.4 154.6h6.6" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/>';
 else if(ty==='mary')L='<rect x="45" y="157" width="11" height="10" rx="3" fill="#FFFFFF"/><path d="M45.4 158q5.1 2.4 10.2 0" fill="none" stroke="#EBDDE0" stroke-width="1"/><path d="M40.5 175q0-9 8.5-9.4h5.4q7.6.6 7.6 9.4z" fill="'+c+'"/><path d="M44.4 169.6h12.6" stroke="'+shade(c,-.25)+'" stroke-width="2.2" stroke-linecap="round"/><circle cx="50.6" cy="169.6" r="1.2" fill="#F8C548"/><path d="M40.8 175.4h21" stroke="rgba(58,38,32,.28)" stroke-width="2.4" stroke-linecap="round"/>';
 else if(ty==='ballet')L='<path d="M40.4 175q0-6.4 8.4-7.6h6q7.2.6 7.2 7.6z" fill="'+c+'"/><path d="M45 168q5.6 2.8 11 0" fill="none" stroke="'+shade(c,.4)+'" stroke-width="1.2"/><path d="M50.4 169l-3.8-2v4zM50.4 169l3.8-2v4z" fill="#E8628F"/><circle cx="50.4" cy="169" r="1.1" fill="#C2456F"/>';
 else L='<path d="M40 175q0-10 9.5-10h3q8.5 0 9.5 10z" fill="'+c+'" stroke="'+(c==='#FFFFFF'?'#E4DDD3':'none')+'" stroke-width=".8"/><path d="M40.5 175h21" stroke="'+sole+'" stroke-width="3" stroke-linecap="round"/><path d="M48 168.5h5" stroke="'+(c==='#FFFFFF'?'#9CCBE8':'#FFFFFF')+'" stroke-width="1.4" stroke-linecap="round"/>';
 return L+mir(L);
}
/* ----- poncho (outer layer over shirt and arms) ----- */
var PONCHO_PATH='M46 77Q60 87 74 77L99 112Q60 138 21 112Z';
function ponchoSvg(p){
 var c=p.color,d=shade(c,-.14),tr=p.trim,pt='',s='';
 if(p.pat==='plaid')pt='<g stroke="'+tr+'" stroke-width="2.4" opacity=".55"><path d="M36 80v56M48 80v56M60 80v56M72 80v56M84 80v56M20 96h82M20 108h82M20 120h82"/></g><g stroke="#FFFFFF" stroke-width=".9" opacity=".6"><path d="M42 80v56M66 80v56M78 80v56M20 102h82M20 114h82"/></g>';
 else if(p.pat==='snow')pt='<g stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" opacity=".9"><path d="M60 94v14M53.9 97.5l12.2 7M53.9 104.5l12.2-7"/><path d="M40 104v8M36.5 106l7 4M36.5 110l7-4M80 104v8M76.5 106l7 4M76.5 110l7-4"/></g>';
 else if(p.pat==='bear')pt='<circle cx="60" cy="102" r="8.4" fill="#8A5A3A"/><circle cx="53.6" cy="95.4" r="3.2" fill="#8A5A3A"/><circle cx="66.4" cy="95.4" r="3.2" fill="#8A5A3A"/><circle cx="60" cy="105" r="3.4" fill="#F1D6B8"/><circle cx="56.6" cy="100.6" r="1.1" fill="#3A2620"/><circle cx="63.4" cy="100.6" r="1.1" fill="#3A2620"/><circle cx="60" cy="103.6" r="1.1" fill="#3A2620"/>';
 else if(p.pat==='dots')pt='<g fill="#FFFFFF" opacity=".85"><circle cx="40" cy="104" r="2.4"/><circle cx="52" cy="112" r="2.4"/><circle cx="64" cy="104" r="2.4"/><circle cx="76" cy="112" r="2.4"/><circle cx="82" cy="102" r="2.4"/><circle cx="58" cy="120" r="2.4"/><circle cx="46" cy="94" r="2.4"/><circle cx="72" cy="94" r="2.4"/></g>';
 else if(p.pat==='hearts')pt='<g fill="#FFFFFF" opacity=".9"><path d="M60 112s-5-3-5-6.2a2.6 2.6 0 0 1 5-1.3 2.6 2.6 0 0 1 5 1.3c0 3.2-5 6.2-5 6.2z"/><path d="M42 106s-3.4-2-3.4-4.2a1.8 1.8 0 0 1 3.4-.9 1.8 1.8 0 0 1 3.4.9c0 2.2-3.4 4.2-3.4 4.2z"/><path d="M78 106s-3.4-2-3.4-4.2a1.8 1.8 0 0 1 3.4-.9 1.8 1.8 0 0 1 3.4.9c0 2.2-3.4 4.2-3.4 4.2z"/></g>';
 s='<defs><clipPath id="pcc"><path d="'+PONCHO_PATH+'"/></clipPath></defs><path d="'+PONCHO_PATH+'" fill="'+c+'"/><g clip-path="url(#pcc)">'+pt+'<path d="M21 112Q60 138 99 112" fill="none" stroke="'+tr+'" stroke-width="6.4" stroke-linecap="round"/><path d="M26 114.6Q60 138 94 114.6" fill="none" stroke="'+d+'" stroke-width="1.2" stroke-dasharray="2.4 3" opacity=".7"/></g>';
 s+='<path d="M47.6 78Q60 88 72.4 78" fill="none" stroke="'+tr+'" stroke-width="4.6" stroke-linecap="round"/>';
 s+='<path d="M57 86.6q-2 5-.4 8M63 86.6q2 5 .4 8" fill="none" stroke="'+tr+'" stroke-width="1.2" stroke-linecap="round"/><circle cx="56.6" cy="96" r="2.8" fill="#FFFFFF" stroke="#E4DDD3" stroke-width=".6"/><circle cx="63.4" cy="96" r="2.8" fill="#FFFFFF" stroke="#E4DDD3" stroke-width=".6"/>';
 return s;
}
/* ----- gloves ----- */
function gloveSvg(gl,x,left){
 var c=gl.color,cf=gl.cuff||'#FFFFFF',sg=left?1:-1,y=118.4,s='';
 s='<rect x="'+(x-5.9)+'" y="110.6" width="11.8" height="6" rx="2.6" fill="'+cf+'"/><circle cx="'+x+'" cy="'+y+'" r="6.9" fill="'+c+'"/><circle cx="'+(x+sg*6)+'" cy="'+(y-1.6)+'" r="2.8" fill="'+c+'"/>';
 if(gl.type==='paw')s+='<circle cx="'+x+'" cy="'+(y+1.4)+'" r="2.6" fill="'+cf+'"/><g fill="'+cf+'"><circle cx="'+(x-2.8)+'" cy="'+(y-2.2)+'" r="1.1"/><circle cx="'+x+'" cy="'+(y-3.2)+'" r="1.1"/><circle cx="'+(x+2.8)+'" cy="'+(y-2.2)+'" r="1.1"/></g>';
 else if(gl.type==='snow')s+='<g stroke="#FFFFFF" stroke-width="1" stroke-linecap="round"><path d="M'+x+' '+(y-3)+'v6M'+(x-2.6)+' '+(y-1.5)+'l5.2 3M'+(x-2.6)+' '+(y+1.5)+'l5.2-3"/></g>';
 else if(gl.type==='stripe')s+='<g stroke="'+cf+'" stroke-width="1.3"><path d="M'+(x-5.4)+' '+(y-1)+'h10.8M'+(x-5.8)+' '+(y+3)+'h11.6"/></g>';
 else if(gl.type==='heart')s+='<path d="M'+x+' '+(y+3.4)+'s-3.6-2.2-3.6-4.5a1.8 1.8 0 0 1 3.6-.7 1.8 1.8 0 0 1 3.6.7c0 2.3-3.6 4.5-3.6 4.5z" fill="'+cf+'"/>';
 else s+='<g fill="#fff" opacity=".55"><circle cx="'+(x-2)+'" cy="'+(y+1)+'" r=".9"/><circle cx="'+(x+2)+'" cy="'+(y+2.6)+'" r=".9"/><circle cx="'+(x+.4)+'" cy="'+(y-2)+'" r=".9"/></g>';
 return s;
}
/* ----- props standing beside the character (outside the scaled body) ----- */
function propSvg(pr){
 var t=pr.type;
 if(t==='tree')return '<rect x="124" y="164" width="8" height="12" rx="1.5" fill="#8A5A3A"/><path d="M128 122l24 44H104z" fill="#3F9158"/><path d="M128 106l19 36H109z" fill="#4FA464"/><path d="M128 92l14 26h-28z" fill="#5DB074"/><path d="M128 84l1.9 4.2 4.5.5-3.3 3 1 4.4-4.1-2.3-4.1 2.3 1-4.4-3.3-3 4.5-.5z" fill="#F8C548"/><circle cx="123" cy="112" r="2.4" fill="#E0523A"/><circle cx="133" cy="126" r="2.6" fill="#F8C548"/><circle cx="121" cy="140" r="2.7" fill="#E8628F"/><circle cx="137" cy="150" r="2.8" fill="#E0523A"/><circle cx="118" cy="158" r="2.6" fill="#F8C548"/><circle cx="128" cy="154" r="2.4" fill="#9B8AE3"/><path d="M118 134q10 5 20-1M112 150q16 7 32-1" fill="none" stroke="#FFF1C9" stroke-width="1.4" stroke-dasharray="1.6 2.6" stroke-linecap="round"/>';
 if(t==='sled')return '<path d="M-32 168q-1-7 6-7h46q7 0 6 7" fill="none" stroke="#8A8F9C" stroke-width="3" stroke-linecap="round"/><path d="M-32 172q0 3 4 3h44q4 0 4-3" fill="none" stroke="#8A8F9C" stroke-width="3" stroke-linecap="round"/><rect x="-26" y="158" width="44" height="8" rx="3" fill="#C45A4A"/><path d="M-18 158v8M-7 158v8M4 158v8M13 158v8" stroke="#A8443A" stroke-width="1.2"/><rect x="-22" y="165" width="3" height="7" fill="#8A5A3A"/><rect x="12" y="165" width="3" height="7" fill="#8A5A3A"/><rect x="-14" y="146" width="13" height="12" rx="2" fill="#4FA464"/><path d="M-7.5 146v12M-14 151h13" stroke="#F8C548" stroke-width="2"/><circle cx="-7.5" cy="145" r="2.6" fill="#F8C548"/>';
 if(t==='teddy')return '<ellipse cx="116" cy="173" rx="6.6" ry="4.4" fill="#A8764E"/><ellipse cx="136" cy="173" rx="6.6" ry="4.4" fill="#A8764E"/><ellipse cx="126" cy="162" rx="13.5" ry="13" fill="#A8764E"/><ellipse cx="126" cy="164" rx="7.6" ry="8.4" fill="#F1D6B8"/><ellipse cx="112.4" cy="160" rx="4.4" ry="6.4" fill="#A8764E" transform="rotate(14 112.4 160)"/><ellipse cx="139.6" cy="160" rx="4.4" ry="6.4" fill="#A8764E" transform="rotate(-14 139.6 160)"/><circle cx="117" cy="134.6" r="4.6" fill="#A8764E"/><circle cx="135" cy="134.6" r="4.6" fill="#A8764E"/><circle cx="126" cy="143" r="12" fill="#A8764E"/><circle cx="117" cy="134.8" r="2.3" fill="#F1D6B8"/><circle cx="135" cy="134.8" r="2.3" fill="#F1D6B8"/><ellipse cx="126" cy="148" rx="5" ry="3.8" fill="#F1D6B8"/><ellipse cx="126" cy="146.4" rx="1.9" ry="1.3" fill="#3A2620"/><circle cx="121.6" cy="142" r="1.4" fill="#3A2620"/><circle cx="130.4" cy="142" r="1.4" fill="#3A2620"/><path d="M123.6 149.4q2.4 1.8 4.8 0" fill="none" stroke="#3A2620" stroke-width="1" stroke-linecap="round"/><path d="M114 153q12 6 24 0v4.6q-12 6-24 0z" fill="#E0523A"/><path d="M114.6 153.2l4 1.6M120 156.6l4 1.2M126 157.4l4-.4M131.6 156.8l4-1.4" stroke="#fff" stroke-width="1.2"/><path d="M114 134.6Q126 122 140 128Q134 128.6 136 134.6Z" fill="#D9423A"/><rect x="113" y="132.6" width="26" height="4.2" rx="2.1" fill="#FFFFFF"/><circle cx="141" cy="128" r="2.8" fill="#FFFFFF"/>';
 if(t==='snowman')return '<path d="M-18 150l-15-12M-18 154l-15 4" stroke="#8A5A3A" stroke-width="2.2" stroke-linecap="round"/><circle cx="-8" cy="160" r="16.5" fill="#FFFFFF" stroke="#D6E4F0" stroke-width="1"/><circle cx="-8" cy="134" r="12.5" fill="#FFFFFF" stroke="#D6E4F0" stroke-width="1"/><circle cx="-12.6" cy="132" r="1.5" fill="#3A2620"/><circle cx="-3.4" cy="132" r="1.5" fill="#3A2620"/><path d="M-8 134.6l10 2.2-10 2.2z" fill="#F29A4A"/><path d="M-12 140q4 3 8 0" fill="none" stroke="#3A2620" stroke-width="1.1" stroke-linecap="round"/><circle cx="-16.4" cy="136.6" r="2.3" fill="#F7A39A" opacity=".7"/><circle cx="0.4" cy="136.6" r="2.3" fill="#F7A39A" opacity=".7"/><path d="M-19 144q11 6 22 0v5q-11 6-22 0z" fill="#E0523A"/><path d="M-3 148l3 12 5-1-3-11z" fill="#E0523A"/><circle cx="-8" cy="156" r="1.7" fill="#3A2620"/><circle cx="-8" cy="164" r="1.7" fill="#3A2620"/><rect x="-17" y="115" width="18" height="12" rx="2" fill="#3A2E36"/><rect x="-21" y="125" width="26" height="4.4" rx="2.2" fill="#3A2E36"/><rect x="-17" y="122.4" width="18" height="3" fill="#E0523A"/><path d="M2 152l15-12M2 156l15 3" stroke="#8A5A3A" stroke-width="2.2" stroke-linecap="round" transform="translate(-12 0)"/>';
 if(t==='gift')return '<rect x="106" y="150" width="28" height="26" rx="3" fill="#E0523A"/><rect x="117" y="150" width="6" height="26" fill="#F8C548"/><rect x="106" y="160" width="28" height="5.6" fill="#F8C548"/><path d="M120 150q-9-9-13-2q2 5 13 2zM120 150q9-9 13-2q-2 5-13 2z" fill="#F8C548"/><circle cx="120" cy="150" r="2.6" fill="#E8A72E"/><rect x="132" y="162" width="19" height="14" rx="2.6" fill="#4FA464"/><path d="M141.5 162v14M132 169h19" stroke="#FFFFFF" stroke-width="2.2"/><rect x="104" y="120" width="0" height="0"/><rect x="112" y="134" width="16" height="16" rx="2.6" fill="#9B8AE3"/><path d="M120 134v16M112 142h16" stroke="#FFFFFF" stroke-width="2"/><circle cx="120" cy="133.4" r="2" fill="#FFFFFF"/>';
 if(t==='board')return '<g transform="rotate(7 128 176)"><rect x="117" y="86" width="22" height="90" rx="11" fill="#4F86D6"/><rect x="117" y="86" width="22" height="90" rx="11" fill="none" stroke="#FFFFFF" stroke-width="1.6"/><path d="M128 100v62" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="2.4"/><path d="M128 116l1.6 3.4 3.6.4-2.7 2.5.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.5 3.6-.4z" fill="#F8C548"/><rect x="121" y="134" width="14" height="6" rx="2.4" fill="#3A3E4A"/><rect x="121" y="152" width="14" height="6" rx="2.4" fill="#3A3E4A"/></g>';
 if(t==='tube')return '<path fill-rule="evenodd" d="M-34 166a26 13 0 1 0 52 0a26 13 0 1 0-52 0zM-22 166a14 6.4 0 1 1 28 0a14 6.4 0 1 1-28 0z" fill="#4FB8E0"/><path d="M-30 160q22-10 44 0" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/><rect x="-37" y="162" width="6" height="7" rx="3" fill="#F8C548"/><rect x="11" y="162" width="6" height="7" rx="3" fill="#F8C548"/>';
 return '';
}
/* skis: planks under the shoes + poles in the hands */
function skiPlanks(){var p='<rect x="43.4" y="173" width="13.2" height="17" rx="6" fill="#E0523A"/><rect x="43.4" y="173" width="13.2" height="17" rx="6" fill="none" stroke="#FFFFFF" stroke-width="1"/><path d="M50 177v10" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>';return p+mir(p);}
function skiPoles(){var p='<path d="M28.4 118L12 176" stroke="#7A5C4E" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="13.2" cy="171.5" rx="4.4" ry="1.7" fill="none" stroke="#7A5C4E" stroke-width="1.4"/>';return p+mir(p);}

var TORSO_PATH='M40 86q2-10 14-10h12q12 0 14 10l4 36q-24 6-48 0z';
/* full-body character, viewBox 0 0 120 200 (head drawn from the same portrait parts, scaled); props beside it widen the view */
function avatarBody(w,o,vb){
 o=o||outfit();
 var av=curAv(),hp=headParts(av,o,S.gender,S.avatar||1),sk=av.skin,girl=S.gender==='girl';
 var it=itemOf('shirt',o.shirt),top=shirtColor(it),pat=PAT_TEE[it.pattern]||'',lng=!!it.long,dk=shade(top,-.14);
 var bt=itemOf('bottom',o.bottom),sh=itemOf('shoes',o.shoes),ac=itemOf('acc',o.acc).id,ou=itemOf('outer',o.outer),gl=itemOf('glove',o.glove),pr=itemOf('prop',o.prop);
 var s=2.9,HT='translate('+(60-24*s).toFixed(2)+' '+(60-26*s).toFixed(2)+') scale('+s+')',BT='translate(60 175) scale(.82) translate(-60 -175)';
 var wide=!!pr.side,cv=!!vb;if(!vb)vb=wide?'-40 -14 200 214':'0 -14 120 214';
 var g='<ellipse cx="60" cy="174.5" rx="36" ry="5" fill="#8A6A58" opacity=".14"/>';
 if(wide)g+=propSvg(pr);
 g+='<g transform="'+BT+'">';
 if(ac==='a_backpack')g+='<rect x="31" y="80" width="58" height="40" rx="12" fill="#E0743A"/><rect x="31" y="98" width="58" height="6" fill="#C7612C"/>';
 g+='</g><g transform="'+HT+'">'+hp.back+'</g><g transform="'+BT+'">';
 if(pr.type==='skis')g+=skiPlanks();
 // legs
 var legEnd=bt.type==='pants'?150:170;
 g+='<rect x="46" y="124" width="11" height="'+(legEnd-120)+'" rx="5" fill="'+sk+'"/><rect x="63" y="124" width="11" height="'+(legEnd-120)+'" rx="5" fill="'+sk+'"/>';
 g+=shoeSvg(sh);
 g+=bottomSvg(bt);
 // hood (hoodie) sits behind the neck
 if(it.neck==='hood')g+='<path d="M43 82q17-16 34 0l2 11q-19 9-38 0z" fill="'+dk+'"/>';
 // sleeves
 if(lng)g+='<path d="M42 84q-12 6-12.4 29" stroke="'+top+'" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M78 84q12 6 12.4 29" stroke="'+top+'" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M24.4 111.6h10.4M85.2 111.6h10.4" stroke="'+dk+'" stroke-width="4" stroke-linecap="round"/>';
 else g+='<path d="M42 84q-12 6-12 22" stroke="'+top+'" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M78 84q12 6 12 22" stroke="'+top+'" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M30.5 106l-.8 9M89.5 106l.8 9" stroke="'+sk+'" stroke-width="8" stroke-linecap="round"/>';
 if(girl&&!lng&&ou.id==='o_none')g+='<circle cx="39.6" cy="86.4" r="8" fill="'+top+'"/><circle cx="80.4" cy="86.4" r="8" fill="'+top+'"/>';
 g+='<rect x="54" y="70" width="12" height="12" rx="4" fill="'+sk+'"/>';
 g+='<path d="'+TORSO_PATH+'" fill="'+top+'"/>';
 if(pat)g+='<defs><clipPath id="tsc"><path d="'+TORSO_PATH+'"/></clipPath></defs><g clip-path="url(#tsc)"><g transform="translate(30 64) scale(1.25)">'+pat+'</g></g>';
 // neckline / collar
 if(it.neck==='turtle')g+='<rect x="48.6" y="69" width="22.8" height="13" rx="6" fill="'+top+'"/><path d="M49.6 74.6h20.8M50 78.4h20" stroke="'+dk+'" stroke-width="1.3" opacity=".7"/>';
 else if(it.neck==='hood')g+='<path d="M45 79q15 13 30 0" fill="none" stroke="'+dk+'" stroke-width="5.4" stroke-linecap="round"/>';
 else if(it.neck==='cardi')g+='<path d="M50 77l10 15 10-15z" fill="#FFFFFF"/><path d="M48.6 77.6L60 94l11.4-16.4" fill="none" stroke="'+dk+'" stroke-width="2.2" stroke-linejoin="round"/>';
 else if(lng)g+='<path d="M48.6 77.4q11.4 8.6 22.8 0" fill="none" stroke="'+dk+'" stroke-width="3.4" stroke-linecap="round"/>';
 else if(girl)g+='<path d="M47 77.6q13 10.4 26 0q-1.4 7-13 8q-11.6-1-13-8z" fill="#FFFFFF" stroke="#E9DED6" stroke-width=".7"/><path d="M60 85.4l-4.6-2.6v5.4zM60 85.4l4.6-2.6v5.4z" fill="#F2A79E"/><circle cx="60" cy="85.4" r="1.4" fill="#E8628F"/>';
 else g+='<path d="M49.6 77.6q10.4 7.6 20.8 0" fill="none" stroke="'+dk+'" stroke-width="2.4" stroke-linecap="round"/>';
 if(it.neck==='hood'||lng)g+='<path d="M44 120.4q16 4.4 32 0" fill="none" stroke="'+dk+'" stroke-width="3.2" stroke-linecap="round" opacity=".8"/>';
 if(ou.id!=='o_none')g+=ponchoSvg(ou);
 if(ac==='a_scarf')g+='<path d="M47 76q13 8 26 0v6q-13 8-26 0z" fill="#E0743A"/><rect x="62" y="80" width="7" height="18" rx="3" fill="#E0743A"/><path d="M63 94h5M63 90h5" stroke="#F8C548" stroke-width="1.4"/>';
 if(ac==='a_bag')g+='<path d="M45 78 82 112" stroke="#7A5C4E" stroke-width="2.6" stroke-linecap="round"/><rect x="73" y="106" width="17" height="14" rx="4" fill="#F8C548"/><path d="M73 110h17" stroke="#E0A82E" stroke-width="1.6"/><circle cx="81.5" cy="113.5" r="1.4" fill="#E0743A"/>';
 if(ac==='a_backpack')g+='<path d="M47 78v26M73 78v26" stroke="#C7612C" stroke-width="3.4" stroke-linecap="round"/>';
 if(pr.type==='skis')g+=skiPoles();
 // hands (bare or gloved)
 if(gl.id!=='gl_none')g+=gloveSvg(gl,29.6,true)+gloveSvg(gl,90.4,false);
 else g+='<circle cx="29.6" cy="118" r="5.4" fill="'+sk+'"/><circle cx="90.4" cy="118" r="5.4" fill="'+sk+'"/>';
 g+='</g><g transform="'+HT+'">'+hp.head+'</g>';
 var v=vb.split(' ');
 return '<svg width="'+(cv?w:Math.round(w*(+v[2])/120))+'" height="'+(cv?Math.round(w*(+v[3])/(+v[2])):Math.round(w*(+v[3])/120))+'" viewBox="'+vb+'" aria-hidden="true">'+g+'</svg>';
}
var THUMB_VB=(function(){var k=.82;function b(x,y,w,h){return [60+(x-60)*k,175+(y-175)*k,w*k,h*k].map(function(n){return n.toFixed(1);}).join(' ');}
 return {shirt:b(24,68,72,62),outer:b(16,70,88,70),bottom:b(26,112,68,64),hair:'16 12 88 88',shoes:b(34,140,52,40),head:'14 -8 92 94',fa:'14 -8 92 94',glove:b(12,100,96,32),face:'28 42 64 46',acc:'8 18 104 150',prop:'-40 0 200 190'};})();
/* thumbnails show the item on a plain outfit so other worn items don't hide it */
function itemThumb(slot,id,w){var cur=outfit(),o=Object.assign(defOutfit(),{shirt:cur.shirt});if(slot==='face'||slot==='head'||slot==='acc'||slot==='fa'||slot==='prop')o.hair=cur.hair;o[slot]=id;var it=itemOf(slot,id),vb=THUMB_VB[slot];if(slot==='prop'&&it.type==='helmet'||slot==='prop'&&it.type==='santa'||slot==='prop'&&it.type==='antler')vb=THUMB_VB.head;else if(slot==='prop'&&!it.side&&it.type==='skis')vb='0 60 120 130';return avatarBody(w,o,vb);}
/* read-only helpers for the browser tests */
window.__wd={reward:reward,slotItems:slotItems,SLOTS:SLOTS,setGender:function(g){S.gender=g;S.avatar=1;save();render();},doneWeek:function(){week().days.slice(0,5).forEach(function(d){S.days[d.key]=true;});save();render();}};
Object.assign(EN,{'티셔츠 · 스웨터':'Tees and Sweaters','판초':'Ponchos','바지':'Pants','바지 · 치마':'Pants and Skirts','신발':'Shoes','장갑':'Gloves','모자 · 리본':'Hats and Ribbons','안경 · 머리띠':'Glasses and Headbands','표정':'Faces','머리':'Hair','가방 · 목도리':'Bags and Scarves','소품':'Props',
 '선물을 하나씩 골라요!':'Pick one gift from each!','{c}에서 하나씩 골라요. 고르면 바꿀 수 없어요':'Pick one from each in {c}. You cannot change it after picking','먼저 하나씩 골라요':'Pick one from each first'});

/* ===================== Sticker collection =====================
   One sticker per day's thank-you note (typed or handwritten), stored once per note key in S.stickers. */
var STK={mon:['#F2A79E','#E8828A','heart'],tue:['#B7A8EE','#9B8AE3','star'],wed:['#A9C66F','#7FA44E','leaf'],thu:['#F6B19A','#E0743A','flower'],fri:['#F8C548','#E9A72E','star']};
var STK_NAME={mon:'하트 스티커',tue:'보라 별 스티커',wed:'새싹 스티커',thu:'꽃 스티커',fri:'금빛 별 스티커'};
var STK_EN={mon:'Heart Sticker',tue:'Purple Star Sticker',wed:'Sprout Sticker',thu:'Flower Sticker',fri:'Golden Star Sticker'};
/* one sticker for every thank-you note: the original gold star */
/* Memory-verse sticker: a round, scalloped lavender badge with a little Bible, so it is easy to tell apart from the
   gold thank-you star but clearly part of the same sticker family. Stored in S.stickers under 'mem-<week>-<day>'. */
function memStickerSvg(n,st){
 var sc='';for(var i=0;i<12;i++){var a=i*30*Math.PI/180;sc+='<circle cx="'+(24+16.5*Math.cos(a)).toFixed(2)+'" cy="'+(24+16.5*Math.sin(a)).toFixed(2)+'" r="5.6"/>';}
 return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"'+(st?' style="'+st+'"':'')+'><g fill="#B7A8EE">'+sc+'<circle cx="24" cy="24" r="17"/></g><circle cx="24" cy="24" r="14.5" fill="#9B8AE3"/>'+
 '<rect x="16.5" y="14" width="15" height="19.5" rx="3" fill="#FFFFFF"/><rect x="16.5" y="14" width="3.4" height="19.5" rx="1.7" fill="#E1DBF8"/><path d="M25.2 18.2v8M22 21.3h6.4" stroke="#9B8AE3" stroke-width="2.1" stroke-linecap="round"/><path d="M28 33.5v3l1.6-1.2 1.6 1.2v-3" fill="#F2A79E"/></svg>';
}
function stkCat(k){return k.indexOf('mem-')===0?'mem':'thanks';}
/* a cheerful card at the top of the screen: the sticker pops in, then the card fades away */
function stkCelebrate(kind,msg,sub){
 var old=document.getElementById('stkgot');if(old&&old.parentNode)old.parentNode.removeChild(old);
 var el=document.createElement('div');el.id='stkgot';el.className='stkgot';el.setAttribute('role','status');
 el.innerHTML='<span class="stkgot-s">'+stickerSvg(kind,60)+'</span><div style="min-width:0"><div class="disp" style="font-size:17px;line-height:1.35">'+msg+'</div>'+(sub?'<div style="font-size:12px;color:#75685F;margin-top:2px">'+sub+'</div>':'')+'</div>'+
  star4(14,'#F8C548','position:absolute;left:12px;top:6px;animation:twinkle 1.2s ease-in-out 2')+star4(10,'#B7A8EE','position:absolute;left:62px;bottom:8px;animation:twinkle 1.4s ease-in-out .3s 2');
 document.body.appendChild(el);
 setTimeout(function(){el.classList.add('out');},2700);setTimeout(function(){if(el.parentNode)el.parentNode.removeChild(el);},3100);
}
/* award the memory sticker for one day's practice: once per week and day, never twice */
function memAwardSticker(code){
 if(!S.stickers)S.stickers={};var k='mem-'+memKey(code);if(S.stickers[k])return false;
 S.stickers[k]={kind:'mem',at:Date.now()};save();
 stkCelebrate('mem',t('말씀 암송을 완료했어요! 스티커를 받았어요!'),t('암송 별 {n}/5 · 스티커 모음에 쏙 들어갔어요',{n:memStars()}));
 return true;
}
function stickerSvg(kind,n,st){if(kind==='mem')return memStickerSvg(n,st);var c=STK.fri,ic;
 if(c[2]==='heart')ic='<path d="M24 32.5s-7-4.2-7-8.8a3.6 3.6 0 0 1 7-1.4 3.6 3.6 0 0 1 7 1.4c0 4.6-7 8.8-7 8.8z" fill="#FFFFFF"/>';
 else if(c[2]==='leaf')ic='<path d="M24 33V24" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/><path d="M24 25c0-5-4-7-8-7 0 4 3 7 8 7zM24 23c0-4 3.5-6.5 7.5-6.5 0 4-3 6.5-7.5 6.5z" fill="#FFFFFF"/>';
 else if(c[2]==='flower')ic='<g fill="#FFFFFF"><circle cx="24" cy="19.5" r="3.4"/><circle cx="28.8" cy="23" r="3.4"/><circle cx="27" cy="28.6" r="3.4"/><circle cx="21" cy="28.6" r="3.4"/><circle cx="19.2" cy="23" r="3.4"/></g><circle cx="24" cy="24.6" r="2.6" fill="'+c[1]+'"/>';
 else ic='<path d="m24 15 2.6 5.3 5.8.8-4.2 4.1 1 5.8L24 28.3 18.8 31l1-5.8-4.2-4.1 5.8-.8z" fill="#FFFFFF"/>';
 return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 48 48" aria-hidden="true"'+(st?' style="'+st+'"':'')+'><path d="M24 3 42 13.5v21L24 45 6 34.5v-21z" fill="'+c[0]+'"/><path d="M24 9 37 16.5v15L24 39 11 31.5v-15z" fill="'+c[1]+'"/>'+ic+'</svg>';}
function stkName(kind){return kind==='mem'?t('암송 스티커'):(isEn()?'Thank-You Sticker':'감사 스티커');}
function noteDone(k){return ((S.notes[k]||'').trim().length>=3)||!!(S.ink[k]&&S.ink[k].length);}
function stickerList(){return Object.keys(S.stickers).map(function(k){var r=S.stickers[k];return {key:k,kind:r.kind,at:r.at};}).sort(function(a,b){return a.at-b.at;});}
function keyDate(k){var p=k.replace(/^mem-/,'').split('-'),m=new Date(+p[0],+p[1]-1,+p[2]),i=['mon','tue','wed','thu','fri'].indexOf(p[3]);m.setDate(m.getDate()+(i<0?0:i));return m;}
function weekStickers(W){var n=0;Object.keys(S.stickers).forEach(function(k){if(k.indexOf(W.wk+'-')===0)n++;});return n;}
/* award once per note; returns true only for a newly earned sticker */
function awardSticker(k,quiet){
 if(!k||S.stickers[k]||!noteDone(k))return false;
 var kind=k.split('-').pop();if(!STK[kind])return false;
 S.stickers[k]={kind:kind,at:Date.now()};save();ui.stkNew=k;
 if(!quiet)toast(t('{s}를 받았어요! 스티커 모음에 쏙 들어갔어요',{s:stkName(kind)}));
 if(view==='thanks'){var b=document.getElementById('stkbanner');if(b)b.outerHTML=stkBanner();var bd=document.getElementById('stk-'+k);if(bd)bd.innerHTML=stickerSvg(kind,26,'animation:stkpop .7s cubic-bezier(.3,1.5,.5,1) both');bloomFlower(k);}
 setTimeout(function(){if(ui.stkNew===k)ui.stkNew='';},1600);
 return true;
}
function stkBanner(){
 var W=week(),n=weekStickers(W),pop=ui.stkNew&&ui.stkNew.indexOf(W.wk+'-')===0;
 return '<div id="stkbanner" class="row" style="padding:12px 14px;border-radius:22px;background:#7A5C4E;color:#FFFFFF"><span style="flex-shrink:0;display:flex'+(pop?';animation:stkpop .7s cubic-bezier(.3,1.5,.5,1) both':'')+'">'+stickerSvg(pop?ui.stkNew.split('-').pop():'fri',46)+'</span><div style="flex:1"><div style="font-size:14px;font-weight:700">'+t('이번 주 스티커 {n}개',{n:n})+'</div><div style="font-size:12px;color:#F1E4DC">'+(n>=5?t('한 주를 모두 마쳤어요!'):t('감사 노트를 쓰면 그날의 스티커를 받아요 · {n}개 남았어요',{n:5-n}))+'</div></div><div style="position:relative;width:46px;height:46px"><svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="19" fill="none" stroke="#9C7E70" stroke-width="5"/><circle cx="23" cy="23" r="19" fill="none" stroke="#F8C548" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(119.4*n/5)+' 119.4" transform="rotate(-90 23 23)"/></svg><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700">'+(n*20)+'%</div></div></div>';
}

V.profile=function(){
 var W=week(),r=reward(),gs=giftState(W.days[0].date),n=weekDone();
 var o=outfit(),cat=ui.cat||'shirt',pv=ui.preview&&slotOfItem(ui.preview)===cat?ui.preview:null;
 var show=Object.assign({},o);if(pv)show[cat]=pv;
 var same=!pv||pv===o[cat];
 var picking=gs==='ready'&&ui.giftPick===W.wk,pk='';
 if(picking){var gp=ui.gsel||{};Object.keys(gp).forEach(function(k){if(!pv||k!==cat)show[k]=gp[k];});}
 if(picking){var gsel=ui.gsel||{},gt='',allp=r.cats.every(function(c){return gsel[c.slot];}),multi=r.cats.length>1;
  r.cats.forEach(function(c){if(multi)gt+='<div class="disp" style="grid-column:1/-1;font-size:16px;margin-top:2px">'+t(slotLabel(c.slot))+'</div>';c.items.forEach(function(id){var on=gsel[c.slot]===id;gt+='<button type="button" class="tile'+(on?' sel':'')+'" data-a="giftSel" data-v="'+id+'" aria-pressed="'+on+'">'+itemThumb(c.slot,id,62)+'<span style="text-align:center;line-height:1.3">'+itemName(c.slot,id)+'</span></button>';});});
  pk='<div class="stack" id="giftpick" style="gap:12px;padding:16px;border-radius:24px;background:#FFF6D9;border:3px solid #F8C548"><div class="row">'+giftSvg(44,'animation:wiggle 1.4s ease-in-out infinite')+'<div style="flex:1"><div class="disp" style="font-size:19px">'+(multi?t('선물을 하나씩 골라요!'):t('선물을 하나만 골라요!'))+'</div><div style="font-size:13px;color:#5C4508">'+(multi?t('{c}에서 하나씩 골라요. 고르면 바꿀 수 없어요',{c:rTitle(r)}):t('{c} 중에서 마음에 드는 하나를 골라요. 고르면 바꿀 수 없어요',{c:rTitle(r)}))+'</div></div></div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">'+gt+'</div><button type="button" class="btn '+(allp?'orange':'off')+'" data-a="giftConfirm"'+(allp?'':' aria-disabled="true"')+' style="height:52px;font-size:19px">'+(allp?t('이걸로 받을래요!'):multi?t('먼저 하나씩 골라요'):t('먼저 하나를 골라요'))+'</button></div>';}
 // category chips
 var cats='';SLOTS.forEach(function(sl){var on=sl===cat,isNew=r.cats.some(function(c){return c.slot===sl;})&&gs==='claimed'&&ui.giftOpen;cats+='<button type="button" data-a="setCat" data-v="'+sl+'" aria-pressed="'+on+'" class="wcat'+(on?' on':'')+'">'+t(slotLabel(sl))+(isNew?'<b class="ndot"></b>':'')+'</button>';});
 // items
 var tiles='';slotItems(cat).forEach(function(it){var lk=!owns(cat,it.id),sel=(pv||o[cat])===it.id,wearing=o[cat]===it.id,nm=itemName(cat,it.id);
  tiles+='<button type="button" class="tile'+(lk?' locked':sel?' sel':'')+'" data-a="pickItem" data-v="'+it.id+'" aria-label="'+nm+(lk?t(', 잠겨 있어요'):sel&&!wearing?t(', 미리 보는 중'):'')+'">'+itemThumb(cat,it.id,62)+'<span style="text-align:center;line-height:1.3">'+(lk?t('잠겨 있어요'):nm)+'</span>'+(lk?'<span class="lock" style="right:8px;top:8px;width:24px;height:24px;border-radius:12px">'+lock()+'</span>':'')+(wearing?'<span class="wearing">'+t('입는 중')+'</span>':'')+'</button>';});
 // weekly reward card
 var rt='';r.items.forEach(function(id){var rs=slotOfItem(id),lk=gs!=='claimed'||!owns(rs,id);rt+='<span class="tee" style="overflow:hidden"><span style="opacity:'+(lk?.45:1)+';display:flex">'+itemThumb(rs,id,50)+'</span>'+(lk?'<span class="lock">'+lock()+'</span>':'')+'</span>';});
 // stickers
 var sl=stickerList(),ns=sl.length,prev='';sl.slice(-8).reverse().forEach(function(x){prev+='<span class="stkmini" title="'+stkName(x.kind)+'">'+stickerSvg(x.kind,40)+'</span>';});
 return '<div class="stack">'+
 '<div class="between" style="align-items:center;padding-top:2px"><div><h1 class="disp" style="font-size:26px">'+t('내 프로필')+'</h1><div class="meta">'+t('Little ones QT')+' · '+wkLabel()+'</div></div>'+langToggle()+'</div>'+
 (ui.giftOpen?'<div class="row" style="padding:12px 14px;border-radius:20px;background:#FFF6D9;border:3px solid #F8C548;animation:pop .5s ease-out">'+giftSvg(44,'animation:wiggle 1.4s ease-in-out 2')+'<div style="flex:1"><div class="disp" style="font-size:18px">'+t('이번 주 선물이 열렸어요!')+'</div><div style="font-size:13px;color:#5C4508">'+t('{c} 중에서 하나를 골랐어요. 옷장에서 입어 보세요',{c:rTitle(r)})+'</div></div></div>':'')+
 '<div class="stage"><svg width="100%" height="100%" viewBox="0 0 350 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="position:absolute;inset:0"><rect width="350" height="330" fill="#DCE7C6"/><ellipse cx="62" cy="46" rx="26" ry="8" fill="#F4F8EA"/><ellipse cx="290" cy="64" rx="22" ry="7" fill="#F4F8EA"/><path d="M0 250Q90 222 180 240T350 232V330H0z" fill="#B8D48E"/><path d="M0 276Q110 256 220 272T350 266V330H0z" fill="#9CC069"/><ellipse cx="175" cy="300" rx="70" ry="10" fill="#7FA44E" opacity=".45"/></svg>'+
 star4(16,'#FFFFFF','position:absolute;left:16%;top:22%;animation:twinkle 2.4s ease-in-out infinite')+star4(20,'#F8C548','position:absolute;right:15%;top:16%;animation:twinkle 2s ease-in-out .5s infinite')+
 '<span class="stagefig" role="img" aria-label="'+t('내 캐릭터')+'">'+avatarBody(156,show)+'</span>'+
 '<span class="chip" style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:#FFFFFF;color:#44572A;font-size:13px;white-space:nowrap">'+(pv&&!same?t('미리 보는 중')+' · '+itemName(cat,pv):t('지금 입은 옷')+' · '+itemName('shirt',o.shirt))+'</span></div>'+
 pk+'<div class="card stack" id="wardrobe" style="gap:12px"><div class="between" style="align-items:center"><div class="disp" style="font-size:19px">'+t('내 옷장')+'</div><span class="meta">'+t('옷을 눌러 미리 입어 보세요')+'</span></div>'+
 '<div class="wcats">'+cats+'</div><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">'+tiles+'</div>'+
 '<button type="button" class="btn '+(same?'off':'orange')+'" data-a="wearItem"'+(same?' aria-disabled="true"':'')+' style="height:52px;font-size:19px">'+(same?t('지금 입고 있어요'):t('이걸로 입을래요!'))+'</button></div>'+
 '<div class="stack" style="gap:12px;padding:16px;border-radius:24px;background:#FBEBB8"><div class="row"><span class="icon-btn"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C7792E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg></span><div style="flex:1"><div style="font-size:12px;font-weight:700;color:#6E5410">'+t('이번 주 선물')+'</div><div class="disp" style="font-size:19px">'+rTitle(r)+'</div></div><span class="chip" style="background:'+(gs==='claimed'?'#6F9A47':gs==='ready'?'#F8C548':'#FFFFFF')+';color:'+(gs==='claimed'?'#FFFFFF':gs==='ready'?'#3A2620':'#7A5C4E')+'">'+(gs==='claimed'?t('받았어요!'):gs==='ready'?t('도착했어요!'):t('잠겨 있어요'))+'</span></div><div style="display:flex;flex-wrap:wrap;justify-content:flex-start;gap:6px">'+rt+'</div>'+(gs==='claimed'?'<button class="btn dark" type="button" data-a="setCat" data-v="'+r.category+'" style="height:50px;font-size:18px">'+t('옷장에서 바꿔 입기')+'</button>':gs==='ready'?'<button class="btn dark" type="button" data-a="gift" data-v="'+W.wk+'" style="height:50px;font-size:18px">'+t('선물 고르기')+'</button>':'<div style="font-size:13px;font-weight:500;color:#5C4508">'+t('월~금 큐티를 모두 마치면 금요일에 선물이 열려요 · {n}일 남았어요',{n:5-n})+'</div>')+'</div>'+
 '<div class="card stack" style="gap:12px"><div class="between" style="align-items:center"><div class="disp" style="font-size:19px">'+t('내 스티커 모음')+'</div><button type="button" data-a="go" data-v="stickers" style="height:36px;padding:0 14px;border:0;border-radius:18px;background:#F3F0EA;font-size:13px;font-weight:700">'+t('전체 보기')+'</button></div>'+
 (ns?'<div class="row" style="gap:12px;padding:12px 14px;border-radius:20px;background:#FBEBB8">'+stickerSvg(sl[sl.length-1].kind,44)+'<div class="disp" style="font-size:20px;line-height:1.3">'+t('지금까지 모은 스티커 {n}개!',{n:ns})+'<div style="font-family:var(--body);font-size:12px;font-weight:700;color:#6E5410;margin-top:2px">'+t('감사 {a} · 암송 {b}',{a:sl.filter(function(x){return stkCat(x.key)!=='mem';}).length,b:sl.filter(function(x){return stkCat(x.key)==='mem';}).length})+'</div></div></div><div class="stkrow">'+prev+'</div>':
  '<div class="row" style="gap:12px;padding:14px;border-radius:20px;background:#F3F0EA">'+stickerSvg('fri',44,'opacity:.35')+'<div style="flex:1"><div style="font-size:15px;font-weight:700">'+t('아직 모은 스티커가 없어요')+'</div><div style="font-size:13px;color:#5E514A">'+t('감사 노트를 쓰면 첫 스티커를 받아요!')+'</div></div></div><button type="button" class="btn dark" data-a="go" data-v="thanks" style="height:48px;font-size:17px">'+t('감사 노트 쓰러 가기')+'</button>')+'</div>'+
 accountCard()+
 adminCard()+'<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="ghost" data-a="reprofile">'+t('프로필 그림 바꾸기')+'</button></div></div>';
};
V.stickers=function(){
 var sl=stickerList(),ns=sl.length,tab=ui.stkTab||'all',nt=0,nm=0;sl.forEach(function(x){if(stkCat(x.key)==='mem')nm++;else nt++;});
 var list=sl.filter(function(x){return tab==='all'||stkCat(x.key)===tab;});
 var tabs=[['all',t('전체'),ns],['thanks',t('감사 노트'),nt],['mem',t('말씀 암송'),nm]].map(function(x){var on=tab===x[0];return '<button type="button" class="stktab'+(on?' on':'')+'" data-a="stkTab" data-v="'+x[0]+'" aria-pressed="'+on+'">'+x[1]+'<b>'+x[2]+'</b></button>';}).join('');
 var all='';list.slice().reverse().forEach(function(x){var d=keyDate(x.key),m=stkCat(x.key)==='mem';all+='<div class="stkcell">'+stickerSvg(x.kind,46)+'<span>'+md(d)+'</span><i class="stklab'+(m?' mem':'')+'">'+(m?t('암송'):t('감사'))+'</i></div>';});
 var kinds='<div class="stkkind2">'+stickerSvg('fri',46,nt?'':'opacity:.3')+'<div><div style="font-size:13px;font-weight:700">'+t('감사 스티커')+'</div><div class="meta">'+t('감사 노트를 쓰면')+'</div></div><span class="stkcount">×'+nt+'</span></div>'+
  '<div class="stkkind2">'+stickerSvg('mem',46,nm?'':'opacity:.3')+'<div><div style="font-size:13px;font-weight:700">'+t('암송 스티커')+'</div><div class="meta">'+t('말씀 암송을 하면')+'</div></div><span class="stkcount">×'+nm+'</span></div>';
 return '<div class="stack"><div class="row">'+backBtn('go','profile',t('프로필로 돌아가기'),'')+'<div><h1 class="disp" style="font-size:24px">'+t('내 스티커 모음')+'</h1><div class="meta">'+t('감사 노트를 쓰고 말씀을 암송할 때마다 스티커가 모여요')+'</div></div></div>'+
 '<div class="stkbook"><div class="row" style="gap:12px">'+stickerSvg(ns?sl[ns-1].kind:'fri',56,ns?'animation:float 3s ease-in-out infinite':'opacity:.35')+'<div><div class="disp" style="font-size:24px;line-height:1.25">'+(ns?t('지금까지 모은 스티커 {n}개!',{n:ns}):t('아직 모은 스티커가 없어요'))+'</div><div style="font-size:13px;color:#5C4508;margin-top:2px">'+(ns?t('하나님께 감사한 마음과 말씀이 차곡차곡 모였어요'):t('감사 노트를 쓰거나 말씀을 암송하면 스티커를 받아요!'))+'</div></div></div></div>'+
 '<div class="stkkinds2">'+kinds+'</div>'+
 (ns?'<div class="card stack" style="gap:12px"><div class="stktabs" role="group" aria-label="'+t('스티커 종류')+'">'+tabs+'</div>'+(all?'<div class="stkgrid">'+all+'</div>':'<div class="meta" style="text-align:center;padding:14px 0">'+(tab==='mem'?t('말씀 암송을 마치면 암송 스티커를 받아요!'):t('감사 노트를 쓰면 감사 스티커를 받아요!'))+'</div>')+'</div>'
  :'<div class="row" style="gap:10px"><button type="button" class="btn dark" data-a="go" data-v="thanks" style="height:52px;font-size:17px">'+t('감사 노트 쓰기')+'</button><button type="button" class="btn ghostbtn" data-a="memOpen" style="height:52px;font-size:17px;background:#E1DBF8">'+t('암송 연습하기')+'</button></div>')+
 '</div>';
};

/* ===================== Accounts & cloud saving =====================
   Every child signs in with a username + password. Their progress lives in the account on the server;
   this device keeps a copy (per account) so the app opens instantly and keeps working offline.
   Changes are sent as small "ops" a moment after they happen and retried until the server has them. */
var API='/api';
function api(method,url,body,opts){
 var h={'X-IAM-Client':'1'};if(body!==undefined)h['Content-Type']='application/json';
 return fetch(API+url,{method:method,credentials:'same-origin',cache:'no-store',keepalive:!!(opts&&opts.keepalive),headers:h,body:body!==undefined?JSON.stringify(body):undefined})
  .then(function(r){return r.json().catch(function(){return {};}).then(function(d){d=d&&typeof d==='object'?d:{};d._status=r.status;return d;});});
}
function prefLang(){try{var l=localStorage.getItem('iamkids.lang');if(l==='en'||l==='ko')return l;var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.lang==='en')return 'en';}catch(e){}return 'ko';}
function rememberLang(){try{localStorage.setItem('iamkids.lang',S.lang==='en'?'en':'ko');}catch(e){}}
/* fill in anything missing (older saves, new fields) */
function normalizeS(s){
 var had=!!(s&&s.stickers&&typeof s.stickers==='object'&&!Array.isArray(s.stickers)),o=Object.assign(defaults(),s&&typeof s==='object'?s:{});
 ['days','claimed','notes','noteMode','ink','answers','outfit','memory','bible','bibleDone','qink'].forEach(function(f){if(!o[f]||typeof o[f]!=='object'||Array.isArray(o[f]))o[f]={};});
 if(!Array.isArray(o.unlocked))o.unlocked=['starter'];
 if(!o.outfit.shirt)o.outfit.shirt=o.equipped||'starter';
 if(!had){o.stickers={};var keep=S;S=o;Object.keys(o.notes).concat(Object.keys(o.ink)).forEach(function(k){var kind=k.split('-').pop();if(STK[kind]&&!o.stickers[k]&&noteDone(k))o.stickers[k]={kind:kind,at:keyDate(k).getTime()};});S=keep;}
 Object.keys(o.memory||{}).forEach(function(k){if(!o.stickers['mem-'+k])o.stickers['mem-'+k]={kind:'mem',at:keyDate(k).getTime()};});
 return o;
}

var Cloud=(function(){
 var user=null,version=0,base=null,pending={},touched={},inflight=null,capT=0,flushT=0,retryT=0,backoff=0,status='saved';
 var SCALARS=['onboarded','lang','gender','avatar','equipped','flipSound'],MAPS=['days','claimed','stickers','memory','notes','noteMode','ink','answers','outfit','bible','bibleDone','qink'],ADD_ONLY={days:1,claimed:1,stickers:1,memory:1,bibleDone:1};
 function ck(id){return 'iamkids.u.'+(id||user.id);}
 /* what the server already has (or has been sent): handwriting is tracked by key only, it changes through touch() */
 function snap(s){var b={};Object.keys(s).forEach(function(f){if(f==='ink'){b.ink={};Object.keys(s.ink||{}).forEach(function(k){b.ink[k]=1;});}else b[f]=s[f]===undefined?undefined:JSON.parse(JSON.stringify(s[f]));});return b;}
 function writeCache(){if(!user)return;var c={S:S,pending:pending,version:version,user:user};try{localStorage.setItem(ck(),JSON.stringify(c));}catch(e){try{c.S=Object.assign({},S,{ink:{}});c.partial=true;localStorage.setItem(ck(),JSON.stringify(c));}catch(e2){}}}
 function readCache(id){try{var c=JSON.parse(localStorage.getItem(ck(id))||'null');return c&&c.S?c:null;}catch(e){return null;}}
 function count(){return Object.keys(pending).length;}
 function diff(){
  var ops=[],now=Date.now();if(!base||!user)return ops;
  SCALARS.forEach(function(f){if(S[f]!==base[f])ops.push({p:f,v:S[f]});});
  if(JSON.stringify(S.unlocked)!==JSON.stringify(base.unlocked))ops.push({p:'unlocked',v:S.unlocked.slice()});
  MAPS.forEach(function(f){var a=base[f]||{},b=S[f]||{};
   Object.keys(b).forEach(function(k){
    if(f==='ink'){if(!a[k]||touched['ink.'+k])ops.push({p:'ink.'+k,v:b[k]});return;}
    if(!(k in a)||JSON.stringify(a[k])!==JSON.stringify(b[k]))ops.push({p:f+'.'+k,v:b[k]});
   });
   if(!ADD_ONLY[f])Object.keys(a).forEach(function(k){if(!(k in b))ops.push({p:f+'.'+k,v:null});});
  });
  touched={};
  ops.forEach(function(o){o.t=now;pending[o.p]=o;});
  base=snap(S);
  return ops;
 }
 function capture(){clearTimeout(capT);capT=0;if(!user)return;if(diff().length){writeCache();setStatus('saving');scheduleFlush(700);}}
 function saved(){if(!user)return;clearTimeout(capT);capT=setTimeout(capture,250);}
 function scheduleFlush(ms){clearTimeout(flushT);flushT=setTimeout(flush,ms);}
 function setStatus(s){status=s;var el=document.getElementById('syncchip');if(el)el.outerHTML=syncChip();}
 function applyLocal(st,ops){ops.forEach(function(o){var i=o.p.indexOf('.'),f=i<0?o.p:o.p.slice(0,i),k=i<0?null:o.p.slice(i+1);
  if(k===null){if(f==='unlocked')(o.v||[]).forEach(function(id){if(st.unlocked.indexOf(id)<0)st.unlocked.push(id);});else st[f]=o.v;return;}
  if(!st[f])st[f]={};
  if(f==='stickers'){if(!st[f][k])st[f][k]=o.v;return;}
  if(o.v===null)delete st[f][k];else st[f][k]=o.v;});}
 /* take the server's copy, then put back anything this device hasn't been able to send yet */
 function adopt(state,ver){
  diff();
  var before=JSON.stringify(S),ns=normalizeS(state);
  applyLocal(ns,Object.keys(pending).map(function(p){return pending[p];}));
  S=ns;base=snap(S);version=ver;writeCache();
  if(JSON.stringify(S)!==before)remoteChanged();
 }
 function flush(keepalive){
  clearTimeout(flushT);flushT=0;
  if(!user||inflight)return Promise.resolve();
  if(capT)capture();else diff();
  var all=Object.keys(pending).map(function(p){return pending[p];});
  if(!all.length){if(status!=='error')setStatus('saved');return Promise.resolve();}
  var batch=[],size=0;
  for(var i=0;i<all.length;i++){var sz=JSON.stringify(all[i]).length;if(batch.length&&size+sz>2500000)break;batch.push(all[i]);size+=sz;}
  inflight=batch;setStatus('saving');
  var mine=user.id;
  return api('POST','/progress/patch',{ops:batch},{keepalive:keepalive&&size<60000}).then(function(d){
   inflight=null;
   if(!user||user.id!==mine)return;
   var done=function(){batch.forEach(function(o){if(pending[o.p]&&pending[o.p].t===o.t)delete pending[o.p];});};
   if(d._status===200){done();(d.rejected||[]).forEach(function(p){delete pending[p];});backoff=0;adopt(d.state,d.version);if(count())scheduleFlush(300);else setStatus('saved');}
   else if(d._status===401)expired();
   else if(d._status===429)retry((d.retryAfter||5)*1000);
   else if(d._status>=400&&d._status<500){done();writeCache();setStatus('error');}
   else retry();
  },function(){inflight=null;retry();});
 }
 function retry(ms){if(!user)return;setStatus('offline');backoff=Math.min(backoff?backoff*2:2000,60000);clearTimeout(retryT);retryT=setTimeout(function(){flush();},ms||backoff);}
 function pull(){
  if(!user||inflight||document.hidden)return Promise.resolve();
  return api('GET','/progress?v='+version).then(function(d){
   if(!user)return;
   if(d._status===200){if(!d.unchanged)adopt(d.state,d.version);if(status==='offline'){backoff=0;if(count())flush();else setStatus('saved');}}
   else if(d._status===401)expired();
  },function(){if(count())setStatus('offline');});
 }
 function load(u){var c=readCache(u.id);user=u;S=normalizeS(c?c.S:{lang:S.lang});pending=c&&c.pending||{};version=c&&c.version||0;base=snap(S);touched={};backoff=0;return c;}
 /* signed in: show this device's copy right away, then bring it up to date from the server */
 function start(u){
  var c=load(u);setStatus(count()?'saving':'saved');
  return api('GET','/progress').then(function(d){
   if(d._status===200){adopt(d.state,d.version);if(count())flush();return 'ok';}
   if(d._status===401){user=null;return 'auth';}
   if(c){retry();return 'offline';}
   user=null;throw new Error('server');
  },function(){if(c){retry();return 'offline';}user=null;throw new Error('offline');});
 }
 function startOffline(u){load(u);setStatus(count()?'offline':'saved');retry(1500);}
 function hasCache(id){return !!readCache(id);}
 function stopTimers(){clearTimeout(capT);clearTimeout(flushT);clearTimeout(retryT);capT=flushT=retryT=0;}
 /* session ended elsewhere (password changed on another device, expired): keep unsent changes for the next sign-in */
 function expired(){if(!user)return;capture();writeCache();user=null;stopTimers();onSessionExpired();}
 /* sign-out on this device: remove the local copy so the next child on a shared iPad can't see it */
 function forget(){stopTimers();if(user){try{localStorage.removeItem(ck());}catch(e){}}try{localStorage.removeItem('iamkids.lastUser');}catch(e){}user=null;pending={};base=null;version=0;inflight=null;status='saved';}
 function touch(p){touched[p]=1;}

 setInterval(function(){if(user&&!document.hidden)pull();},45000);
 document.addEventListener('visibilitychange',function(){if(!user)return;if(document.hidden){capture();flush(true);}else pull();});
 window.addEventListener('online',function(){if(user){backoff=0;flush();pull();}});
 window.addEventListener('offline',function(){if(user&&count())setStatus('offline');});
 window.addEventListener('pagehide',function(){if(user){capture();flush(true);}});

 return {start:start,startOffline:startOffline,hasCache:hasCache,saved:saved,touch:touch,flush:flush,pull:pull,forget:forget,
  importLocal:function(local){return api('POST','/progress/import',{state:local}).then(function(d){if(d._status===200){adopt(d.state,d.version);return true;}if(d._status===401)expired();return false;});},
  status:function(){return status;},pendingCount:count,user:function(){return user;}};
})();
function save(){Cloud.saved();}

/* another device changed something: redraw now, or as soon as the child stops typing */
function isTyping(){var a=document.activeElement;return !!(a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'));}
function remoteChanged(){
 ui.tr=ui.tr==='both'?'both':(S.lang==='en'?'en':'ko');
 if(APP_VIEWS.indexOf(view)<0)return;
 if(isTyping()||ui.cel||ui.verse||(typeof Ink!=='undefined'&&Ink.isOpen()))ui.needRender=true;else keepRender();
}
document.addEventListener('focusout',function(){setTimeout(function(){if(ui.needRender&&!isTyping()&&!ui.cel&&!ui.verse&&!(typeof Ink!=='undefined'&&Ink.isOpen())){ui.needRender=false;keepRender();}},0);});
var APP_VIEWS=['home','bible','quiz','thanks','parent','pguide','calendar','profile','closet','stickers','onboard','memory'];

function onSessionExpired(){ui.cel=null;ui.verse=null;showAuth('session_expired');}
function freshAuth(){return {mode:'login',u:'',show:false,err:'',errX:null,busy:false};}
ui.auth=freshAuth();
function showAuth(err){ui.auth.err=err||'';ui.auth.busy=false;view='auth';window.scrollTo(0,0);render();}
function resetLocal(){S=defaults();S.lang=prefLang();ui.cel=null;ui.verse=null;ui.giftOpen=false;ui.giftPick=null;ui.gsel=null;ui.preview=null;ui.qDate=null;ui.logoutArm=false;ui.auth=freshAuth();ui.tr=S.lang==='en'?'en':'ko';}

function afterLogin(user,opts){
 opts=opts||{};
 try{localStorage.setItem('iamkids.lastUser',JSON.stringify(user));}catch(e){}
 var keepMode=ui.auth.mode;ui.auth=freshAuth();ui.auth.mode=keepMode==='signup'?'login':keepMode;
 view='loading';render();
 return Cloud.start(user).then(function(r){
  if(r==='auth'){showAuth('session_expired');return;}
  rememberLang();
  if(opts.recoveryCode){ui.recovery={code:opts.recoveryCode,user:user.username,ack:false,next:'enter'};view='recovery';window.scrollTo(0,0);render();return;}
  proceedAfterAuth();
 },function(){showAuth('network');});
}
function proceedAfterAuth(){var L=legacyState();if(L&&legacySummary(L).any&&!legacyDismissed()){ui.mig=legacySummary(L);view='migrate';window.scrollTo(0,0);render();return;}enterApp();}
function enterApp(){ui.tr=S.lang==='en'?'en':'ko';ui.ob=1;view=S.onboarded?'home':'onboard';window.scrollTo(0,0);render();}
function boot(){
 view='loading';render();
 api('GET','/auth/me').then(function(d){
  if(d._status===200)return afterLogin(d.user);
  showAuth('');
 },function(){
  var lu=null;try{lu=JSON.parse(localStorage.getItem('iamkids.lastUser')||'null');}catch(e){}
  if(lu&&lu.id&&Cloud.hasCache(lu.id)){Cloud.startOffline(lu);enterApp();}
  else showAuth('network');
 });
}

/* ---------- progress saved on this device before accounts existed ---------- */
function legacyState(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&typeof o==='object'?normalizeS(o):null;}catch(e){return null;}}
function legacySummary(L){var notes={};Object.keys(L.notes).forEach(function(k){if((L.notes[k]||'').trim())notes[k]=1;});Object.keys(L.ink).forEach(function(k){if(L.ink[k]&&L.ink[k].length)notes[k]=1;});
 var s={days:Object.keys(L.days).length,notes:Object.keys(notes).length,stickers:Object.keys(L.stickers).length,items:Math.max(0,L.unlocked.length-1),answers:Object.keys(L.answers).length,claimed:Object.keys(L.claimed).length};
 s.any=!!(s.days||s.notes||s.stickers||s.items||s.answers||s.claimed);return s;}
function legacyDismissed(){var u=Cloud.user();try{return !!(u&&localStorage.getItem('iamkids.legacyDismissed.'+u.id));}catch(e){return false;}}

/* ---------- shared bits for the account screens ---------- */
var EYE='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
var EYE_OFF='<path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17.5 17.5 0 0 1-3.2 4.1M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>';
var IC_USER='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>';
var IC_CLOUD='<path d="M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z"/>';
var IC_COPY='<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>';
var IC_DOWN='<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>';
var IC_KEY='<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2"/><path d="m16 7 3 3"/><path d="m14 9 2 2"/>';
var IC_INFO='<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>';
function fld(o){
 var pw=o.pw,type=pw?(ui.auth.show?'text':'password'):(o.type||'text');
 return '<label class="fld"><span class="fl">'+o.label+'</span><span class="fwrap"><input class="fin" name="'+o.name+'" id="f-'+o.name+'" type="'+type+'" autocomplete="'+o.ac+'"'+(pw?' data-pw="1"':' autocapitalize="none" autocorrect="off" spellcheck="false"')+(o.max?' maxlength="'+o.max+'"':'')+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+(o.hint!==undefined?' aria-describedby="h-'+o.name+'"':'')+(o.af?' data-af="'+o.af+'"':'')+' value="'+esc(o.value||'')+'">'+
  (pw&&o.eye?'<button type="button" class="eye" data-a="pwShow" aria-label="'+(ui.auth.show?t('비밀번호 숨기기'):t('비밀번호 보기'))+'" aria-pressed="'+!!ui.auth.show+'">'+ico(ui.auth.show?EYE_OFF:EYE,20,'#5E514A')+'</button>':'')+
  '</span>'+(o.hint!==undefined?'<span class="fhint'+(o.hintCls?' '+o.hintCls:'')+'" id="h-'+o.name+'">'+o.hint+'</span>':'')+'</label>';
}
function fmtWait(s){s=Math.max(1,s|0);if(isEn())return s<60?s+' seconds':Math.ceil(s/60)+' minute'+(Math.ceil(s/60)>1?'s':'');return s<60?s+'초':Math.ceil(s/60)+'분';}
function errText(code,x){
 var M={username_invalid:t('아이디는 영어 소문자, 숫자, _ 로 4~20자로 만들어요'),username_taken:t('이미 누가 쓰고 있는 아이디예요. 다른 아이디를 골라 볼까요?'),
  password_too_short:t('비밀번호는 {n}자 이상으로 만들어요',{n:6}),password_too_long:t('비밀번호가 너무 길어요 (64자까지)'),password_weak:t('너무 쉬운 비밀번호예요. 조금 더 어렵게 만들어 볼까요?'),
  password_same_as_username:t('비밀번호에 아이디를 넣지 말아요'),password_mismatch:t('비밀번호가 서로 달라요. 다시 확인해 주세요'),credentials_invalid:t('아이디나 비밀번호가 맞지 않아요. 다시 해 볼까요?'),
  recovery_invalid:t('아이디나 복구 코드가 맞지 않아요'),current_password_wrong:t('지금 비밀번호가 맞지 않아요'),network:t('인터넷 연결을 확인하고 다시 해 보세요'),
  session_expired:t('다시 로그인해 주세요'),missing:t('빈칸을 모두 채워 주세요'),code_invalid:t('복구 코드는 12자예요 (예: ABCD-EFGH-JKMN)')};
 if(code==='rate_limited')return t('여러 번 틀렸어요. {s} 뒤에 다시 해 보세요',{s:fmtWait(x&&x.retryAfter||60)});
 return M[code]||t('잠시 문제가 생겼어요. 조금 뒤에 다시 해 보세요');
}
function errBox(){return ui.auth.err?'<div class="ferr" role="alert">'+ico(IC_INFO,18,'#9A4518')+'<span>'+errText(ui.auth.err,ui.auth.errX)+'</span></div>':'';}

V.loading=function(){return '<div class="stack" style="min-height:70vh;justify-content:center;align-items:center;text-align:center"><div style="width:220px;max-width:70vw;border-radius:28px;background:#F8C548;overflow:hidden;height:140px;display:flex;align-items:flex-end;animation:float 3s ease-in-out infinite">'+sunScene(116)+'</div><div class="disp" style="font-size:20px;color:#5E514A">'+t('불러오는 중…')+'</div></div>';};

V.auth=function(){
 var a=ui.auth,m=a.mode;
 var tab=function(md,l){var on=m===md;return '<button type="button" data-a="authMode" data-v="'+md+'" aria-pressed="'+on+'" style="height:44px;border:0;border-radius:22px;font-family:var(--display);font-size:17px;background:'+(on?'#4A2C25':'transparent')+';color:'+(on?'#FFFFFF':'#5E514A')+'">'+l+'</button>';};
 var h='<div class="stack authpage"><div class="between" style="align-items:center"><span class="meta" style="font-weight:700">Little ones QT</span>'+langToggle()+'</div>';
 if(m==='recover'){
  h+='<div style="text-align:center;margin-top:6px"><span class="icon-btn" style="margin:0 auto;width:64px;height:64px;border-radius:32px;background:#FBEBB8">'+ico(IC_KEY,30,'#C7792E',2.2)+'</span><h1 class="disp" style="font-size:27px;margin-top:10px">'+t('비밀번호를 잊었어요')+'</h1><div class="meta" style="font-size:14px">'+t('부모님이 적어 두신 복구 코드로 새 비밀번호를 만들어요')+'</div></div>'+
  '<form class="stack" data-form="recover" novalidate>'+
  fld({name:'username',label:t('아이디'),ac:'username',max:20,value:a.u,af:'u'})+
  fld({name:'code',label:t('복구 코드'),ac:'off',max:16,ph:'ABCD-EFGH-JKMN'})+
  fld({name:'password',label:t('새 비밀번호'),ac:'new-password',pw:1,eye:1,max:64,hint:t('{n}자 이상',{n:6})})+
  fld({name:'password2',label:t('새 비밀번호 확인'),ac:'new-password',pw:1,max:64})+
  errBox()+'<button class="btn dark" type="submit"'+(a.busy?' disabled':'')+'>'+(a.busy?t('잠시만요…'):t('새 비밀번호 만들기'))+'</button></form>'+
  '<div class="meta" style="text-align:center;font-size:13px">'+t('복구 코드도 잃어버렸다면 교회 선생님께 말씀해 주세요')+'</div>'+
  '<button type="button" class="ghost" data-a="authMode" data-v="login" style="align-self:center">'+t('로그인으로 돌아가기')+'</button></div>';
  return h;
 }
 h+='<div style="border-radius:28px;background:#F8C548;overflow:hidden;height:'+(m==='signup'?118:150)+'px;display:flex;align-items:flex-end">'+sunScene(m==='signup'?100:128)+'</div>'+
 '<div style="text-align:center"><h1 class="disp" style="font-size:28px">'+(m==='signup'?t('환영해요!'):t('다시 만나서 반가워요!'))+'</h1><div class="meta" style="font-size:14px">'+t('어린이 매일 묵상')+'</div></div>'+
 '<div role="group" aria-label="'+t('로그인')+' / '+t('회원가입')+'" style="padding:5px;border-radius:26px;background:#E8E2D8;display:grid;grid-template-columns:1fr 1fr;gap:4px">'+tab('login',t('로그인'))+tab('signup',t('회원가입'))+'</div>';
 if(m==='login'){
  h+='<form class="stack" data-form="login" novalidate>'+
  fld({name:'username',label:t('아이디'),ac:'username',max:20,value:a.u,af:'u'})+
  fld({name:'password',label:t('비밀번호'),ac:'current-password',pw:1,eye:1,max:64})+
  errBox()+'<button class="btn dark" type="submit"'+(a.busy?' disabled':'')+'>'+(a.busy?t('잠시만요…'):t('로그인'))+'</button></form>'+
  '<button type="button" class="ghost" data-a="authMode" data-v="recover" style="align-self:center">'+t('비밀번호를 잊었어요')+'</button>';
 }else{
  h+='<form class="stack" data-form="signup" novalidate>'+
  fld({name:'username',label:t('아이디'),ac:'username',max:20,value:a.u,af:'su',hint:a.availMsg||t('영어 소문자·숫자·_ 4~20자 · 진짜 이름 대신 별명으로 만들어요'),hintCls:a.availCls})+
  fld({name:'password',label:t('비밀번호'),ac:'new-password',pw:1,eye:1,max:64,hint:t('{n}자 이상',{n:6})})+
  fld({name:'password2',label:t('비밀번호 확인'),ac:'new-password',pw:1,max:64})+
  errBox()+'<button class="btn dark" type="submit"'+(a.busy?' disabled':'')+'>'+(a.busy?t('잠시만요…'):t('계정 만들기'))+'</button></form>'+
  '<div class="pnote">'+ico(IC_INFO,18,'#4F4290')+'<div><b>'+t('부모님께')+'</b><br>'+t('이메일이나 전화번호는 받지 않아요. 아이 이름 대신 별명으로 아이디를 만들어 주세요. 가입하면 비밀번호를 잊었을 때 쓰는 복구 코드가 나와요.')+' <a href="privacy.html" target="_blank" rel="noopener">'+t('개인정보 안내')+'</a></div></div>';
 }
 return h+'</div>';
};

V.recovery=function(){
 var r=ui.recovery||{code:''};
 return '<div class="stack" style="padding-top:6px">'+
 '<div style="text-align:center"><span class="chip" style="background:#FBEBB8;color:#6E5410">'+t('부모님께 보여 주세요')+'</span><h1 class="disp" style="font-size:26px;line-height:1.3;margin-top:10px">'+t('복구 코드를 안전하게 적어 두세요')+'</h1></div>'+
 '<div class="rcard"><div class="meta" style="font-size:13px">'+t('아이디')+' · <b style="color:#3A2620">'+esc(r.user||'')+'</b></div><div class="rcode" id="rcode">'+esc(r.code)+'</div>'+
 '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="rbtn" data-a="rcCopy">'+ico(IC_COPY,16)+t('복사하기')+'</button><button type="button" class="rbtn" data-a="rcSave">'+ico(IC_DOWN,16)+t('파일로 저장')+'</button></div></div>'+
 '<div class="pnote">'+ico(IC_INFO,18,'#4F4290')+'<div><b>'+t('왜 필요한가요?')+'</b><br>'+t('이메일이나 전화번호 없이 만든 계정이라서, 비밀번호를 잊어버리면 이 코드로만 다시 들어올 수 있어요. 코드는 한 번 쓰면 새 코드로 바뀌어요. 다른 사람에게 보여 주지 마세요.')+'</div></div>'+
 '<button type="button" class="ack'+(r.ack?' on':'')+'" data-a="rcAck" aria-pressed="'+!!r.ack+'"><span class="tick'+(r.ack?' on':'')+'">'+(r.ack?chk(14,3.4):'')+'</span><span>'+t('부모님과 함께 안전한 곳에 적어 두었어요')+'</span></button>'+
 '<button class="btn '+(r.ack?'dark':'off')+'" type="button" data-a="rcDone"'+(r.ack?'':' aria-disabled="true"')+'>'+t('다음')+arrow()+'</button></div>';
};

V.migrate=function(){
 var m=ui.mig||{},stat=function(l,v){return '<div style="padding:12px;border-radius:18px;background:#F3F0EA"><div class="meta">'+l+'</div><div class="disp" style="font-size:22px">'+v+'</div></div>';};
 return '<div class="stack" style="padding-top:8px">'+
 '<div style="position:relative;border-radius:28px;background:#DCE7C6;overflow:hidden;height:150px">'+hills(150)+'<span style="position:absolute;left:50%;top:24px;transform:translateX(-50%);display:flex">'+giftSvg(78,'animation:wiggle 1.6s ease-in-out 2')+'</span></div>'+
 '<div style="text-align:center"><h1 class="disp" style="font-size:26px;line-height:1.3">'+t('이 기기에 저장된 기록이 있어요')+'</h1><div class="meta" style="font-size:14px;margin-top:4px">'+t('계정을 만들기 전에 이 기기에서 한 큐티 기록이에요. 내 계정으로 옮길까요?')+'</div></div>'+
 '<div class="card" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">'+stat(t('큐티'),t('{n}일',{n:m.days||0}))+stat(t('감사 노트'),t('{n}개',{n:m.notes||0}))+stat(t('스티커'),t('{n}개',{n:m.stickers||0}))+stat(t('모은 옷'),t('{n}벌',{n:m.items||0}))+'</div>'+
 '<div class="meta" style="text-align:center;font-size:13px">'+t('계정에 이미 있는 기록은 그대로 두고, 없는 기록만 더해져요')+'</div>'+
 '<button class="btn dark" type="button" data-a="migYes"'+(ui.migBusy?' disabled':'')+'>'+(ui.migBusy?t('옮기는 중…'):t('내 계정으로 옮기기'))+'</button><button class="ghost" type="button" data-a="migNo" style="align-self:center">'+t('옮기지 않을래요')+'</button></div>';
};

V.acct=function(){
 var m=ui.acct||'pw',a=ui.auth,u=Cloud.user()||{username:''};
 var title={pw:t('비밀번호 바꾸기'),code:t('복구 코드 새로 만들기'),'delete':t('계정 삭제')}[m];
 var body='<input type="text" name="username" autocomplete="username" value="'+esc(u.username)+'" hidden>';
 if(m==='pw')body+=fld({name:'current',label:t('지금 비밀번호'),ac:'current-password',pw:1,eye:1,max:64})+fld({name:'password',label:t('새 비밀번호'),ac:'new-password',pw:1,max:64,hint:t('{n}자 이상',{n:6})})+fld({name:'password2',label:t('새 비밀번호 확인'),ac:'new-password',pw:1,max:64})+'<div class="meta">'+t('비밀번호를 바꾸면 다른 기기에서는 새 비밀번호로 다시 로그인해야 해요')+'</div>';
 if(m==='code')body+='<div class="pnote">'+ico(IC_INFO,18,'#4F4290')+'<div>'+t('새 코드를 만들면 예전 코드는 더 이상 쓸 수 없어요. 부모님과 함께 해 주세요.')+'</div></div>'+fld({name:'current',label:t('비밀번호'),ac:'current-password',pw:1,eye:1,max:64});
 if(m==='delete')body+='<div class="pnote" style="background:#FDE7D8;color:#7A3A20">'+ico(IC_INFO,18,'#9A4518')+'<div><b>'+t('부모님과 함께 해 주세요')+'</b><br>'+t('계정을 삭제하면 큐티 기록, 감사 노트, 스티커, 아바타가 서버에서 모두 지워지고 되돌릴 수 없어요.')+'</div></div>'+fld({name:'current',label:t('비밀번호'),ac:'current-password',pw:1,eye:1,max:64});
 return '<div class="stack"><div class="row">'+backBtn('go','profile',t('프로필로 돌아가기'),'')+'<div><h1 class="disp" style="font-size:24px">'+title+'</h1><div class="meta">'+t('아이디')+' · '+esc(u.username)+'</div></div></div>'+
 '<form class="stack" data-form="'+m+'" novalidate>'+body+errBox()+'<button class="btn '+(m==='delete'?'orange':'dark')+'" type="submit"'+(a.busy?' disabled':'')+'>'+(a.busy?t('잠시만요…'):{pw:t('비밀번호 바꾸기'),code:t('새 코드 만들기'),'delete':t('계정 삭제하기')}[m])+'</button></form></div>';
};

function syncChip(){
 var s=Cloud.status(),M={saved:[t('저장됨'),'#DCE7C6','#44572A'],saving:[t('저장하는 중…'),'#FBEBB8','#6E5410'],offline:[t('오프라인 · 연결되면 저장돼요'),'#FBE3D2','#8A4A22'],error:[t('저장하지 못한 기록이 있어요'),'#FDE7D8','#9A4518']},m=M[s]||M.saved;
 return '<span class="chip" id="syncchip" role="status" style="background:'+m[1]+';color:'+m[2]+'">'+ico(IC_CLOUD,14,m[2],2.4)+m[0]+'</span>';
}
function accountCard(){
 var u=Cloud.user()||{username:''};
 return '<div class="card stack" id="account" style="gap:12px"><div class="between" style="align-items:center"><div class="disp" style="font-size:19px">'+t('내 계정')+'</div>'+syncChip()+'</div>'+
 '<div class="row" style="padding:12px 14px;border-radius:18px;background:#F3F0EA"><span class="icon-btn" style="width:40px;height:40px">'+ico(IC_USER,20,'#5E514A')+'</span><div style="min-width:0"><div class="meta">'+t('아이디')+'</div><div style="font-size:17px;font-weight:700;overflow-wrap:anywhere">'+esc(u.username)+'</div></div></div>'+
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="btn ghostbtn" data-a="acct" data-v="pw" style="height:48px;font-size:16px">'+t('비밀번호 바꾸기')+'</button><button type="button" class="btn ghostbtn" data-a="logout" style="height:48px;font-size:16px'+(ui.logoutArm?';background:#FDE7D8;color:#9A4518':'')+'">'+(ui.logoutArm?t('그래도 로그아웃'):t('로그아웃'))+'</button></div>'+
 '<div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap"><button type="button" class="ghost" data-a="acct" data-v="code" style="font-size:13px">'+t('복구 코드 새로 만들기')+'</button><button type="button" class="ghost" data-a="acct" data-v="delete" style="font-size:13px">'+t('계정 삭제')+'</button></div></div>';
}

/* ---------- forms ---------- */
var UNAME_RE=/^[a-z0-9_]{4,20}$/;
function formVals(f){var o={};[].forEach.call(f.elements,function(el){if(el.name)o[el.name]=el.value;});return o;}
/* redraw the form without losing what the child typed */
function formRender(){var f=document.querySelector('form[data-form]'),v=f?formVals(f):null;keepRender();if(v){var g=document.querySelector('form[data-form]');if(g)[].forEach.call(g.elements,function(el){if(el.name&&v[el.name]!==undefined&&el.type!=='hidden')el.value=v[el.name];});}}
function authFail(code,x){ui.auth.busy=false;ui.auth.err=code;ui.auth.errX=x||null;formRender();var b=document.querySelector('.ferr');var first=document.querySelector('form[data-form] .fin:not([hidden])');if(code==='password_mismatch'||/password/.test(code)){var p=document.getElementById('f-password');if(p)first=p;}if(first)first.focus({preventScroll:true});}
function authBusy(){ui.auth.busy=true;ui.auth.err='';formRender();}
var FORMS={
 login:function(f){var v=formVals(f),u=v.username.trim().toLowerCase();ui.auth.u=v.username;
  if(!u||!v.password)return authFail('missing');
  authBusy();api('POST','/auth/login',{username:u,password:v.password}).then(function(d){if(d._status===200)afterLogin(d.user);else authFail(d.error,d);},function(){authFail('network');});},
 signup:function(f){var v=formVals(f),u=v.username.trim().toLowerCase();ui.auth.u=v.username;
  if(!u||!v.password||!v.password2)return authFail('missing');
  if(!UNAME_RE.test(u))return authFail('username_invalid');
  if(v.password.length<6)return authFail('password_too_short');
  if(v.password!==v.password2)return authFail('password_mismatch');
  authBusy();api('POST','/auth/signup',{username:u,password:v.password,lang:S.lang}).then(function(d){if(d._status===201)afterLogin(d.user,{recoveryCode:d.recoveryCode});else authFail(d.error,d);},function(){authFail('network');});},
 recover:function(f){var v=formVals(f),u=v.username.trim().toLowerCase(),code=(v.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');ui.auth.u=v.username;
  if(!u||!code||!v.password||!v.password2)return authFail('missing');
  if(code.length!==12)return authFail('code_invalid');
  if(v.password.length<6)return authFail('password_too_short');
  if(v.password!==v.password2)return authFail('password_mismatch');
  authBusy();api('POST','/auth/recover',{username:u,code:code,newPassword:v.password}).then(function(d){if(d._status===200){toast(t('새 비밀번호를 만들었어요!'));afterLogin(d.user,{recoveryCode:d.recoveryCode});}else authFail(d.error,d);},function(){authFail('network');});},
 pw:function(f){var v=formVals(f);
  if(!v.current||!v.password||!v.password2)return authFail('missing');
  if(v.password.length<6)return authFail('password_too_short');
  if(v.password!==v.password2)return authFail('password_mismatch');
  authBusy();api('POST','/auth/change-password',{current:v.current,next:v.password}).then(function(d){if(d._status===200){ui.auth=freshAuth();go('profile');toast(t('비밀번호를 바꿨어요'));}else if(d._status===401&&d.error==='not_authenticated')onSessionExpired();else authFail(d.error,d);},function(){authFail('network');});},
 code:function(f){var v=formVals(f);if(!v.current)return authFail('missing');
  authBusy();api('POST','/auth/recovery-code',{password:v.current}).then(function(d){if(d._status===200){ui.auth=freshAuth();ui.recovery={code:d.recoveryCode,user:(Cloud.user()||{}).username,ack:false,next:'profile'};view='recovery';window.scrollTo(0,0);render();}else if(d.error==='not_authenticated')onSessionExpired();else authFail(d.error,d);},function(){authFail('network');});},
 'delete':function(f){var v=formVals(f);if(!v.current)return authFail('missing');
  authBusy();api('DELETE','/account',{password:v.current}).then(function(d){if(d._status===200){Cloud.forget();resetLocal();showAuth('');toast(t('계정을 삭제했어요'));}else if(d.error==='not_authenticated')onSessionExpired();else authFail(d.error,d);},function(){authFail('network');});}
};
document.addEventListener('submit',function(e){var f=e.target,n=f&&f.getAttribute&&f.getAttribute('data-form');if(n&&FORMS[n]){e.preventDefault();if(!ui.auth.busy)FORMS[n](f);}});
var availT=0;
document.addEventListener('input',function(e){var el=e.target,af=el&&el.getAttribute&&el.getAttribute('data-af');if(!af)return;ui.auth.u=el.value;
 if(af!=='su')return;clearTimeout(availT);var u=el.value.trim().toLowerCase(),h=document.getElementById('h-username');
 var setH=function(msg,cls){ui.auth.availMsg=msg;ui.auth.availCls=cls;if(h){h.textContent=msg;h.className='fhint'+(cls?' '+cls:'');}};
 if(!u){setH(t('영어 소문자·숫자·_ 4~20자 · 진짜 이름 대신 별명으로 만들어요'),'');return;}
 if(!UNAME_RE.test(u)){setH(t('아이디는 영어 소문자, 숫자, _ 로 4~20자로 만들어요'),u.length>=4||/[^a-z0-9_]/.test(u)?'bad':'');return;}
 availT=setTimeout(function(){api('GET','/auth/username-available?u='+encodeURIComponent(u)).then(function(d){if(el.value.trim().toLowerCase()!==u)return;if(d.available)setH(t('좋아요! 쓸 수 있는 아이디예요'),'good');else if(d.reason==='username_taken')setH(t('이미 누가 쓰고 있는 아이디예요. 다른 아이디를 골라 볼까요?'),'bad');},function(){});},450);});

var AUTH_ACTIONS={
 authMode:function(v){var u=document.getElementById('f-username');if(u)ui.auth.u=u.value;ui.auth.mode=v;ui.auth.err='';ui.auth.busy=false;ui.auth.availMsg='';ui.auth.availCls='';window.scrollTo(0,0);render();var f=document.querySelector('form[data-form] .fin');if(f&&!f.value)f.focus({preventScroll:true});},
 pwShow:function(){ui.auth.show=!ui.auth.show;[].forEach.call(document.querySelectorAll('.fin[data-pw]'),function(i){i.type=ui.auth.show?'text':'password';});[].forEach.call(document.querySelectorAll('.eye'),function(b){b.innerHTML=ico(ui.auth.show?EYE_OFF:EYE,20,'#5E514A');b.setAttribute('aria-pressed',ui.auth.show);b.setAttribute('aria-label',ui.auth.show?t('비밀번호 숨기기'):t('비밀번호 보기'));});},
 rcCopy:function(){var c=(ui.recovery||{}).code||'';var ok=function(){toast(t('복사했어요!'));},no=function(){var el=document.getElementById('rcode');if(el&&window.getSelection){var r=document.createRange();r.selectNodeContents(el);var s=window.getSelection();s.removeAllRanges();s.addRange(r);}toast(t('코드를 길게 눌러 복사해 주세요'));};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(c).then(ok,no);else no();},
 rcSave:function(){var r=ui.recovery||{},d=new Date();
  var txt=t('리틀원스묵상 · 복구 코드')+'\n\n'+t('아이디')+': '+r.user+'\n'+t('복구 코드')+': '+r.code+'\n'+t('만든 날')+': '+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()+'\n\n'+t('비밀번호를 잊었을 때 로그인 화면의 "비밀번호를 잊었어요"에서 이 코드를 쓰세요. 코드는 한 번 쓰면 새 코드로 바뀌어요.')+'\n';
  try{var b=new Blob([txt],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='iamkids-recovery-'+r.user+'.txt';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);}catch(e){toast(t('코드를 길게 눌러 복사해 주세요'));}},
 rcAck:function(){if(ui.recovery){ui.recovery.ack=!ui.recovery.ack;keepRender();}},
 rcDone:function(){var r=ui.recovery;if(!r)return enterApp();if(!r.ack){toast(t('부모님과 함께 적어 둔 뒤 눌러 주세요'));return;}ui.recovery=null;if(r.next==='profile'){go('profile');toast(t('새 복구 코드를 만들었어요'));}else proceedAfterAuth();},
 migYes:function(){var L=legacyState();if(!L){enterApp();return;}ui.migBusy=true;keepRender();
  Cloud.importLocal(L).then(function(ok){ui.migBusy=false;if(!ok){toast(t('잠시 문제가 생겼어요. 조금 뒤에 다시 해 보세요'));keepRender();return;}
   try{localStorage.setItem(KEY+'.moved',localStorage.getItem(KEY)||'');localStorage.removeItem(KEY);}catch(e){}
   enterApp();toast(t('기록을 내 계정으로 옮겼어요!'));},function(){ui.migBusy=false;toast(t('인터넷 연결을 확인하고 다시 해 보세요'));keepRender();});},
 migNo:function(){var u=Cloud.user();try{if(u)localStorage.setItem('iamkids.legacyDismissed.'+u.id,'1');}catch(e){}enterApp();},
 acct:function(v){ui.acct=v;ui.auth=freshAuth();go('acct');var f=document.querySelector('form[data-form] .fin:not([hidden])');if(f)f.focus({preventScroll:true});},
 logout:function(){
  if(Cloud.pendingCount()&&Cloud.status()!=='saved'&&!ui.logoutArm){ui.logoutArm=true;keepRender();toast(t('아직 저장되지 않은 기록이 있어요. 인터넷에 연결한 뒤 눌러 주세요'));return;}
  var done=function(){Cloud.forget();resetLocal();showAuth('');toast(t('로그아웃했어요'));};
  Cloud.flush().then(function(){return api('POST','/auth/logout',{});}).then(done,done);
 }
};

/* English for memory practice */
(function(add){for(var k in add)if(!Object.prototype.hasOwnProperty.call(EN,k))EN[k]=add[k];})({"듣고 따라 읽기": "Listen & read along", "빈칸에 말씀 블록 넣기": "Fill in the missing word blocks", "첫 글자 힌트": "First-letter hints", "말씀 블록 순서대로": "Put the word blocks in order", "녹음해서 올리기": "Record & upload", "암송 별 {n}개": "{n} memory stars", "말씀을 듣고, 소리 내어 따라 읽어요": "Listen to the verse, then read it out loud", "한 번 더 듣기": "Listen again", "들어 보기": "Listen", "따라 읽었어요!": "I read along!", "빈칸": "Blank", "말씀 블록을 끌어서 빈칸에 넣어요": "Drag the word blocks into the blanks", "잘했어요! 빈칸을 다 채웠어요": "Great job! All the blanks are filled", "첫 글자 {c}, 눌러서 보기": "First letter {c}, tap to see", "첫 글자를 보고 말씀을 외워 말해요. 생각이 안 나면 눌러서 확인해요": "Look at the first letters and say the verse from memory. Stuck? Tap a word to see it.", "힌트 {n}개 봤어요": "{n} hints used", "다시 가리기": "Hide again", "다 외워 말했어요!": "I said it from memory!", "말씀 블록을 처음부터 순서대로 끌어다 놓아요": "Drag the word blocks into order, from the beginning", "다음 말씀을 다시 생각해 볼까요?": "What comes next? Try again!", "순서대로 다 놓았어요!": "All in order!", "암송 연습": "Memory Verse Practice", "이번 주 암송 구절": "This week's memory verse", "보너스": "Bonus", "요일": "Day", "암송 별 5개를 다 모았어요!": "You collected all 5 memory stars!", "이번 주 말씀을 마음에 담았어요. 주일에 선생님께 외워 보여 드려요!": "You've hidden this week's verse in your heart. Say it for your teacher on Sunday!", "말씀을 보지 않고 외워서 녹음해요. 다 외웠으면 올려요!": "Record yourself saying the verse without looking. Then upload it!", "말씀 가리기": "Hide the verse", "말씀 살짝 보기": "Peek at the verse", "녹음 멈추기": "Stop recording", "녹음하는 중… 다 말하면 눌러요": "Recording… tap when you’re done", "다시 녹음": "Record again", "올리는 중…": "Uploading…", "올리기": "Upload", "녹음 시작": "Start recording", "잘했어요! 녹음이 올라갔어요": "Great job! Your recording is uploaded", "눌러서 녹음 시작": "Tap to start recording", "내가 올린 녹음": "My recordings", "불러오는 중…": "Loading…", "아직 올린 녹음이 없어요": "No recordings yet", "멈추기": "Stop", "한 번 더 누르면 지워요": "Tap again to delete", "지우기": "Delete", "암송 별을 받았어요! ({n}/5)": "You got a memory star! ({n}/5)", "먼저 말씀을 들어 봐요": "Listen to the verse first", "아래 말씀 블록을 먼저 골라요": "Pick a word block below first", "이 기기에서는 녹음할 수 없어요. 마이크가 있는 다른 기기에서 해 보세요": "This device can’t record. Try a device with a microphone.", "마이크를 쓸 수 있게 허락해 주세요 (브라우저 설정)": "Please allow the microphone (browser settings)", "다시 로그인해 주세요": "Please log in again", "녹음 파일을 올릴 수 없어요. 다시 녹음해 볼까요?": "That recording couldn’t be uploaded. Try recording again?", "조금 뒤에 다시 올려 주세요": "Please upload again in a little while", "잠시 문제가 생겼어요. 조금 뒤에 다시 해 보세요": "Something went wrong. Please try again in a moment.", "인터넷 연결을 확인하고 다시 올려 주세요": "Please check the internet connection and upload again", "이 기기에서는 이 녹음을 재생할 수 없어요": "This device can’t play that recording", "녹음을 지웠어요": "Recording deleted", "인터넷 연결을 확인하고 다시 해 보세요": "Please check the internet connection and try again.", "오늘의 암송 연습": "Today's memory practice", "한 번 더 연습하기": "Practice again", "암송 연습하기": "Practice", "듣기 멈추기": "Stop listening", "이 기기에서는 소리로 읽기를 지원하지 않아요": "Read-aloud isn't available on this device", "뒤로": "Back", "시연: 녹음 없이 별 받기": "Demo: get the star without recording", "시연판에서는 녹음이 이 화면에만 잠시 남아요. 실제 앱에서는 아이 계정에 올라가요.": "In the demo, recordings stay on this screen only. In the real app they upload to the child’s account."});
/* English for the account screens (only adds keys the main dictionary doesn't have yet) */
(function(add){for(var k in add)if(!Object.prototype.hasOwnProperty.call(EN,k))EN[k]=add[k];})({
 '어린이 매일 묵상':'Kids Daily Devotion','리틀원스묵상 · 복구 코드':'Little ones QT · Recovery Code',
 '{n}개':'{n}','{n}벌':'{n}','{n}일':'{n} days','{n}자 이상':'At least {n} characters','감사 노트':'Thank-You Notes','개인정보 안내':'Privacy notice',
 '계정 만들기':'Create Account','계정 삭제':'Delete account','계정 삭제하기':'Delete my account',
 '계정에 이미 있는 기록은 그대로 두고, 없는 기록만 더해져요':'Anything already in the account stays as it is; only missing records are added.',
 '계정을 만들기 전에 이 기기에서 한 큐티 기록이에요. 내 계정으로 옮길까요?':'This QT progress was saved on this device before you had an account. Move it to your account?',
 '계정을 삭제하면 큐티 기록, 감사 노트, 스티커, 아바타가 서버에서 모두 지워지고 되돌릴 수 없어요.':'Deleting the account permanently erases all QT records, thank-you notes, stickers and the avatar from the server. This can’t be undone.',
 '계정을 삭제했어요':'Account deleted','그래도 로그아웃':'Log out anyway','기록을 내 계정으로 옮겼어요!':'Your progress is now in your account!',
 '내 계정':'My Account','내 계정으로 옮기기':'Move to my account','너무 쉬운 비밀번호예요. 조금 더 어렵게 만들어 볼까요?':'That password is too easy to guess. Try a harder one!',
 '다시 로그인해 주세요':'Please log in again','다시 만나서 반가워요!':'Welcome back!','다음':'Next','로그아웃':'Log Out','로그아웃했어요':'Logged out','로그인':'Log In','로그인으로 돌아가기':'Back to Log In',
 '만든 날':'Created','모은 옷':'Outfits','복구 코드':'Recovery code','복구 코드 새로 만들기':'Make a new recovery code','복구 코드는 12자예요 (예: ABCD-EFGH-JKMN)':'A recovery code has 12 characters (like ABCD-EFGH-JKMN)',
 '복구 코드도 잃어버렸다면 교회 선생님께 말씀해 주세요':'Lost the recovery code too? Ask your church teacher for help.','복구 코드를 안전하게 적어 두세요':'Keep this recovery code somewhere safe',
 '복사하기':'Copy','복사했어요!':'Copied!','부모님과 함께 안전한 곳에 적어 두었어요':'A parent and I saved it somewhere safe','부모님과 함께 적어 둔 뒤 눌러 주세요':'Save it with a parent first, then tap here',
 '부모님과 함께 해 주세요':'Please do this with a parent','부모님께':'For parents','부모님께 보여 주세요':'Show this to a parent','부모님이 적어 두신 복구 코드로 새 비밀번호를 만들어요':'Use the recovery code your parent saved to make a new password',
 '불러오는 중…':'Loading…','비밀번호':'Password','비밀번호 바꾸기':'Change Password','비밀번호 보기':'Show password','비밀번호 숨기기':'Hide password','비밀번호 확인':'Confirm Password',
 '비밀번호가 너무 길어요 (64자까지)':'That password is too long (64 characters max)','비밀번호가 서로 달라요. 다시 확인해 주세요':'The passwords don’t match. Please check again.',
 '비밀번호는 {n}자 이상으로 만들어요':'Make your password at least {n} characters','비밀번호를 바꾸면 다른 기기에서는 새 비밀번호로 다시 로그인해야 해요':'After changing it, other devices will need to log in again with the new password.',
 '비밀번호를 바꿨어요':'Password changed','비밀번호를 잊었어요':'Forgot my password',
 '비밀번호를 잊었을 때 로그인 화면의 "비밀번호를 잊었어요"에서 이 코드를 쓰세요. 코드는 한 번 쓰면 새 코드로 바뀌어요.':'If the password is forgotten, use this code under "Forgot my password" on the log-in screen. Each code works once and is then replaced by a new one.',
 '비밀번호에 아이디를 넣지 말아요':'Don’t put your username in your password','빈칸을 모두 채워 주세요':'Please fill in every box','새 복구 코드를 만들었어요':'New recovery code made',
 '새 비밀번호':'New Password','새 비밀번호 만들기':'Make a new password','새 비밀번호 확인':'Confirm New Password','새 비밀번호를 만들었어요!':'Your new password is ready!','새 코드 만들기':'Make a new code',
 '새 코드를 만들면 예전 코드는 더 이상 쓸 수 없어요. 부모님과 함께 해 주세요.':'Once a new code is made, the old one stops working. Please do this with a parent.',
 '스티커':'Stickers','아이디':'Username','아이디나 복구 코드가 맞지 않아요':'The username or recovery code isn’t right','아이디나 비밀번호가 맞지 않아요. 다시 해 볼까요?':'The username or password isn’t right. Try again?',
 '아이디는 영어 소문자, 숫자, _ 로 4~20자로 만들어요':'Use 4–20 lowercase letters, numbers or _','아직 저장되지 않은 기록이 있어요. 인터넷에 연결한 뒤 눌러 주세요':'Some progress isn’t saved yet. Connect to the internet, then tap again.',
 '여러 번 틀렸어요. {s} 뒤에 다시 해 보세요':'Too many tries. Please try again in {s}.','영어 소문자·숫자·_ 4~20자 · 진짜 이름 대신 별명으로 만들어요':'4–20 lowercase letters, numbers or _ · use a nickname, not your real name',
 '오프라인 · 연결되면 저장돼요':'Offline · will save when connected','옮기는 중…':'Moving…','옮기지 않을래요':'No, thanks','왜 필요한가요?':'Why do I need this?','이 기기에 저장된 기록이 있어요':'This device has saved progress',
 '이메일이나 전화번호 없이 만든 계정이라서, 비밀번호를 잊어버리면 이 코드로만 다시 들어올 수 있어요. 코드는 한 번 쓰면 새 코드로 바뀌어요. 다른 사람에게 보여 주지 마세요.':'This account has no email or phone number, so if the password is forgotten, this code is the only way back in. Each code works once and is then replaced. Don’t share it with anyone else.',
 '이메일이나 전화번호는 받지 않아요. 아이 이름 대신 별명으로 아이디를 만들어 주세요. 가입하면 비밀번호를 잊었을 때 쓰는 복구 코드가 나와요.':'We never ask for an email or phone number. Please choose a nickname rather than your child’s real name. After sign-up you’ll get a recovery code for a forgotten password.',
 '이미 누가 쓰고 있는 아이디예요. 다른 아이디를 골라 볼까요?':'That username is taken. Try another one!','인터넷 연결을 확인하고 다시 해 보세요':'Please check the internet connection and try again.',
 '잠시 문제가 생겼어요. 조금 뒤에 다시 해 보세요':'Something went wrong. Please try again in a moment.','잠시만요…':'Just a moment…','저장됨':'Saved','저장하는 중…':'Saving…','저장하지 못한 기록이 있어요':'Some progress couldn’t be saved',
 '좋아요! 쓸 수 있는 아이디예요':'Great! That username is free','주일학교':'Sunday School','지금 비밀번호':'Current Password','지금 비밀번호가 맞지 않아요':'The current password isn’t right',
 '코드를 길게 눌러 복사해 주세요':'Press and hold the code to copy it','큐티':'QT','파일로 저장':'Save as file','프로필로 돌아가기':'Back to profile','환영해요!':'Welcome!','회원가입':'Sign Up'
});


/* ===================== Memory verse practice =====================
   One activity per weekday, getting harder through the week. Optional bonus: it never blocks finishing the QT.
   Mon listen & read along · Tue drag in a few missing words · Wed first-letter hints, tap to reveal
   Thu put every word block in order · Fri record yourself reciting and upload it to your account.
   A finished day is a "memory star" (S.memory[week-day]), saved with the account like other progress. */
var MEM={id:'col-1-15',vi:2,
 ko:['그는','보이지 아니하는','하나님의 형상이시요','모든 피조물보다','먼저 나신 이시니'],
 en:['He is the image','of the invisible God,','the firstborn','of all creation.']};
var MEM_DAYS=['mon','tue','wed','thu','fri'];
/* the claude.ai demo has no server: there recordings stay on the screen only */
var MEM_DEMO=typeof Cloud==='undefined';
var MEM_INFO='<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>';
var MEM_ACT={mon:'듣고 따라 읽기',tue:'빈칸에 말씀 블록 넣기',wed:'첫 글자 힌트',thu:'말씀 블록 순서대로',fri:'녹음해서 올리기'};
function memPhrases(){return isEn()?MEM.en:MEM.ko;}
function memWords(){return memPhrases().join(' ').split(/\s+/);}
function memHint(w){var m=/[A-Za-z가-힣0-9]/.exec(w);return m?m[0]:w.charAt(0);}
function memWeekOf(d){return dkey(mondayOf(d||viewDate()));}
function memKey(code,d){return memWeekOf(d||(ui.mem&&ui.mem.date))+'-'+code;}
function memDone(code,d){return !!(S.memory&&S.memory[memKey(code,d)]);}
function memStars(d){return MEM_DAYS.filter(function(c){return memDone(c,d);}).length;}
function memShuffle(n,seed){var a=[];for(var i=0;i<n;i++)a.push(i);var s=seed||7;for(var j=n-1;j>0;j--){s=(s*9301+49297)%233280;var k=Math.floor(s/233280*(j+1));var x=a[j];a[j]=a[k];a[k]=x;}
 if(n>2&&a.every(function(v,i){return v===i;})){var y=a[0];a[0]=a[1];a[1]=y;}return a;}
/* Tuesday: every third word (starting with the 2nd) is a blank to fill */
function memBlanks(){var w=memWords(),b=[];for(var i=1;i<w.length;i+=3)b.push(i);return b;}
function memFresh(day){
 var w=memWords();
 if(day==='tue'){var bl=memBlanks();return {placed:{},bank:memShuffle(bl.length,11).map(function(k){return bl[k];}),sel:null};}
 if(day==='thu')return {n:0,bank:memShuffle(w.length,23),sel:null,miss:0};
 if(day==='wed')return {rev:{}};
 if(day==='fri')return {rec:'idle',phase:'show',peek:false,ms:0,err:'',list:null};
 return {playing:-1,wait:-1,waitMs:0,heard:false};
}
function memStarsRow(n,size){var h='';for(var i=0;i<5;i++)h+=star5(size||16,i<n?'#F8C548':'#E4DDD3');return '<span class="mstars" role="img" aria-label="'+t('암송 별 {n}개',{n:n})+'">'+h+'</span>';}

/* ---------- the page ---------- */
V.memory=function(){
 var m=ui.mem,day=m.day,st=m.st,n=memStars(),en=isEn();
 var tabs='';MEM_DAYS.forEach(function(c,i){var on=c===day,dn=memDone(c);var lk=!memDayOpen(c);tabs+='<button type="button" class="mtab'+(on?' on':'')+(lk?' locked':'')+'" data-a="memDay" data-v="'+c+'" aria-pressed="'+on+'"'+(lk?' aria-label="'+t('{d}, 그날 열려요',{d:dayFull(i+1)})+'"':'')+'><span>'+dayL(i+1)+'</span>'+(dn?star5(14,'#F8C548'):lk?lockI(13):'<i></i>')+'</button>';});
 var body='',w=memWords();
 if(day==='mon'){
  var ph='';memPhrases().forEach(function(p,i){ph+='<span class="mphr'+(st.playing===i?(st.wait===i?' on echo':' on'):'')+'">'+esc(p)+'</span>';});
  var echo=st.wait>=0?'<div class="mecho" role="status"><b>'+t('이제 따라 읽어요!')+'</b><div class="mcd"><i style="animation-duration:'+st.waitMs+'ms"></i></div><button type="button" class="ghost" data-a="memSkip" style="height:36px">'+t('다음 말씀')+'</button></div>':(st.playing>=0?'<div class="mecho listen" role="status"><b>'+t('잘 들어요')+'</b></div>':'');
  body='<div class="mhint">'+t('한 구절씩 듣고, 기다렸다가 소리 내어 따라 읽어요')+'</div><div class="mverse">'+ph+'</div>'+echo+
  '<div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn dark mbtn" data-a="memListen">'+(st.playing>=0?t('듣기 멈추기'):(st.heard?t('한 번 더 듣기'):t('들어 보기')))+'</button></div>'+
  '<button type="button" class="btn '+(st.heard||!('speechSynthesis' in window)?'orange':'off')+'" data-a="memFinish" data-v="mon">'+t('따라 읽었어요!')+'</button>';
 }else if(day==='tue'){
  var bl=memBlanks(),line='';w.forEach(function(x,i){
   if(bl.indexOf(i)<0)line+='<span class="mword">'+esc(x)+'</span>';
   else if(st.placed[i])line+='<span class="mword placed">'+esc(x)+'</span>';
   else line+='<button type="button" class="mslot" data-a="memSlot" data-v="'+i+'" data-drop="'+i+'" aria-label="'+t('빈칸')+'">&#12288;</button>';});
  var bank='';st.bank.forEach(function(i){bank+='<button type="button" class="mblk'+(st.sel===i?' sel':'')+(ui.memShake===i?' shake':'')+'" data-a="memPick" data-v="'+i+'">'+esc(w[i])+'</button>';});
  body='<div class="mhint">'+t('말씀 블록을 끌어서 빈칸에 넣어요')+'</div><div class="mverse">'+line+'</div><div class="mbank">'+(bank||'<span class="meta">'+t('잘했어요! 빈칸을 다 채웠어요')+'</span>')+'</div>';
 }else if(day==='wed'){
  var tiles='',nr=0;w.forEach(function(x,i){var r=!!st.rev[i];if(r)nr++;tiles+='<button type="button" class="mtile'+(r?' rev':'')+'" data-a="memReveal" data-v="'+i+'" aria-label="'+(r?esc(x):t('첫 글자 {c}, 눌러서 보기',{c:esc(memHint(x))}))+'">'+(r?esc(x):esc(memHint(x))+'<i>…</i>')+'</button>';});
  body='<div class="mhint">'+t('첫 글자를 보고 말씀을 외워 말해요. 생각이 안 나면 눌러서 확인해요')+'</div><div class="mverse">'+tiles+'</div>'+
  '<div class="between" style="align-items:center"><span class="meta">'+t('힌트 {n}개 봤어요',{n:nr})+'</span><button type="button" class="ghost" data-a="memHideAll" style="height:36px">'+t('다시 가리기')+'</button></div>'+
  '<button type="button" class="btn orange" data-a="memFinish" data-v="wed">'+t('다 외워 말했어요!')+'</button>';
 }else if(day==='thu'){
  var done=st.n>=w.length,ans='';for(var i=0;i<st.n;i++)ans+='<span class="mword placed">'+esc(w[i])+'</span>';
  if(!done)ans+='<span class="mslot next" data-drop="line" aria-hidden="true">&#12288;</span>';
  var bk='';st.bank.forEach(function(i){bk+='<button type="button" class="mblk'+(st.sel===i?' sel':'')+(ui.memShake===i?' shake':'')+'" data-a="memPick" data-v="'+i+'">'+esc(w[i])+'</button>';});
  body='<div class="mhint">'+t('말씀 블록을 처음부터 순서대로 끌어다 놓아요')+'</div><div class="mverse mline" data-drop="line">'+(ans||'')+'</div>'+
  (st.miss&&!done?'<div class="fb no">'+t('다음 말씀을 다시 생각해 볼까요?')+'</div>':'')+'<div class="mbank">'+(bk||'<span class="meta">'+t('순서대로 다 놓았어요!')+'</span>')+'</div>';
 }else{
  body=memRecBody(st);
 }
 var full=n===5;
 return '<div class="stack mempage"><div class="row">'+backBtn('memBack','',t('뒤로'),'')+'<div style="min-width:0"><h1 class="disp" style="font-size:24px">'+t('암송 연습')+'</h1><div class="meta">'+t('이번 주 암송 구절')+' · '+memRefText()+'</div></div></div>'+
 '<div class="mtop"><div class="between" style="align-items:center"><span class="chip" style="background:#FFFFFF;color:#5B4A9E">'+star4(12,'#9B8AE3')+t('보너스')+'</span>'+memStarsRow(n,18)+'</div>'+
 '<div class="mtabs" role="group" aria-label="'+t('요일')+'">'+tabs+'</div></div>'+
 (full?'<div class="row mfull">'+star5(34,'#F8C548')+'<div><div class="disp" style="font-size:19px">'+t('암송 별 5개를 다 모았어요!')+'</div><div style="font-size:13px;color:#5C4508">'+t('이번 주 말씀을 마음에 담았어요. 주일에 선생님께 외워 보여 드려요!')+'</div></div></div>':'')+
 '<section class="mcard"><div class="row" style="gap:8px"><span class="chip" style="background:#E1DBF8;color:#4F4290">'+dayFull(MEM_DAYS.indexOf(day)+1)+'</span><span style="font-size:14px;font-weight:700">'+t(MEM_ACT[day])+'</span>'+(memDone(day)?'<span class="donecheck">'+chk(13,3.6)+'</span>':'')+'</div>'+body+'</section></div>';
};
function memRefText(){return pk('memRef');}

/* ---------- Friday: record & upload ---------- */
var MemRec={wt:0,ft:0,rec:null,chunks:[],stream:null,blob:null,url:'',timer:0,t0:0,audio:null,playing:'',local:[]};
function memRecBody(st){
 var s=st.rec,w=memWords(),list=st.list;
 if(st.phase==='show'){
  return '<div class="mhint">'+t('잘 보고 외워요! 곧 말씀이 사라져요')+'</div><div class="mverse">'+w.map(function(x){return '<span class="mword">'+esc(x)+'</span>';}).join(' ')+'</div><div class="mcd"><i style="animation-duration:'+st.ms+'ms"></i></div><button type="button" class="btn orange" data-a="memFriHide" style="height:50px;font-size:17px">'+t('다 외웠어요!')+'</button>';
 }
 var h='<div class="mhint">'+t('말씀이 사라졌어요. 외운 말씀을 녹음해요!')+'</div>'+
 (st.peek||s!=='idle'?'':'<button type="button" class="ghost" data-a="memPeek" style="align-self:center;height:36px">'+t('한 번만 다시 보기')+'</button>');
 if(st.err)h+='<div class="ferr" role="alert">'+ico(MEM_INFO,18,'#9A4518')+'<span>'+st.err+'</span></div>'+(MEM_DEMO&&!memDone('fri')?'<button type="button" class="btn ghostbtn" data-a="memFinish" data-v="fri" style="height:48px;font-size:16px">'+t('시연: 녹음 없이 별 받기')+'</button>':'');
 if(s==='recording')h+='<div class="mrecwrap"><button type="button" class="mrec on" data-a="memRecStop" aria-label="'+t('녹음 멈추기')+'"><span class="msq"></span></button><div class="disp mtime" id="memtime">0:00</div><div class="meta">'+t('녹음하는 중… 다 말하면 눌러요')+'</div></div>';
 else if(s==='ready'||s==='uploading')h+='<div class="mrecwrap"><audio controls src="'+MemRec.url+'" style="width:100%"></audio><div class="row" style="gap:8px;width:100%"><button type="button" class="btn ghostbtn" data-a="memRecStart" style="height:50px;font-size:17px"'+(s==='uploading'?' disabled':'')+'>'+t('다시 녹음')+'</button><button type="button" class="btn orange" data-a="memUpload" style="height:50px;font-size:17px"'+(s==='uploading'?' disabled':'')+'>'+(s==='uploading'?t('올리는 중…'):t('올리기'))+'</button></div></div>';
 else h+='<div class="mrecwrap"><button type="button" class="mrec" data-a="memRecStart" aria-label="'+t('녹음 시작')+'">'+ico('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v4"/>',40,'#FFFFFF',2.4)+'</button><div class="disp" style="font-size:19px">'+(s==='done'?t('잘했어요! 녹음이 올라갔어요'):t('눌러서 녹음 시작'))+'</div></div>';
 if(MEM_DEMO)h+='<div class="meta" style="text-align:center">'+t('시연판에서는 녹음이 이 화면에만 잠시 남아요. 실제 앱에서는 아이 계정에 올라가요.')+'</div>';
 h+='<div class="mlist"><div style="font-size:13px;font-weight:700;color:#4F4290">'+t('내가 올린 녹음')+'</div>';
 if(list===null)h+='<div class="meta">'+t('불러오는 중…')+'</div>';
 else if(!list.length)h+='<div class="meta">'+t('아직 올린 녹음이 없어요')+'</div>';
 else list.forEach(function(r){var d=new Date(r.created_at),on=MemRec.playing===r.id;
  h+='<div class="mrow"><button type="button" class="icon-btn" data-a="memPlay" data-v="'+r.id+'" aria-label="'+(on?t('멈추기'):t('들어 보기'))+'" style="background:'+(on?'#6F9A47':'#F3F0EA')+'">'+(on?'<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="#FFFFFF"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.8l-10-6.5A1 1 0 0 0 8 5.5z" fill="#5E8C3E"/></svg>')+'</button>'+
  '<div style="flex:1;min-width:0"><div style="font-size:14px;font-weight:700">'+md(d)+' · '+(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0')+(d.getHours()<12?' AM':' PM')+'</div><div class="meta">'+Math.max(1,Math.round(r.size/1024))+' KB</div></div>'+
  '<button type="button" class="ghost" data-a="memDel" data-v="'+r.id+'" style="height:36px;font-size:13px">'+(ui.memDelArm===r.id?t('한 번 더 누르면 지워요'):t('지우기'))+'</button></div>';});
 return h+'</div>';
}
function memLoadList(){
 if(MEM_DEMO){ui.mem.st.list=MemRec.local.slice();return;}
 if(!Cloud.user()){ui.mem.st.list=[];return;}
 api('GET','/recordings').then(function(d){if(view!=='memory'||!ui.mem||ui.mem.day!=='fri')return;ui.mem.st.list=d._status===200?d.recordings.filter(function(r){return r.verse===MEM.id;}):[];keepRender();},function(){if(ui.mem&&ui.mem.st)ui.mem.st.list=[];keepRender();});
}
/* Friday: the verse is shown for a while (longer verse, longer time), then disappears and the recorder appears */
function memFriMs(){return Math.min(12000,Math.max(5000,3000+500*memWords().length));}
function memFriStart(){
 var st=ui.mem&&ui.mem.st;if(!st)return;clearTimeout(MemRec.ft);
 st.phase='show';st.ms=memFriMs();keepRender();
 MemRec.ft=setTimeout(function(){if(ui.mem&&ui.mem.st===st&&st.phase==='show'){st.phase='hide';keepRender();}},st.ms);
}
function memStopStream(){try{if(MemRec.stream)MemRec.stream.getTracks().forEach(function(tr){tr.stop();});}catch(e){}MemRec.stream=null;clearInterval(MemRec.timer);}
function memStopAll(){stopTTS();clearTimeout(MemRec.wt);clearTimeout(MemRec.ft);if(MemRec.rec&&MemRec.rec.state==='recording'){try{MemRec.rec.onstop=null;MemRec.rec.stop();}catch(e){}}memStopStream();if(MemRec.audio){try{MemRec.audio.pause();}catch(e){}}MemRec.playing='';}
function memPickMime(){var c=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return '';for(var i=0;i<c.length;i++)if(MediaRecorder.isTypeSupported(c[i]))return c[i];return '';}

/* ---------- Monday: read aloud phrase by phrase ---------- */
/* one word (or short text) read aloud when a child taps it; cancels whatever was being said */
function memSay(txt){
 if(!txt||!('speechSynthesis' in window))return;
 try{ttsToken++;window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(txt));u.lang=isEn()?'en-US':'ko-KR';u.rate=.85;
  var vs=window.speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0;});if(vs[0])u.voice=vs[0];
  window.speechSynthesis.speak(u);}catch(e){}
}
/* Monday: listen to a phrase, then a quiet gap (length follows the phrase) for the child to say it back */
function memWaitMs(p){var n=String(p).split(/\s+/).length;return Math.min(6000,Math.max(2500,1500+600*n));}
function memNextPhrase(i,tok){
 var st=ui.mem&&ui.mem.st;if(!st||tok!==ttsToken||view!=='memory')return;
 clearTimeout(MemRec.wt);st.wait=-1;memSpeak(i+1,tok);
}
function memSpeak(i,tok){
 var ph=memPhrases();
 if(tok!==ttsToken||!ui.mem||view!=='memory')return;
 if(i>=ph.length){ui.mem.st.playing=-1;ui.mem.st.wait=-1;ui.mem.st.heard=true;keepRender();return;}
 var st=ui.mem.st,u=new SpeechSynthesisUtterance(ph[i]);u.lang=isEn()?'en-US':'ko-KR';u.rate=.8;
 try{var vs=window.speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0;});if(vs[0])u.voice=vs[0];}catch(e){}
 var moved=false,next=function(){if(moved||tok!==ttsToken)return;moved=true;
  var ms=memWaitMs(ph[i]);st.wait=i;st.waitMs=ms;keepRender();
  MemRec.wt=setTimeout(function(){memNextPhrase(i,tok);},ms);};
 u.onend=next;
 /* some devices never fire 'end' (no voice installed, iOS quirks): move on anyway */
 setTimeout(function(){if(ui.mem&&ui.mem.st.playing===i&&tok===ttsToken)next();},1500+ph[i].length*(isEn()?90:260));
 u.onerror=function(){if(tok===ttsToken){ui.mem.st.playing=-1;ui.mem.st.wait=-1;ui.mem.st.heard=true;keepRender();}};
 st.wait=-1;st.playing=i;keepRender();window.speechSynthesis.speak(u);
}

function memComplete(code){
 memReturnSoon(code);
 if(memDone(code))return;
 if(!S.memory)S.memory={};
 S.memory[memKey(code)]=true;save();
 var n=memStars();
 if(!memAwardSticker(code))toast(n===5?t('암송 별 5개를 다 모았어요!'):t('암송 별을 받았어요! ({n}/5)',{n:n}));
}
/* practice opened from the day's QT: once that day's practice is finished, go back to the QT page so the child
   can press "오늘 묵상 완료!" (after a moment, so the star/sticker celebration is seen first) */
function memReturnSoon(code){
 var m=ui.mem;if(!m||m.from!=='quiz'||m.qCode!==code)return;
 setTimeout(function(){if(view!=='memory'||ui.mem!==m)return;MEM_ACTIONS.memBack('finish');},1800);
}
/* try a word block: Tuesday into blank slot `slot`; Thursday as the next word */
function memTry(bi,slot){
 var m=ui.mem,st=m.st,w=memWords();bi=+bi;
 if(m.day==='tue'){
  if(slot===undefined||slot===null)return;slot=+slot;
  if(w[bi]===w[slot]&&!st.placed[slot]){
   st.placed[slot]=true;st.bank=st.bank.filter(function(i){return i!==bi;});
   st.sel=null;keepRender();
   if(memBlanks().every(function(i){return st.placed[i];})){memComplete('tue');keepRender();}
  }else memShake(bi);
 }else if(m.day==='thu'){
  if(w[bi]===w[st.n]){st.bank=st.bank.filter(function(i){return i!==bi;});st.n++;st.miss=0;st.sel=null;keepRender();if(st.n>=w.length){memComplete('thu');keepRender();}}
  else{st.miss++;memShake(bi);}
 }
}
function memShake(bi){ui.memShake=+bi;ui.mem.st.sel=null;keepRender();setTimeout(function(){if(ui.memShake===+bi){ui.memShake=null;keepRender();}},450);}

/* ---------- drag blocks with finger, pencil or mouse (tap works too) ---------- */
var MemDrag=null;
document.addEventListener('pointerdown',function(e){
 var b=e.target.closest&&e.target.closest('.mblk');if(!b||view!=='memory'||e.button>0)return;
 MemDrag={el:b,v:b.getAttribute('data-v'),x:e.clientX,y:e.clientY,moved:false,ghost:null,id:e.pointerId};
});
document.addEventListener('pointermove',function(e){
 var d=MemDrag;if(!d||e.pointerId!==d.id)return;
 if(!d.moved&&Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y)<8)return;
 e.preventDefault();
 if(!d.moved){d.moved=true;var r=d.el.getBoundingClientRect();d.dx=d.x-r.left;d.dy=d.y-r.top;d.ghost=d.el.cloneNode(true);d.ghost.classList.add('ghost');d.ghost.style.width=r.width+'px';document.body.appendChild(d.ghost);d.el.classList.add('lifted');memSay(memWords()[+d.v]);}
 d.ghost.style.left=(e.clientX-d.dx)+'px';d.ghost.style.top=(e.clientY-d.dy)+'px';
 var over=memDropAt(e.clientX,e.clientY);[].forEach.call(document.querySelectorAll('.dropover'),function(x){if(x!==over)x.classList.remove('dropover');});if(over)over.classList.add('dropover');
},{passive:false});
function memDropAt(x,y){var g=MemDrag&&MemDrag.ghost;if(g)g.style.display='none';var el=document.elementFromPoint(x,y);if(g)g.style.display='';return el&&el.closest?el.closest('[data-drop]'):null;}
function memDragEnd(e){
 var d=MemDrag;if(!d||(e.pointerId!==undefined&&e.pointerId!==d.id))return;MemDrag=null;
 if(!d.moved)return;                                  // a tap: the click handler takes it
 var over=e.type==='pointerup'?memDropAt(e.clientX,e.clientY):null;
 if(d.ghost)d.ghost.remove();d.el.classList.remove('lifted');
 [].forEach.call(document.querySelectorAll('.dropover'),function(x){x.classList.remove('dropover');});
 ui.memNoClick=true;setTimeout(function(){ui.memNoClick=false;},0);   // skip only the click that ends this drag
 if(over){var to=over.getAttribute('data-drop');memTry(d.v,to==='line'?null:to);}
}
document.addEventListener('pointerup',memDragEnd);
document.addEventListener('pointercancel',memDragEnd);

var MEM_ACTIONS={
 memOpen:function(v){
  var fromQuiz=view==='quiz',d=fromQuiz?qDay():viewDate(),wd=d.getDay();
  var day=v&&MEM_DAYS.indexOf(v)>=0?v:(wd>=1&&wd<=5?CODE[wd]:(MEM_DAYS.filter(function(c){return !memDone(c,d);})[0]||'fri'));
  if(!adminPreview()&&keyDate(memWeekOf(d)+'-'+day)>today())day=MEM_DAYS[today().getDay()-1]||'mon';
  ui.mem={day:day,date:d,from:fromQuiz?'quiz':view,qDate:ui.qDate,qCode:fromQuiz?day:null,st:memFresh(day)};
  stopTTS();view='memory';window.scrollTo(0,0);render();if(day==='fri'){memLoadList();memFriStart();}
 },
 memBack:function(v){
  memStopAll();var m=ui.mem||{};ui.mem=null;
  if(m.from==='quiz'){ui.qDate=m.qDate||null;view='quiz';window.scrollTo(0,0);render();
   if(v==='finish'){var qb=document.getElementById('qbtn'),bt=qb&&qb.querySelector('.btn');if(qb)qb.scrollIntoView({block:'center'});
    if(bt&&!ui.q.shown&&qState().n===qState().total){bt.classList.add('nudge');toast(t('암송 연습 완료! 이제 ‘오늘 묵상 완료!’를 눌러요'));}
    else if(!ui.q.shown)toast(t('암송 연습 완료! 남은 문제를 풀고 묵상을 마쳐요'));}
   else{var c=document.getElementById('memcard');if(c)c.scrollIntoView({block:'center'});}}
  else go(m.from&&V[m.from]?m.from:'home');
 },
 memDay:function(v){if(!memDayOpen(v)){toast(t('아직 열리지 않았어요. 그날 만나요!'));return;}memStopAll();ui.mem.day=v;ui.mem.st=memFresh(v);ui.memDelArm='';keepRender();if(v==='fri'){memLoadList();memFriStart();}},
 memSkip:function(){var st=ui.mem&&ui.mem.st;if(!st||st.wait<0)return;memNextPhrase(st.wait,ttsToken);},
 memListen:function(){
  var st=ui.mem.st;
  if(st.playing>=0){stopTTS();clearTimeout(MemRec.wt);st.playing=-1;st.wait=-1;keepRender();return;}
  if(!('speechSynthesis' in window)){st.heard=true;toast(t('이 기기에서는 소리로 읽기를 지원하지 않아요'));keepRender();return;}
  stopTTS();memSpeak(0,ttsToken);
 },
 memFinish:function(v){if(v==='mon'&&!ui.mem.st.heard&&('speechSynthesis' in window)){toast(t('먼저 말씀을 들어 봐요'));return;}stopTTS();ui.mem.st.playing=-1;memComplete(v);keepRender();},
 memPick:function(v){
  if(ui.memNoClick)return;
  var m=ui.mem;memSay(memWords()[+v]);if(m.day==='thu'){memTry(v);return;}
  m.st.sel=m.st.sel===+v?null:+v;keepRender();
  if(m.st.sel!==null){var open=memBlanks().filter(function(i){return !m.st.placed[i];});if(open.length===1)memTry(v,open[0]);}
 },
 memSlot:function(v){var st=ui.mem.st;if(st.sel===null){toast(t('아래 말씀 블록을 먼저 골라요'));return;}memTry(st.sel,v);},
 memReveal:function(v){var st=ui.mem.st;st.rev[+v]=true;memSay(memWords()[+v]);keepRender();},
 memHideAll:function(){ui.mem.st.rev={};keepRender();},
 memFriHide:function(){var st=ui.mem.st;clearTimeout(MemRec.ft);st.phase='hide';keepRender();},
 memPeek:function(){var st=ui.mem.st;st.peek=true;memFriStart();},
 memRecStart:function(){
  var st=ui.mem.st;st.err='';
  if(MemRec.audio){try{MemRec.audio.pause();}catch(e){}MemRec.playing='';}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){st.err=t('이 기기에서는 녹음할 수 없어요. 마이크가 있는 다른 기기에서 해 보세요');keepRender();return;}
  navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(stream){
   if(view!=='memory'){stream.getTracks().forEach(function(tr){tr.stop();});return;}
   MemRec.stream=stream;MemRec.chunks=[];var mt=memPickMime();
   try{MemRec.rec=new MediaRecorder(stream,mt?{mimeType:mt,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000});}catch(e){MemRec.rec=new MediaRecorder(stream);}
   MemRec.rec.ondataavailable=function(ev){if(ev.data&&ev.data.size)MemRec.chunks.push(ev.data);};
   MemRec.rec.onstop=function(){memStopStream();var type=(MemRec.rec.mimeType||mt||'audio/webm').split(';')[0];MemRec.blob=new Blob(MemRec.chunks,{type:type});if(MemRec.url)URL.revokeObjectURL(MemRec.url);MemRec.url=URL.createObjectURL(MemRec.blob);if(ui.mem&&ui.mem.day==='fri'){ui.mem.st.rec='ready';keepRender();}};
   MemRec.rec.start(250);MemRec.t0=Date.now();st.rec='recording';keepRender();
   MemRec.timer=setInterval(function(){var s=Math.floor((Date.now()-MemRec.t0)/1000),el=document.getElementById('memtime');if(el)el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=90)MEM_ACTIONS.memRecStop();},250);
  },function(e){st.err=e&&e.name==='NotAllowedError'?t('마이크를 쓸 수 있게 허락해 주세요 (브라우저 설정)'):t('이 기기에서는 녹음할 수 없어요. 마이크가 있는 다른 기기에서 해 보세요');keepRender();});
 },
 memRecStop:function(){if(MemRec.rec&&MemRec.rec.state==='recording'){try{MemRec.rec.stop();}catch(e){}}clearInterval(MemRec.timer);},
 memUpload:function(){
  var st=ui.mem.st,b=MemRec.blob;if(!b)return;
  if(MEM_DEMO){MemRec.local.unshift({id:'d'+Date.now(),created_at:Date.now(),size:b.size,url:MemRec.url});MemRec.local.slice(5).forEach(function(r){URL.revokeObjectURL(r.url);});MemRec.local=MemRec.local.slice(0,5);MemRec.blob=null;MemRec.url='';st.rec='done';memComplete('fri');memLoadList();keepRender();return;}
  if(!Cloud.user()){st.err=t('다시 로그인해 주세요');keepRender();return;}
  st.rec='uploading';st.err='';keepRender();
  fetch('/api/recordings?verse='+MEM.id+'&week='+memWeekOf(ui.mem.date),{method:'POST',credentials:'same-origin',headers:{'Content-Type':b.type||'audio/webm','X-IAM-Client':'1'},body:b})
  .then(function(r){return r.json().catch(function(){return {};}).then(function(d){d._status=r.status;return d;});})
  .then(function(d){
   if(!ui.mem||ui.mem.day!=='fri')return;
   if(d._status===201){st.rec='done';MemRec.blob=null;if(MemRec.url){URL.revokeObjectURL(MemRec.url);MemRec.url='';}memComplete('fri');memLoadList();keepRender();}
   else{st.rec='ready';st.err=d._status===401?t('다시 로그인해 주세요'):d.error==='audio_invalid'?t('녹음 파일을 올릴 수 없어요. 다시 녹음해 볼까요?'):d.error==='rate_limited'?t('조금 뒤에 다시 올려 주세요'):t('잠시 문제가 생겼어요. 조금 뒤에 다시 해 보세요');keepRender();}
  },function(){st.rec='ready';st.err=t('인터넷 연결을 확인하고 다시 올려 주세요');keepRender();});
 },
 memPlay:function(id){
  if(!MemRec.audio){MemRec.audio=new Audio();MemRec.audio.onended=function(){MemRec.playing='';keepRender();};}
  var a=MemRec.audio;if(MemRec.playing===id){a.pause();MemRec.playing='';keepRender();return;}
  a.pause();MemRec.playing=id;keepRender();
  if(MEM_DEMO){var lr=MemRec.local.filter(function(r){return r.id===id;})[0];if(lr){a.src=lr.url;a.play().catch(function(){MemRec.playing='';keepRender();});}return;}
  fetch('/api/recordings/'+id,{credentials:'same-origin',headers:{'X-IAM-Client':'1'}}).then(function(r){if(!r.ok)throw 0;return r.blob();}).then(function(bl){if(MemRec.playing!==id)return;if(a._u)URL.revokeObjectURL(a._u);a._u=URL.createObjectURL(bl);a.src=a._u;return a.play();}).catch(function(){MemRec.playing='';toast(t('이 기기에서는 이 녹음을 재생할 수 없어요'));keepRender();});
 },
 memDel:function(id){
  if(ui.memDelArm!==id){ui.memDelArm=id;keepRender();return;}
  ui.memDelArm='';if(MemRec.playing===id&&MemRec.audio){MemRec.audio.pause();MemRec.playing='';}
  if(MEM_DEMO){MemRec.local=MemRec.local.filter(function(r){if(r.id===id)URL.revokeObjectURL(r.url);return r.id!==id;});toast(t('녹음을 지웠어요'));memLoadList();keepRender();return;}
  api('DELETE','/recordings/'+id).then(function(d){if(d._status===200)toast(t('녹음을 지웠어요'));memLoadList();},function(){toast(t('인터넷 연결을 확인하고 다시 해 보세요'));});
 }
};

/* bonus card at the end of each day's QT, and the stars + button on Home */
/* optional activity box a day's lesson can carry (L.activity): shown above the questions */
function actCard(L){var c=L&&L.activity;if(!c)return '';
 return '<section id="actcard" style="border-radius:20px;padding:14px 16px;background:#E3ECF2;border:2px solid #BFD3E0;display:flex;flex-direction:column;gap:6px"><div style="font-size:12px;font-weight:700;color:#35607A">'+(isEn()?c.en:c.title)+'</div><p style="font-size:16px;line-height:1.55;margin:0;color:#2E4756">'+(isEn()?c.enText:c.ko)+'</p></section>';}
/* optional "faith confession" a day's lesson can carry (L.confess): shown after the questions */
function confCard(L){var c=L&&L.confess;if(!c)return '';var ls=isEn()?c.enLines:c.ko;
 return '<section id="confcard" style="border-radius:24px;padding:18px 16px;background:#FDE8E4;border:2px dashed #F2A79E;display:flex;flex-direction:column;gap:10px"><div class="row" style="gap:10px;align-items:center"><span class="icon-btn" style="width:42px;height:42px;background:#FFFFFF">'+qIcon('heart')+'</span><div><div style="font-size:12px;font-weight:700;color:#8A3A33">'+(isEn()?c.en:c.title)+'</div>'+(c.head?'<div class="disp" style="font-size:16px;color:#4A2A26">'+(isEn()?c.headEn:c.head)+'</div>':'')+'</div></div>'+ls.map(function(x){return '<p class="disp" style="font-size:18px;line-height:1.6;margin:0;color:#4A2A26">'+x+'</p>';}).join('')+'</section>';}
/* answer-time extra: "Let's learn more!" / expected answers under a question (q.more = {title, ps:[…]}) */
function moreBox(m){if(!m)return '';return '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(0,0,0,.18);font-weight:400"><b style="display:block;font-size:12px;margin-bottom:4px;color:#5B4A9E">'+m.title+'</b>'+m.ps.map(function(p){return '<p style="margin:0 0 4px;font-size:14px;line-height:1.6;color:#3A332E">'+(m.ps.length>1?'• ':'')+p+'</p>';}).join('')+'</div>';}
/* "What we discovered today" summary a day's lesson can carry (L.found): shown after the questions */
function foundCard(L){var c=L&&L.found;if(!c)return '';
 return '<section id="foundcard" style="border-radius:22px;padding:16px;background:#E8F2E4;border:2px solid #C5DDB9;display:flex;flex-direction:column;gap:6px"><div class="row" style="gap:8px;align-items:center">'+star4(16,'#6F9A47')+'<span style="font-size:12px;font-weight:700;color:#2F5A2A">'+(isEn()?c.en:c.title)+'</span></div><p style="font-size:16px;line-height:1.65;margin:0;color:#2B3F26">'+(isEn()?c.enText:c.ko)+'</p></section>';}
/* a short prayer a day's lesson can carry (L.pray): shown after the confession */
function prayCard(L){var c=L&&L.pray;if(!c)return '';var ls=isEn()?c.enLines:c.ko;
 return '<section id="praycard" style="border-radius:24px;padding:18px 16px;background:#E9E5FA;border:2px solid #C9C0F0;display:flex;flex-direction:column;gap:4px"><div style="font-size:12px;font-weight:700;color:#4F4290;margin-bottom:4px">'+(isEn()?c.en:c.title)+'</div>'+ls.map(function(x){return '<p class="disp" style="font-size:17px;line-height:1.6;margin:0;color:#2E2755">'+x+'</p>';}).join('')+'</section>';}
function memQuizCard(){
 var d=qDay(),wd=d.getDay(),code=wd>=1&&wd<=5?CODE[wd]:'fri',dn=memDone(code,d);
 return '<section class="mqcard" id="memcard"><div class="row" style="gap:10px"><span class="icon-btn" style="width:42px;height:42px;background:#FFFFFF">'+star4(22,'#9B8AE3')+'</span><div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700;color:#5B4A9E">'+t('마지막 단계')+' · '+t('오늘의 암송 연습')+'</div><div class="disp" style="font-size:18px;line-height:1.3">'+t(MEM_ACT[code])+'</div></div>'+memStarsRow(memStars(d),14)+'</div>'+
 '<button type="button" class="btn '+(dn?'ghostbtn':'dark')+'" data-a="memOpen" data-v="'+code+'" style="height:48px;font-size:17px">'+(dn?t('한 번 더 연습하기'):t('암송 연습하기'))+'</button></section>';
}
function memHomeRow(){var n=memStars(viewDate());return '<div class="between" style="align-items:center;margin-top:12px;gap:10px">'+memStarsRow(n,18)+'<button type="button" class="chip" data-a="memOpen" style="border:0;background:#4A2C25;color:#FFFFFF;padding:9px 14px;font-size:13px">'+star4(12,'#F8C548')+t('암송 연습하기')+'</button></div>';}


function balloon(c){return '<svg width="40" height="64" viewBox="0 0 40 64"><ellipse cx="20" cy="20" rx="16" ry="19" fill="'+c+'"/><path d="M17 38h6l-3 4z" fill="'+c+'"/><path d="M20 42q-5 9 2 20" fill="none" stroke="#FFFFFF" stroke-width="1.5"/><ellipse cx="14" cy="13" rx="4" ry="6" fill="#FFFFFF" opacity=".45"/></svg>';}
function burstSvg(n,c){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 80 80"><g stroke="'+c+'" stroke-width="4" stroke-linecap="round"><path d="M40 26V8M40 54v18M26 40H8M54 40h18M30 30 17 17M50 30l13-13M30 50 17 63M50 50l13 13"/></g><circle cx="40" cy="40" r="6" fill="'+c+'"/></svg>';}
function confetti(){var cs=['#F8C548','#F2A79E','#A9C66F','#B7A8EE','#9CCBE8'],h='';for(var i=0;i<9;i++){var sq=i%2===0;h+='<span style="position:absolute;left:'+(5+i*11)+'%;top:0;width:'+(sq?10:9)+'px;height:'+(sq?14:9)+'px;border-radius:'+(sq?3:5)+'px;background:'+cs[i%5]+';animation:fall '+(2.6+(i%4)*.3)+'s linear '+(i*.25)+'s infinite"></span>';}return h;}
function fx(day){
 if(day==='mon'){var c=['#F2A79E','#F8C548','#B7A8EE','#A9C66F','#9CCBE8'],h='';c.forEach(function(x,i){h+='<span style="position:absolute;left:'+(6+i*19)+'%;bottom:-90px;animation:rise '+(5.5+i*.4)+'s linear '+(i*.5)+'s infinite">'+balloon(x)+'</span>';});return h;}
 if(day==='tue')return '<span style="position:absolute;left:6%;top:9%;animation:burst 1.8s ease-out infinite">'+burstSvg(90,'#F8C548')+'</span><span style="position:absolute;right:7%;top:15%;animation:burst 1.8s ease-out .6s infinite">'+burstSvg(76,'#F2A79E')+'</span><span style="position:absolute;left:10%;bottom:15%;animation:burst 1.8s ease-out 1.1s infinite">'+burstSvg(70,'#B7A8EE')+'</span><span style="position:absolute;right:12%;bottom:10%;animation:burst 1.8s ease-out .3s infinite">'+burstSvg(84,'#A9C66F')+'</span>';
 if(day==='wed')return '<span style="position:absolute;right:-20px;top:8%;animation:shoot 2.6s ease-in infinite"><svg width="90" height="30" viewBox="0 0 90 30"><path d="M10 20 84 4" stroke="#FFF1C9" stroke-width="3" stroke-linecap="round"/><path d="m10 10 2.4 7.6L20 20l-7.6 2.4L10 30l-2.4-7.6L0 20l7.6-2.4z" fill="#F8C548"/></svg></span>'+star4(26,'#F8C548','position:absolute;left:8%;top:14%;animation:twinkle 1.4s ease-in-out infinite')+star4(18,'#FFFFFF','position:absolute;left:24%;top:7%;animation:twinkle 1.8s ease-in-out .4s infinite')+star4(22,'#B7A8EE','position:absolute;right:10%;top:22%;animation:twinkle 1.6s ease-in-out .8s infinite')+star4(20,'#FFFFFF','position:absolute;left:12%;bottom:18%;animation:twinkle 1.5s ease-in-out .2s infinite')+star4(28,'#F8C548','position:absolute;right:15%;bottom:12%;animation:twinkle 1.9s ease-in-out .6s infinite')+star4(16,'#F2A79E','position:absolute;left:45%;bottom:6%;animation:twinkle 1.3s ease-in-out 1s infinite');
 if(day==='thu'){var p=[['4%','bottom:4%',70,'#F2A79E'],['28%','bottom:1%',56,'#B7A8EE'],['60%','bottom:3%',64,'#F8C548'],['80%','bottom:7%',72,'#9CCBE8'],['10%','top:8%',48,'#A9C66F']],h2='';p.forEach(function(f,i){h2+='<span style="position:absolute;left:'+f[0]+';'+f[1]+';transform-origin:50% 100%;animation:bloom .9s ease-out '+(i*.25)+'s both">'+flower(f[2],f[3],'#FCD866',false)+'</span>';});return h2;}
 return confetti();
}
function celArt(day){
 if(day==='mon')return '<svg width="120" height="110" viewBox="0 0 120 110" aria-hidden="true" style="animation:float 2.4s ease-in-out infinite"><path d="M60 104 36 58M60 104l24-46M60 104V50" stroke="#CBBFB3" stroke-width="1.6" fill="none"/><ellipse cx="34" cy="38" rx="20" ry="24" fill="#F2A79E"/><ellipse cx="86" cy="38" rx="20" ry="24" fill="#B7A8EE"/><ellipse cx="60" cy="28" rx="22" ry="26" fill="#F8C548"/><ellipse cx="52" cy="18" rx="5" ry="8" fill="#FFFFFF" opacity=".5"/><circle cx="53" cy="28" r="2.4" fill="#3A2620"/><circle cx="67" cy="28" r="2.4" fill="#3A2620"/><path d="M54 35q6 6 12 0" fill="none" stroke="#3A2620" stroke-width="2.2" stroke-linecap="round"/><circle cx="48" cy="34" r="3" fill="#F2994A" opacity=".7"/><circle cx="72" cy="34" r="3" fill="#F2994A" opacity=".7"/></svg>';
 if(day==='tue')return '<svg width="120" height="110" viewBox="0 0 120 110" aria-hidden="true"><g stroke="#F8C548" stroke-width="5" stroke-linecap="round"><path d="M60 30V8M60 80v22M34 55H12M86 55h22M42 37 27 22M78 37l15-15M42 73 27 88M78 73l15 15"/></g><circle cx="60" cy="55" r="20" fill="#F28C3A"/><circle cx="53" cy="52" r="2.4" fill="#3A2620"/><circle cx="67" cy="52" r="2.4" fill="#3A2620"/><path d="M53 60h14a7 7 0 0 1-14 0z" fill="#5A2E22"/><circle cx="47" cy="59" r="3" fill="#F7A39A"/><circle cx="73" cy="59" r="3" fill="#F7A39A"/></svg>';
 if(day==='wed')return '<svg width="110" height="110" viewBox="0 0 48 48" aria-hidden="true" style="animation:sway 2s ease-in-out infinite"><path d="m24 3 6.2 12.6 13.9 2-10 9.8 2.4 13.8L24 34.7l-12.5 6.5 2.4-13.8-10-9.8 13.9-2z" fill="#F8C548" stroke="#E0A82E" stroke-width="1.2" stroke-linejoin="round"/><circle cx="20" cy="23" r="1.6" fill="#3A2620"/><circle cx="28" cy="23" r="1.6" fill="#3A2620"/><path d="M20.5 27.5q3.5 3.2 7 0" fill="none" stroke="#3A2620" stroke-width="1.5" stroke-linecap="round"/><circle cx="17" cy="26.5" r="1.8" fill="#F2994A" opacity=".7"/><circle cx="31" cy="26.5" r="1.8" fill="#F2994A" opacity=".7"/></svg>';
 if(day==='thu')return '<span style="display:block;transform-origin:50% 100%;animation:bloom .8s ease-out both">'+flower(110)+'</span>';
 return '<svg width="140" height="96" viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="8" stroke-dasharray="170" style="animation:draw 1.4s ease-out both"><path d="M10 72a50 50 0 0 1 100 0" stroke="#F2A79E"/><path d="M20 72a40 40 0 0 1 80 0" stroke="#F8C548"/><path d="M30 72a30 30 0 0 1 60 0" stroke="#A9C66F"/><path d="M40 72a20 20 0 0 1 40 0" stroke="#B7A8EE"/></g><ellipse cx="14" cy="72" rx="14" ry="7" fill="#EDE7DE"/><ellipse cx="106" cy="72" rx="14" ry="7" fill="#EDE7DE"/><circle cx="60" cy="60" r="10" fill="#F28C3A"/><circle cx="56.5" cy="58.5" r="1.4" fill="#3A2620"/><circle cx="63.5" cy="58.5" r="1.4" fill="#3A2620"/><path d="M56.5 62.5q3.5 3 7 0" fill="none" stroke="#3A2620" stroke-width="1.4" stroke-linecap="round"/></svg>';
}
function layerOv(){
 var h='';
 if(ui.cel){var c=celL(ui.cel),dp='';['mon','tue','wed','thu','fri'].forEach(function(d,i){dp+='<button type="button" class="'+(ui.cel===d?'on':'')+'" data-a="celDay" data-v="'+d+'" aria-label="'+t('{d} 축하 미리 보기',{d:dayFull(i+1)})+'">'+dayL(i+1)+'</button>';});
  h+='<div class="overlay"><div class="fx" aria-hidden="true">'+fx(ui.cel)+'</div><div class="dialog" role="dialog" aria-modal="true" aria-label="'+c.title+'"><span class="chip" style="background:'+c.bg+';color:'+c.fg+'">'+c.chip+'</span><div style="height:112px;display:flex;align-items:center;justify-content:center">'+celArt(ui.cel)+'</div><h2 class="disp" style="font-size:27px;line-height:1.25">'+c.title+'</h2><div style="font-size:15px;line-height:1.6;color:#4A3730">'+c.msg+'</div>'+celThanks()+'<button type="button" class="btn dark" data-a="celCal" style="margin-top:10px;height:54px;font-size:19px">'+t('내 큐티 기록 보기')+''+arrow()+'</button><button type="button" class="ghost" data-a="celClose">'+t('문제 다시 보기')+'</button></div></div>';}
 else if(ui.reward&&view==='profile'){var r=reward(),rt='';r.items.forEach(function(id){rt+='<span style="width:46px;height:46px;border-radius:15px;background:#F3F0EA;display:flex;align-items:center;justify-content:center">'+itemThumb(slotOfItem(id)||'shirt',id,36)+'</span>';});
  h+='<div class="overlay"><div class="fx" aria-hidden="true">'+confetti()+'</div><div class="dialog" role="dialog" aria-modal="true" aria-label="'+t('이번 주 큐티 완료')+'"><div style="position:relative;width:120px;height:104px">'+star4(22,'#F8C548','position:absolute;left:0;top:8px;animation:twinkle 1.6s ease-in-out infinite')+star4(16,'#B7A8EE','position:absolute;right:2px;top:0;animation:twinkle 1.9s ease-in-out .4s infinite')+star4(18,'#F2A79E','position:absolute;right:8px;bottom:6px;animation:twinkle 1.7s ease-in-out .8s infinite')+'<span style="position:absolute;left:12px;top:4px">'+flower(96)+'</span></div><h2 class="disp" style="font-size:30px">'+t('해냈어요!')+'</h2><div style="font-size:15px;line-height:1.6;color:#4A3730">'+t('이번 주 큐티를 5일 모두 마쳤어요!')+'<br>'+t('아바타에게 새 티셔츠를 골라 주세요!')+'</div><div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;justify-content:center">'+rt+'</div><button type="button" class="btn dark" data-a="rewardGo" style="margin-top:8px;height:54px;font-size:19px">'+t('티셔츠 고르러 가기')+'</button><button type="button" class="ghost" data-a="rewardClose">'+t('나중에 고를게요')+'</button></div></div>';}
 if(ui.verse)h+=versePop();
 return h;
}
/* typing in the thank-you box changes the markup a little; that is not a reason to rebuild (and lose the keyboard) */
function ovKey(h){return h.replace(/(<textarea id="celta"[^>]*>)[^<]*/,'$1').replace(/class="ntxt( can)?"/,'class="ntxt"').replace(/(data-a="celThank"[^>]*?)( hidden)?>/,'$1>');}
/* the dialog is only rebuilt when it really changed, so a toast coming and going never replays its pop-in */
function renderLayer(){
 var ov=layerOv(),lay=document.getElementById('layer'),o=lay.querySelector('#ov'),tt=lay.querySelector('#tst');
 if(!o||!tt){lay.innerHTML='<div id="ov"></div><div id="tst"></div>';o=lay.querySelector('#ov');tt=lay.querySelector('#tst');ui._ov=null;}
 var key=ovKey(ov);
 if(ui._ov!==key){o.innerHTML=ov;ui._ov=key;}
 tt.innerHTML=ui.toast?'<div class="toast" role="status">'+ui.toast+'</div>':'';
 document.body.style.overflow=(ui.verse||ui.cel||(ui.reward&&view==='profile')||(typeof Ink!=='undefined'&&Ink&&Ink.isOpen()))?'hidden':'';
}

/* ===================== Weekly lesson packs (#31, #32, ...) =====================
   Each workbook week is one pack: lessons (Mon–Fri questions), Bible passage, memory verse, storybook, parent guide.
   The pack for a date is the newest pack whose Monday is on or before that date, so a new week starts by itself on Monday.
   usePack(P) points the shared names (VERSES, LESSONS, PG, BOOK, MEM ...) at one week before a screen is drawn.
   Older packs stay in WEEKS, so last week's QT, storybook and parent guide can still be opened (Home: ‹ 지난 주).
   A new week = one more pack object below + its cover picture in BOOK_ART. */
var BKN={col:['골로새서','Colossians'],phm:['빌레몬서','Philemon'],gal:['갈라디아서','Galatians'],'1co':['고린도전서','1 Corinthians'],heb:['히브리서','Hebrews'],gen:['창세기','Genesis'],jas:['야고보서','James'],jos:['여호수아','Joshua'],'1pe':['베드로전서','1 Peter'],'2pe':['베드로후서','2 Peter'],jhn:['요한복음','John']};
var BK_KO={'골로새서':'col','골':'col','빌레몬서':'phm','몬':'phm','갈라디아서':'gal','갈':'gal','고린도전서':'1co','고전':'1co','히브리서':'heb','히':'heb','창세기':'gen','창':'gen','야고보서':'jas','약':'jas','여호수아':'jos','베드로전서':'1pe','벧전':'1pe','베드로후서':'2pe','벧후':'2pe','요한복음':'jhn'};
var BK_EN={'Colossians':'col','Col':'col','Philemon':'phm','Phlm':'phm','Galatians':'gal','Gal':'gal','1 Corinthians':'1co','1 Cor':'1co','Hebrews':'heb','Heb':'heb','Genesis':'gen','Gen':'gen','James':'jas','Jas':'jas','Joshua':'jos','Josh':'jos','1 Peter':'1pe','1 Pet':'1pe','2 Peter':'2pe','2 Pet':'2pe','John':'jhn'};
function vmap(list){var o={};list.forEach(function(v){o[v[0]]=[v[1],v[2]];});return o;}

var PACK31={no:31,start:new Date(2026,9,19),code:'col',
 title:'예수님이 누구신지 바로 알아야 해요!',titleEn:"Let's Know Who Jesus Really Is!",
 ref:'골로새서 1:13-20',refEn:'Colossians 1:13–20',
 memRef:'골로새서 1:15',memRefEn:'Colossians 1:15',mem:VERSES[2][1],memEn:VERSES[2][2],
 verses:VERSES,lessons:LESSONS,lessonsEn:LESSONS_EN,pg:PG,pgEn:PG_EN,book:BOOK,memo:MEM,
 bible:{col:{1:vmap(VERSES),2:BIBLE_MORE[2],3:BIBLE_MORE[3]}}};

/* ---------- #32 · 빌레몬서 1:10-18 · 사랑받는 형제 (2026.10.26–11.1) ----------
   개역개정 and ESV text checked against the Korean Bible Society (bskorea.or.kr) and esv.org / bibleserver (ESV). */
var VERSES32=[
 [10,'갇힌 중에서 낳은 아들 오네시모를 위하여 네게 간구하노라','I appeal to you for my child, Onesimus, whose father I became in my imprisonment.'],
 [11,'그가 전에는 네게 무익하였으나 이제는 나와 네게 유익하므로','(Formerly he was useless to you, but now he is indeed useful to you and to me.)'],
 [12,'네게 그를 돌려 보내노니 그는 내 심복이라','I am sending him back to you, sending my very heart.'],
 [13,'그를 내게 머물러 있게 하여 내 복음을 위하여 갇힌 중에서 네 대신 나를 섬기게 하고자 하나','I would have been glad to keep him with me, in order that he might serve me on your behalf during my imprisonment for the gospel,'],
 [14,'다만 네 승낙이 없이는 내가 아무 것도 하기를 원하지 아니하노니 이는 너의 선한 일이 억지 같이 되지 아니하고 자의로 되게 하려 함이라','but I preferred to do nothing without your consent in order that your goodness might not be by compulsion but of your own accord.'],
 [15,'아마 그가 잠시 떠나게 된 것은 너로 하여금 그를 영원히 두게 함이리니','For this perhaps is why he was parted from you for a while, that you might have him back forever,'],
 [16,'이 후로는 종과 같이 대하지 아니하고 종 이상으로 곧 사랑 받는 형제로 둘 자라 내게 특별히 그러하거든 하물며 육신과 주 안에서 상관된 네게랴','no longer as a bondservant but more than a bondservant, as a beloved brother—especially to me, but how much more to you, both in the flesh and in the Lord.',1],
 [17,'그러므로 네가 나를 동역자로 알진대 그를 영접하기를 내게 하듯 하고','So if you consider me your partner, receive him as you would receive me.'],
 [18,'그가 만일 네게 불의를 하였거나 네게 빚진 것이 있으면 그것을 내 앞으로 계산하라','If he has wronged you at all, or owes you anything, charge that to my account.']
];
var BIBLE32={
 phm:{1:Object.assign(vmap(VERSES32),{
  8:['이러므로 내가 그리스도 안에서 아주 담대하게 네게 마땅한 일로 명할 수도 있으나','Accordingly, though I am bold enough in Christ to command you to do what is required,'],
  9:['도리어 사랑으로써 간구하노라 나이가 많은 나 바울은 지금 또 예수 그리스도를 위하여 갇힌 자 되어','yet for love’s sake I prefer to appeal to you—I, Paul, an old man and now a prisoner also for Christ Jesus—']})},
 gal:{3:{28:['너희는 유대인이나 헬라인이나 종이나 자유인이나 남자나 여자나 다 그리스도 예수 안에서 하나이니라','There is neither Jew nor Greek, there is neither slave nor free, there is no male and female, for you are all one in Christ Jesus.']}},
 '1co':{15:{3:['내가 받은 것을 먼저 너희에게 전하였노니 이는 성경대로 그리스도께서 우리 죄를 위하여 죽으시고','For I delivered to you as of first importance what I also received: that Christ died for our sins in accordance with the Scriptures,']}},
 col:{1:{20:[VERSES[7][1],VERSES[7][2]]}}
};
var LESSONS32={
 mon:{name:'마음 열기',tag:'OPEN OUR HEARTS',title:'말씀을 느껴요!',en:'Feel the Story!',color:'#F6D6D1',ink:'#7A3A35',teaser:'바울이 감옥에서 쓴 특별한 편지',qs:[
  {type:'draw',label:'그림 그리기',q:'바울은 감옥에 갇혀 있는 동안 빌레몬에게 편지를 썼어요. 바울이 편지를 쓰는 모습을 상상해 그림으로 그려 보세요.',en:'Paul wrote a letter to Philemon while he was a prisoner. Imagine the scene and draw it.',hint:'바울이 편지를 쓰는 모습을 그려 보세요',ok:'멋진 그림이에요! 바울은 갇혀 있었지만 다른 사람을 위해 편지를 썼어요.'},
  {type:'pick',label:'골라 보기',q:'당시 오네시모는 빌레몬의 종이었어요. 종으로 살아가는 오네시모는 어떤 마음이었을까요? 상상하며 골라 보세요.',en:'Onesimus was enslaved by Philemon. How might he have felt?',opts:[['두려워요','Afraid'],['슬퍼요','Sad'],['답답해요','Trapped'],['다른 마음','Another feeling']],ok:'좋아요! 성경은 오네시모의 마음을 자세히 알려 주지 않아요. 우리는 상상해 볼 수 있어요.'},
  {type:'text',bubble:true,label:'말풍선 쓰기',q:'오네시모는 바울의 편지를 가지고 빌레몬에게 돌아가고 있어요. 빌레몬을 다시 만난다면 어떤 말을 하고 싶었을까요? 말풍선에 적어 보세요.',en:'Onesimus is returning to Philemon with Paul’s letter. What might he want to say when he sees Philemon again?',ph:'오네시모가 하고 싶은 말',ok:'오네시모의 마음을 잘 상상했어요!'},
  {type:'single',label:'고르기',q:'빌레몬이 편지를 읽을 때, 바울은 어떤 일이 일어나기를 바랐을까요?',en:'What do you think Paul hoped would happen when Philemon read the letter?',opts:[['빌레몬이 오네시모를 따뜻하게 맞아줘요.','Philemon warmly welcomes Onesimus.'],['빌레몬이 오네시모를 멀리해요.','Philemon turns Onesimus away.']],answer:0,ok:'맞아요! 바울은 빌레몬이 오네시모를 따뜻하게 맞아 주기를 바랐어요.',no:'다시 생각해 봐요. 바울은 오네시모를 아끼고 사랑했어요.'}
 ]},
 tue:{name:'말씀 찾기',tag:'VIEWING WHAT HAS BEEN GIVEN',title:'말씀에 있는 그대로 찾아요',en:'Explore the Word.',color:'#E1DBF8',ink:'#4F4290',teaser:'바울은 오네시모를 누구라고 불렀을까?',qs:[
  {type:'single',label:'고르기 · 10절',q:'바울은 오네시모를 누구라고 불렀나요?',en:'What did Paul call Onesimus?',opts:[['나의 친구','My friend'],['나의 아들','My son'],['나의 선생님','My teacher']],answer:1,ok:'맞아요! 바울은 오네시모를 “갇힌 중에서 낳은 아들”이라고 불렀어요.',no:'10절을 다시 읽어 볼까요?'},
  {type:'single2',label:'고르기 · 11절',q:'바울은 오네시모가 이전과 지금 어떻게 달라졌다고 말했나요? 알맞은 말을 골라요.',en:'How did Paul describe Onesimus before and now? Choose the correct words.',groups:[{label:'이전 / Before',opts:[['무익한','Useless'],['유익한','Useful']],answer:0},{label:'지금 / Now',opts:[['무익한','Useless'],['유익한','Useful']],answer:1}],ok:'잘 찾았어요! 오네시모는 전에는 무익했지만 이제는 유익한 사람이 되었어요.',no:'11절을 다시 읽어 볼까요?'},
  {type:'single',label:'고르기 · 16절',q:'바울은 빌레몬이 오네시모를 어떻게 받아들이기를 바랐나요?',en:'How did Paul want Philemon to receive Onesimus?',opts:[['낯선 사람으로','As a stranger'],['사랑받는 형제로','As a beloved brother'],['종으로만','Only as a slave']],answer:1,ok:'맞아요! “사랑받는 형제로” 받아 달라고 했어요.',no:'16절을 다시 읽어 볼까요?'},
  {type:'text',label:'써 보기 · 18절',q:'오네시모가 빌레몬에게 잘못했거나 빚진 것이 있다면, 바울은 어떻게 하라고 했나요? 성경에서 답을 찾아 짧게 적어 보세요.',en:'What did Paul ask Philemon to do if Onesimus had wronged him or owed him anything? Find the answer in the Bible.',ph:'18절을 읽고 적어 보세요',ok:'잘 찾았어요! 바울은 “그것을 내 앞으로 계산하라”고 했어요.'}
 ]},
 wed:{name:'숨은 이야기',tag:'FINDING HIDDEN STORIES',title:'숨은 마음을 발견해요!',en:'Discover the Heart!',color:'#DCE7C6',ink:'#44572A',teaser:'바울은 왜 사랑으로 부탁했을까?',qs:[
  {type:'single',label:'고르기 · 8-9절',q:'바울은 빌레몬에게 명령할 수도 있었지만, 사랑으로 부탁했어요. 왜 그랬을까요?',en:'Paul could have commanded Philemon, but he appealed to him in love. Why?',opts:[['빌레몬이 두려워서 순종하기를 바라서','He wanted Philemon to obey out of fear.'],['빌레몬이 사랑으로 선택하기를 바라서','He wanted Philemon to choose out of love.'],['빌레몬에게 관심이 없어서','He did not care about Philemon.']],answer:1,ok:'맞아요! 바울은 빌레몬이 사랑으로 선택하기를 바랐어요.',no:'다시 생각해 봐요. 바울은 명령 대신 부탁을 했어요.'},
  {type:'multi',label:'두 가지 고르기 · 12절',q:'바울은 오네시모를 자신의 ‘심복’이라고 불렀어요. 이 말에 담긴 바울의 마음 두 가지를 골라요.',en:'Paul called Onesimus his very heart. Choose the two words that show Paul’s feelings.',opts:[['소중히 여겨요','Treasures him'],['멀리하고 싶어요','Wants to avoid him'],['사랑해요','Loves him']],answer:[0,2],ok:'맞아요! 바울은 오네시모를 소중히 여기고 사랑했어요.',no:'바울의 마음이 아닌 것도 골랐어요. 다시 살펴봐요.'},
  {type:'ox',label:'O / X · 14절',q:'바울이 빌레몬에게 바란 마음은 무엇이었을까요? 맞으면 O, 틀리면 X를 골라요.',en:'What kind of heart did Paul want Philemon to have? Mark O for true or X for false.',items:[['억지로 선한 일을 하기를 바랐어요.','He wanted Philemon to do good because he was forced.','X'],['스스로 기쁜 마음으로 선한 일을 하기를 바랐어요.','He wanted Philemon to choose to do good willingly.','O']],ok:'잘했어요! 바울은 빌레몬이 스스로 기쁜 마음으로 선한 일을 하기를 바랐어요.'},
  {type:'blanks',label:'빈칸 채우기 · 17절',q:'바울은 빌레몬에게 오네시모를 자신처럼 받아 달라고 부탁했어요. 바울은 두 사람이 어떤 관계가 되기를 바랐을까요?',en:'Paul asked Philemon to welcome Onesimus as he would welcome Paul. What kind of relationship did Paul hope they would have?',lines:[['바울은 두 사람이 ',0,'으로 서로를 대하기를 바랐어요.']],words:['미움','사랑','두려움'],answers:['사랑'],ok:'맞아요! 바울은 두 사람이 사랑으로 서로를 대하기를 바랐어요.'}
 ]},
 thu:{name:'하나님 마음',tag:'ENCOUNTERING THE HEART OF GOD',title:'하나님의 마음을 알아가요!',en:"Getting to Know God's Heart!",color:'#FBE3D2',ink:'#8A4A22',teaser:'예수님 안에서 우리는 어떻게 하나가 될까?',qs:[
  {type:'blanks',label:'빈칸 채우기 · 16절',q:'바울은 오네시모를 종이 아니라 무엇으로 받아들이라고 했나요?',en:'What did Paul ask Philemon to receive Onesimus as, rather than merely a slave?',lines:[['“종 이상으로 곧 사랑받는 ',0,'로 둘 자라.”']],words:['형제','손님','종'],answers:['형제'],ok:'맞아요! 오네시모는 이제 사랑받는 형제예요.'},
  {type:'single',label:'고르기 · 갈 3:28',q:'예수님 안에서 서로 다른 사람들이 어떻게 하나가 될 수 있을까요?',en:'What makes us one even though we are different?',opts:[['모두 똑같이 생겼기 때문에','Because we all look the same.'],['모두 예수 그리스도 안에서 하나이기 때문에','Because we are one in Jesus Christ.'],['모두 같은 일을 하기 때문에','Because we all do the same work.']],answer:1,ok:'맞아요! 우리는 모두 그리스도 예수 안에서 하나예요.',no:'갈라디아서 3:28을 함께 읽어 볼까요?'},
  {type:'blanks',label:'빈칸 채우기 · 몬 1:18 · 고전 15:3',q:'바울의 행동과 예수님의 사랑을 비교해 보세요.',en:'Compare Paul’s action with Jesus’ love.',lines:[['① 바울: “그가 만일 네게 불의를 하였거나 네게 ',0,'이 있으면 그것을 내 앞으로 계산하라.”'],['② 예수님: “이는 성경대로 그리스도께서 우리 ',1,'를 위하여 죽으시고”']],words:['빚진 것','죄','선물'],answers:['빚진 것','죄'],ok:'잘했어요! 바울은 오네시모의 빚을 대신 갚겠다고 했고, 예수님은 우리 죄를 위해 죽으셨어요.'},
  {type:'text',label:'써 보기',q:'예수님을 믿는 빌레몬과 오네시모는 서로를 어떻게 대해야 할까요?',en:'How should Philemon and Onesimus treat each other as believers in Jesus?',ph:'내 생각을 적어 보세요',ok:'좋은 생각이에요! 두 사람 모두 예수님 안에 있는 형제이기 때문이에요.'}
 ]},
 fri:{name:'내 삶으로',tag:'INTO MY LIFE',title:'나는 어떻게 살아야 할까요?',en:'How Should I Live?',color:'#FBEBB8',ink:'#6E5410',teaser:'예수님의 사랑을 누구에게 보여 줄까?',qs:[
  {type:'multi',label:'모두 고르기',q:'친구가 예전에 잘못한 일이 있어요. 그런데 친구들이 그 아이를 계속 나쁜 아이라고 불러요. 나는 어떻게 하면 좋을까요? 예수님의 사랑을 보여 주는 행동을 모두 골라요.',en:'Some friends keep calling a child bad because of a past mistake. What should you do? Check all the actions that show Jesus’ love.',opts:[['친구를 함께 놀려요.','Join in making fun of the friend.'],['친구를 나쁜 아이라고 단정하지 않아요.','Don’t label the friend as a bad person.'],['친구에게 친절하게 대해요.','Treat the friend with kindness.']],answer:[1,2],ok:'잘했어요! 한 사람의 가치는 잘못 하나로 정해지지 않아요.',no:'예수님의 사랑을 보여 주는 행동만 골라 볼까요?'},
  {type:'match',label:'짝 맞추기',q:'친구와 다투었을 때 어떤 말이 관계를 회복하는 데 도움이 될까요? 왼쪽의 말을 누르고 알맞은 행동을 오른쪽에서 눌러요.',en:'Which words can help restore a friendship after an argument? Match the words to the actions.',left:[['“미안해.”','“I’m sorry.”'],['“네 말을 들어볼게.”','“I’ll listen to you.”'],['“다시 잘 지내고 싶어.”','“I want us to be friends again.”']],right:[['화해하기','Making peace'],['잘못 인정하기','Admitting a mistake'],['상대방 이해하기','Understanding others']],answer:[1,2,0],ok:'모두 맞았어요! 이런 말들이 관계를 다시 따뜻하게 해 줘요.'},
  {type:'fill',label:'실천하기',q:'예수님이 나를 사랑하신 것처럼, 나는 누구에게 어떻게 사랑을 보여 줄 수 있을까요? 한 사람과 한 가지 행동을 적어 보세요.',en:'Who can you show Jesus’ love to this week, and how? Write one person and one action.',parts:['사랑을 보여 줄 사람: ',0,'<br>내가 할 행동: ',1],ok:'꼭 실천해 봐요! 예수님이 먼저 우리를 사랑하셨어요.'}
 ]}
};
var LESSONS32_EN={
 mon:{name:'Open Hearts',title:'Feel the Story!',teaser:'Paul’s special letter from prison',qs:[
  {label:'Draw',q:'Paul wrote a letter to Philemon while he was a prisoner. Imagine the scene and draw it.',hint:'Draw Paul writing his letter',ok:'What a wonderful picture! Paul was in prison, but he still wrote a letter to help someone else.'},
  {label:'Choose',q:'Onesimus was enslaved by Philemon. How might he have felt? Imagine and choose.',ok:'Good! The Bible doesn’t tell us exactly how Onesimus felt, but we can imagine.'},
  {label:'Speech bubble',q:'Onesimus is returning to Philemon with Paul’s letter. What might he want to say when he sees Philemon again? Write it in the speech bubble.',ph:'What Onesimus might say',ok:'You imagined Onesimus’s heart so well!'},
  {label:'Choose',q:'What do you think Paul hoped would happen when Philemon read the letter?',ok:'That’s right! Paul hoped Philemon would welcome Onesimus warmly.',no:'Let’s think again. Paul cared about Onesimus and loved him.'}
 ]},
 tue:{name:'Find the Word',title:'Explore the Word',teaser:'What did Paul call Onesimus?',qs:[
  {label:'Choose · v. 10',q:'What did Paul call Onesimus?',ok:'That’s right! Paul called Onesimus his child, whose father he became in prison.',no:'Let’s read verse 10 again.'},
  {label:'Choose · v. 11',q:'How did Paul describe Onesimus before and now? Choose the correct words.',groupLabels:['Before','Now'],ok:'Well done! Onesimus was once useless, but now he is useful.',no:'Let’s read verse 11 again.'},
  {label:'Choose · v. 16',q:'How did Paul want Philemon to receive Onesimus?',ok:'That’s right! Paul asked Philemon to receive him as a beloved brother.',no:'Let’s read verse 16 again.'},
  {label:'Write · v. 18',q:'What did Paul ask Philemon to do if Onesimus had wronged him or owed him anything? Find the answer in the Bible and write it.',ph:'Read verse 18 and write your answer',ok:'Great job! Paul said, “Charge that to my account.”'}
 ]},
 wed:{name:'Hidden Story',title:'Discover the Heart!',teaser:'Why did Paul ask in love?',qs:[
  {label:'Choose · vv. 8–9',q:'Paul could have commanded Philemon, but he appealed to him in love. Why?',ok:'That’s right! Paul wanted Philemon to choose out of love.',no:'Let’s think again. Paul asked instead of giving an order.'},
  {label:'Choose two · v. 12',q:'Paul called Onesimus his very heart. Choose the two words that show Paul’s feelings.',ok:'That’s right! Paul treasured Onesimus and loved him.',no:'You picked something that isn’t Paul’s feeling. Let’s look again.'},
  {label:'True or False · v. 14',q:'What kind of heart did Paul want Philemon to have? Choose O if it is true and X if it is false.',ok:'Well done! Paul wanted Philemon to do good willingly, with a happy heart.'},
  {label:'Fill in the blank · v. 17',q:'Paul asked Philemon to welcome Onesimus as he would welcome Paul. What kind of relationship did Paul hope they would have?',lines:[['Paul hoped they would treat each other with ',0,'.']],wordsEn:['hatred','love','fear'],ok:'That’s right! Paul hoped they would treat each other with love.'}
 ]},
 thu:{name:"God's Heart",title:"Getting to Know God's Heart!",teaser:'How can we be one in Jesus?',qs:[
  {label:'Fill in the blank · v. 16',q:'What did Paul ask Philemon to receive Onesimus as, rather than merely a slave?',lines:[['“No longer as a bondservant but more than a bondservant, as a beloved ',0,'.”']],wordsEn:['brother','guest','servant'],ok:'That’s right! Onesimus is now a beloved brother.'},
  {label:'Choose · Gal 3:28',q:'What makes us one even though we are different?',ok:'That’s right! We are all one in Christ Jesus.',no:'Let’s read Galatians 3:28 together.'},
  {label:'Fill in the blanks · Phlm 1:18 · 1 Cor 15:3',q:'Compare Paul’s action with Jesus’ love.',lines:[['① Paul: “If he has wronged you at all, or owes you ',0,', charge that to my account.”'],['② Jesus: “Christ died for our ',1,' in accordance with the Scriptures.”']],wordsEn:['anything','sins','gifts'],ok:'Well done! Paul offered to pay what Onesimus owed, and Jesus died for our sins.'},
  {label:'Write',q:'How should Philemon and Onesimus treat each other as believers in Jesus?',ph:'Write what you think',ok:'Great thinking! They are both brothers in Jesus.'}
 ]},
 fri:{name:'Into My Life',title:'How Should I Live?',teaser:'Who can I show Jesus’ love to?',qs:[
  {label:'Choose all',q:'Some friends keep calling a child bad because of a past mistake. What should you do? Check all the actions that show Jesus’ love.',ok:'Well done! A person’s worth isn’t decided by one mistake.',no:'Let’s choose only the actions that show Jesus’ love.'},
  {label:'Match',q:'Which words can help restore a friendship after an argument? Tap the words on the left, then tap the matching action on the right.',ok:'All correct! Words like these help friendships grow warm again.'},
  {label:'Do it',q:'Who can you show Jesus’ love to this week, and how? Write one person and one action.',parts:['Person I will show love to: ',0,'<br>What I will do: ',1],ok:'Try it this week! Jesus loved us first.'}
 ]}
};
/* parent guide #32 (text from the church's guide, Korean and English) */
var PG32={
 week:{chip:'이번 주 말씀 한눈에 보기',title:'사랑받는 형제',sub:'빌레몬서 — 복음은 사람을 새롭게 하고 관계를 변화시킵니다',period:'2026.10.26–11.1 · 부모님을 위한 묵상 가이드',ref:'빌레몬서 1:10-18',color:'#FBEBB8',ink:'#6E5410',desc:'한 주의 핵심 메시지와 주제',
  refs:[['본문','빌레몬서 1:10–18'],['참고 말씀','빌레몬서 1장'],['암송 말씀','빌레몬서 1:16상']],
  parts:[
   ['복음은 사람을 새롭게 하고 관계를 변화시킵니다',[
    '빌레몬서는 사도 바울이 빌레몬에게 보낸 짧고 개인적인 편지입니다. 그러나 그 안에는 예수 그리스도의 복음이 한 사람의 정체성과 사람들 사이의 관계를 어떻게 변화시키는지에 관한 깊은 신학적 메시지가 담겨 있습니다.',
    '빌레몬은 골로새 지역의 그리스도인으로, 그의 집에는 교회가 모이고 있었습니다(몬 1:2). 오네시모는 빌레몬에게 속한 종이었지만, 어떤 이유로 그를 떠나 바울과 만나게 되었습니다. 성경은 오네시모가 빌레몬에게 불의를 행했거나 빚을 졌을 가능성을 언급하지만(18절), 구체적으로 무슨 일이 있었는지는 알려 주지 않습니다.',
    '바울과 만난 오네시모는 복음을 받아들였고, 바울은 그를 자신의 아들이자 심복이라고 부를 만큼 소중히 여기게 되었습니다. 이제 바울은 오네시모를 빌레몬에게 돌려보내면서 특별한 요청을 합니다. 그를 이전처럼 종으로만 대하지 말고, 그리스도 안에서 사랑받는 형제로 받아 달라는 것입니다.',
    '당시 로마 사회에서 주인과 종의 관계는 분명한 신분적 차이를 바탕으로 형성되어 있었습니다. 그러나 바울은 이 관계 안에 복음이 가져온 새로운 기준을 제시합니다. 오네시모는 여전히 같은 사람이지만, 그리스도 안에서 그를 바라보는 시선과 대하는 방식은 달라져야 한다는 것입니다.',
    '이것이 이번 주 묵상의 중심입니다.',
    '<b>예수 그리스도의 복음은 우리에게 새로운 정체성을 주며, 다른 사람을 바라보고 대하는 태도까지 변화시킵니다.</b>']],
   ['성경의 큰 이야기 속에서 빌레몬서 바라보기',[
    '이번 주에는 빌레몬서의 작은 이야기를 성경 전체에 나타난 하나님의 구원 이야기와 연결하여 살펴보고자 합니다.',
    '하나님은 모든 사람을 자신의 형상대로 창조하셨습니다(창 1:27). 그러나 죄는 하나님과 인간의 관계뿐 아니라 사람과 사람 사이에도 갈등과 분열을 가져왔습니다. 예수 그리스도는 십자가를 통해 하나님과 우리를 화목하게 하셨으며, 그리스도 안에서 서로 다른 사람들이 하나님의 백성으로 함께 살아가는 새로운 공동체를 이루게 하셨습니다(엡 2:14–16).',
    '이러한 복음의 의미가 빌레몬서에 구체적으로 드러납니다.',
    '바울은 오네시모를 사랑받는 형제로 받아 달라고 요청했고, 그에게 빚이 있다면 자신이 책임지겠다고 말합니다. 이는 그리스도 안에서 이루어지는 화목이 단순히 마음속의 생각으로 끝나지 않고 실제적인 관계와 행동에 영향을 주어야 한다는 사실을 보여 줍니다.',
    '다만 바울이 오네시모의 빚을 책임지겠다고 한 행동과 예수 그리스도의 십자가 구속을 동일하게 해석해서는 안 됩니다. 바울의 행동은 우리를 위해 자신을 내어주신 그리스도의 사랑을 떠올리게 하는 실천적 모습으로 이해할 수 있습니다.']]],
  threeTitle:'부모님이 기억해야 할 세 가지 신학적 관점',
  three:[
   ['첫째, 용서는 잘못을 없었던 일로 만드는 것이 아닙니다.','바울은 오네시모를 사랑하면서도 그가 빌레몬에게 잘못하거나 빚진 것이 있다면 그 문제를 책임지겠다고 말합니다. 사랑과 책임은 서로 반대되지 않습니다. 아이들에게도 용서는 잘못을 무조건 괜찮다고 말하거나 자신의 상처를 무시하는 것이 아님을 알려 주세요.'],
   ['둘째, 복음은 사람의 가치를 바라보는 기준을 변화시킵니다.','바울은 오네시모를 그의 과거와 사회적 신분으로만 규정하지 않았습니다. 그리스도 안에서 사랑받는 형제라는 새로운 관계를 강조했습니다. 이는 우리가 사람을 외모, 능력, 형편, 과거의 잘못으로만 판단해서는 안 된다는 중요한 가르침으로 이어집니다.'],
   ['셋째, 사랑은 자발적인 마음에서 시작하여 행동으로 나타납니다.','바울은 빌레몬에게 명령할 수 있었지만 사랑으로 부탁했습니다(8–9절). 또한 그의 선한 행동이 억지로 이루어지기보다 자발적으로 나타나기를 원했습니다(14절). 하나님께서 기뻐하시는 사랑은 단순히 시켜서 하는 행동이 아니라, 받은 사랑을 깨닫고 스스로 선택하는 삶으로 드러납니다.']],
  verse:['빌레몬서 1:16상','이 후로는 종과 같이 대하지 아니하고 종 이상으로 곧 사랑 받는 형제로 둘 자라'],
  closing:{title:'한 주간 묵상을 마무리하며',body:[
    '이번 주 아이들은 바울이 빌레몬에게 보낸 짧은 편지를 읽으며 한 사람을 바라보는 시선이 복음 안에서 어떻게 달라지는지 묵상했습니다.',
    '오네시모는 빌레몬에게 종이었지만, 바울은 그를 사랑받는 형제로 받아 달라고 요청했습니다. 바울이 전한 복음은 단순히 새로운 지식을 배우게 하는 소식이 아니었습니다. 사람의 정체성을 새롭게 하고, 서로의 관계를 변화시키며, 사랑을 구체적인 행동으로 나타나게 하는 능력이었습니다.',
    '부모님께서도 이번 주 묵상을 마무리하면서 아이들과 함께 다음 질문을 나누어 보시면 좋겠습니다.'],
   ask:'“예수님이 나를 사랑하신다는 사실을 기억할 때, 다른 사람을 바라보는 내 마음은 어떻게 달라질 수 있을까?”',
   after:['아이가 자신의 말로 답할 수 있도록 충분히 기다려 주세요. 짧은 대답이라도 그 안에서 복음과 자신의 삶을 연결하려는 생각을 발견한다면, 그것이 이번 묵상의 중요한 열매가 될 것입니다.'],
   keyTitle:'이번 주의 핵심 메시지',
   key:'예수님은 우리를 사랑하시고 새롭게 하십니다. 그리고 그 사랑을 받은 우리가 다른 사람도 소중히 여기며 사랑하도록 이끌어 주십니다.',
   end:'작은 편지에 담긴 이 이야기를 통해 아이들이 하나님의 크고 놀라운 구원 이야기를 조금씩 알아 가기를 소망합니다.'}},
 mon:{day:'월요일',name:'마음 열기',sub:'말씀을 느껴요!',title:'바울이 보낸 특별한 편지',color:'#F6D6D1',ink:'#7A3A35',
  focus:'당시의 상황을 상상하며 성경 속 세계로 들어가기',
  body:['월요일에는 바울이 편지를 쓰는 모습과 오네시모가 처한 상황을 상상합니다. 아이들이 성경의 사건을 자신의 삶과 연결하기 전에, 먼저 그 이야기가 일어났던 시대와 사람들의 상황에 관심을 갖도록 도와주세요.',
   '당시 로마 사회의 종은 오늘날의 직원이나 가사도우미와는 달랐습니다. 종은 자유와 권리에 심각한 제약을 받았으며, 주인과 동등한 사회적 지위를 누리지 못했습니다. 이러한 배경을 간단하게 설명하면 바울이 오네시모를 ‘사랑받는 형제’로 받아 달라고 요청한 일이 얼마나 특별한 의미를 갖는지 이해하는 데 도움이 됩니다.',
   '1번에서 바울의 모습을 그릴 때는 감옥이나 갇혀 있는 상황을 함께 상상할 수 있도록 안내해 주세요. 바울은 자유롭지 못한 상황에 있었지만 다른 사람을 위해 편지를 쓰고 있었습니다.',
   '2번과 3번에서는 오네시모의 감정과 말을 상상합니다. 그러나 성경은 오네시모가 빌레몬에게 돌아가면서 어떤 마음이었는지, 무슨 말을 했는지 직접 알려 주지 않습니다. 아이가 두려움이나 걱정을 선택할 수도 있고, 빌레몬이 자신을 받아 줄 것이라는 기대를 표현할 수도 있습니다. 어느 하나를 정답으로 정하기보다 자신의 상상과 성경의 기록을 구별하도록 도와주세요.',
   '4번에서는 바울이 편지를 통해 어떤 결과를 기대했을지 생각합니다. 이때 빌레몬이 실제로 어떻게 반응했는지 성경이 알려 주지 않는다는 점을 기억해 주세요.'],
  insight:['성경 해석은 오늘날 우리의 생각을 본문에 곧바로 적용하는 것에서 시작하지 않습니다. 먼저 성경이 기록된 시대와 상황을 이해하려는 노력이 필요합니다. 아이들이 당시의 세계를 상상하는 것은 단순한 그림 활동이 아니라 성경의 역사적 배경을 이해하는 첫걸음입니다.']},
 tue:{day:'화요일',name:'말씀 찾기',sub:'말씀을 살펴요!',title:'바울은 무엇을 부탁했을까요?',color:'#E1DBF8',ink:'#4F4290',
  focus:'성경이 실제로 말하는 내용을 정확하게 발견하기',
  body:['화요일에는 본문을 자세히 읽으며 바울이 오네시모를 어떻게 소개하고, 빌레몬에게 무엇을 요청했는지 찾아봅니다.',
   '1번에서 바울은 오네시모를 자신의 ‘아들’이라고 부릅니다. 이는 오네시모가 바울의 친아들이라는 뜻이 아니라, 바울이 갇혀 있는 동안 오네시모가 복음을 받아들이게 된 영적인 관계를 나타냅니다. 아이들이 이 표현을 통해 바울과 오네시모가 얼마나 가까운 관계가 되었는지 이해하도록 안내해 주세요.',
   '2번에서는 바울이 오네시모를 이전에는 ‘무익한’ 사람이었지만 이제는 ‘유익한’ 사람이라고 표현한 점을 살펴봅니다. 오네시모라는 이름 자체가 ‘유익한’이라는 의미와 관련되어 있어, 바울은 이름의 뜻을 활용하여 그의 달라진 모습을 강조합니다.',
   '여기서 중요한 것은 오네시모가 이제 바울에게 도움이 되는 사람이 되었기 때문에 가치 있는 존재가 되었다는 뜻으로 해석하지 않는 것입니다. 사람의 가치는 유용성으로 결정되지 않습니다. 바울은 복음을 통해 오네시모에게 일어난 변화를 설명하고 있는 것입니다.',
   '3번은 이번 주 전체를 이끄는 핵심 구절입니다. 바울은 오네시모를 ‘사랑받는 형제’로 받아 달라고 요청합니다. 이 말은 단순히 친절하게 대하라는 부탁보다 깊은 의미를 갖습니다. 그리스도 안에서 두 사람이 새로운 관계를 맺게 되었다는 선언이기 때문입니다.',
   '4번에서는 바울이 오네시모의 잘못이나 빚을 자신의 책임으로 돌리라고 요청한 내용을 확인합니다. 이때 18절의 ‘만일’이라는 조건에 주목해 주세요. 성경은 오네시모가 실제로 얼마를 빚졌는지, 어떤 잘못을 저질렀는지 구체적으로 밝히지 않습니다.'],
  insight:['성경을 바르게 이해하기 위해서는 본문이 명확하게 말하는 것과 우리가 추측하는 것을 구별해야 합니다. 아이들에게 성경에서 답을 직접 찾아보게 하는 것은 단순한 성경 지식 확인이 아니라 말씀에 근거하여 생각하는 습관을 기르는 훈련입니다.']},
 wed:{day:'수요일',name:'숨은 이야기',sub:'숨은 마음을 발견해요!',title:'바울의 부탁에 담긴 마음',color:'#DCE7C6',ink:'#44572A',
  focus:'바울의 말과 행동 속에 담긴 의도를 발견하기',
  body:['수요일에는 바울이 무엇을 말했는지를 넘어 왜 그렇게 말했는지를 생각합니다.',
   '1번에서는 바울이 명령할 수도 있었지만 사랑으로 부탁했다는 사실에 주목합니다(8–9절). 바울에게는 사도로서 권위를 가지고 요청할 수 있는 위치가 있었지만, 그는 빌레몬에게 사랑에 근거한 결정을 요청합니다.',
   '3번의 내용도 이와 연결됩니다. 바울은 빌레몬이 억지로 선한 일을 행하기보다 자발적인 마음으로 선택하기를 원했습니다(14절). 이는 기독교 윤리에서 중요한 의미를 갖습니다. 선한 행동은 외적인 행위뿐 아니라 그 행동을 선택하는 마음과 동기도 함께 살펴야 하기 때문입니다.',
   '2번에서 바울은 오네시모를 자신의 ‘심복’이라고 부릅니다. 원문에서 이 표현은 내장이나 마음을 가리키는 단어로, 매우 깊은 애정을 나타냅니다. 오네시모는 바울에게 단순히 도움을 주는 사람이 아니라 마음을 나누는 소중한 사람이 되었습니다.',
   '4번에서는 바울이 빌레몬에게 오네시모를 자기 자신을 맞이하듯 받아 달라고 한 요청을 묵상합니다(17절). 바울은 자신의 관계와 신뢰를 활용하여 오네시모가 받아들여질 수 있도록 돕고 있습니다.',
   '부모님은 아이들과 함께 누군가를 사랑한다는 말이 실제로 어떤 태도와 행동으로 나타날 수 있는지 생각해 보세요. 그러나 수요일에는 아직 아이들에게 특정 행동을 실천하라고 요구하기보다, 바울의 마음을 충분히 발견하도록 안내하는 것이 좋습니다.'],
  insight:['바울의 요청에는 사랑과 자발성이라는 중요한 가치가 담겨 있습니다. 그는 자신의 권위로 상대방의 행동을 강제하기보다, 복음을 받은 사람이 사랑으로 응답하기를 기대했습니다. 이 모습은 부모가 자녀의 신앙을 지도할 때에도 의미가 있습니다. 믿음의 행동을 단순히 요구하는 것에서 나아가, 아이가 왜 그렇게 살아야 하는지 스스로 이해하고 선택하도록 돕는 것이 중요합니다.']},
 thu:{day:'목요일',name:'하나님 마음',sub:'하나님의 마음을 알아요!',title:'예수님 안에서 새로워지는 관계',color:'#FBE3D2',ink:'#8A4A22',
  focus:'빌레몬서의 이야기를 예수 그리스도의 복음과 연결하기',
  body:['목요일에는 바울과 오네시모, 빌레몬의 이야기를 성경 전체의 구원 이야기 속에서 바라봅니다.',
   '1번에서는 빌레몬서 1:16을 통해 바울이 오네시모를 ‘종’이 아니라 <b>‘사랑받는 형제’</b>로 받아들이라고 요청한 의미를 살펴봅니다.',
   '당시 로마 사회에서 종과 주인은 사회적 신분과 권리에 큰 차이가 있었습니다. 그러나 바울은 오네시모가 그리스도 안에서 새롭게 된 사람이므로, 빌레몬도 그를 이전의 신분으로만 바라보아서는 안 된다고 강조합니다.',
   '이는 복음이 단순히 개인의 내면을 변화시키는 데 그치지 않고, 사람과 사람 사이의 관계를 새롭게 한다는 사실을 보여 줍니다.',
   '아이들에게 ‘사랑받는 형제’라는 표현은 단순히 친하게 지내라는 뜻이 아니라, 예수님 안에서 서로를 소중한 하나님의 가족으로 받아들이라는 의미임을 설명해 주세요.',
   '2번에서는 갈라디아서 3:28을 읽으며 그리스도 안에서 서로 다른 사람들이 하나라는 사실을 발견합니다. 당시 사회에서는 출신과 신분, 성별에 따라 사람을 구분했습니다. 그러나 그리스도 안에서는 이러한 차이가 하나님의 백성으로서 서로를 받아들이는 데 장벽이 되어서는 안 됩니다.',
   '3번에서는 바울이 오네시모의 빚을 자신에게 계산하라고 한 행동과 우리의 죄를 위해 죽으신 예수님의 사랑을 비교합니다. 바울은 다른 사람의 부담을 자신이 감당하겠다고 했고, 예수님은 우리를 위해 십자가에서 자신을 내어주셨습니다.',
   '여기서 바울의 행동은 예수님의 구속 사역과 동일하지 않지만, 그리스도의 사랑을 닮아 가는 삶이 어떤 모습인지 보여 줍니다. 복음은 우리가 하나님께 받은 사랑을 다른 사람과의 관계 속에서 실천하도록 이끕니다.',
   '4번에서는 빌레몬과 오네시모가 그리스도 안에서 서로를 어떻게 대해야 하는지 생각합니다. 아이들이 ‘사랑해야 해요’, ‘존중해야 해요’, ‘형제로 받아들여야 해요’와 같은 표현으로 답한다면, 그 이유가 두 사람 모두 그리스도 안에 속한 사람이기 때문이라는 점을 함께 살펴주세요.'],
  insight:['빌레몬서는 복음이 개인의 내면에만 머무르지 않고 인간관계에 새로운 질서를 가져온다는 사실을 보여 줍니다. 주인과 종이라는 기존의 사회적 관계를 넘어, 바울은 그리스도 안에서 서로를 사랑받는 형제로 대하도록 요청합니다. 이것이 그리스도 안에서 이루어지는 새로운 공동체의 모습입니다.',
   '특히 부모님은 아이들이 이 이야기를 단순히 ‘착하게 살아야 한다’는 교훈으로 받아들이지 않도록 도와주세요. 우리가 사랑해야 하는 근거는 예수님께서 먼저 우리를 사랑하셨다는 복음에 있습니다.']},
 fri:{day:'금요일',name:'내 삶으로',sub:'말씀대로 살아가요!',title:'예수님의 사랑을 삶으로',color:'#D6ECF5',ink:'#2F5A72',
  focus:'복음으로 다른 사람을 바라보고 사랑을 실천하기',
  body:['금요일에는 한 주간 발견한 말씀을 일상적인 관계 속으로 가져옵니다.',
   '1번에서는 과거에 잘못한 친구를 계속 나쁜 아이라고 부르는 상황을 제시합니다. 아이들이 친구의 잘못을 무조건 괜찮다고 생각하도록 하는 것이 아니라, 한 사람의 가치를 그가 저지른 잘못으로만 판단해서는 안 된다는 사실을 배우도록 안내해 주세요.',
   '이는 바울이 오네시모를 과거의 신분이나 잘못으로만 바라보지 않고 그리스도 안에서 사랑받는 형제로 받아들였던 태도와 연결됩니다.',
   '2번에서는 다툰 친구와 관계를 회복하기 위해 필요한 말을 찾아봅니다. ‘미안해’, ‘네 말을 들어볼게’, ‘다시 잘 지내고 싶어’라는 말은 각각 자신의 잘못을 인정하고 상대방을 이해하며 화해를 향해 나아가는 태도를 보여 줍니다.',
   '이때 모든 갈등이 반드시 즉시 화해로 이어져야 한다고 가르치지 않도록 주의해 주세요. 잘못을 인정하고 사과하는 일은 중요하지만, 용서가 곧바로 신뢰의 회복을 의미하지는 않습니다. 특히 누군가 반복해서 상처를 주거나 위험한 행동을 한다면 부모님이나 믿을 만한 어른에게 도움을 요청해야 합니다.',
   '3번에서는 아이가 실제로 사랑을 보여 줄 한 사람과 한 가지 행동을 정합니다. 부모님은 아이가 거창한 행동을 선택하도록 요구하기보다 일상에서 실천할 수 있는 작은 사랑을 발견하도록 도와주세요.',
   '먼저 인사하기, 외로운 친구에게 말 걸기, 동생의 이야기를 끝까지 듣기, 잘못한 일을 인정하고 사과하기 등 구체적이고 실천 가능한 행동이면 충분합니다.',
   '중요한 것은 아이가 사랑을 실천해야만 하나님의 사랑을 받을 수 있다고 생각하지 않는 것입니다. 우리는 하나님의 사랑을 얻기 위해 사랑하는 것이 아니라, 이미 그리스도 안에서 받은 사랑에 응답하여 사랑합니다.'],
  insight:['성경의 적용은 본문에서 발견한 의미와 분리되어서는 안 됩니다. 빌레몬서의 중심은 단순히 다른 사람에게 친절하게 대하라는 도덕적 가르침이 아닙니다. 그리스도 안에서 새로워진 정체성이 사람을 바라보는 시선과 실제 관계를 변화시킨다는 복음의 선언입니다. 그러므로 금요일의 실천도 예수님의 사랑에서 출발해야 합니다.']}
};
var PG32_EN={
 week:{chip:'This Week at a Glance',title:'A Beloved Brother',sub:'Philemon — The Gospel Makes Us New and Transforms Our Relationships',period:'Oct 26 – Nov 1, 2026 · Devotional Guide for Parents',ref:'Philemon 1:10–18',desc:"This week's main message and theme",
  refs:[['Passage','Philemon 1:10–18'],['Further reading','Philemon 1'],['Memory verse','Philemon 1:16a']],
  parts:[
   ['The Gospel Makes Us New and Transforms Our Relationships',[
    'Philemon is a short and personal letter written by the Apostle Paul to a fellow believer named Philemon. Although the letter addresses a particular situation between individuals, it contains a profound theological message about how the gospel of Jesus Christ transforms both our identity and our relationships with others.',
    'Philemon was a Christian whose home served as a gathering place for the church (Philemon 1:2). Onesimus was an enslaved man belonging to Philemon who had become separated from him and eventually encountered Paul. Scripture suggests the possibility that Onesimus had wronged Philemon or owed him something (v. 18), but it does not explain exactly what happened.',
    'Through his encounter with Paul, Onesimus came to faith in Christ. Paul grew to love him deeply, referring to him as his son and even his very heart. Paul then sent Onesimus back to Philemon with an extraordinary request: Receive Onesimus no longer merely as a slave, but as a beloved brother in Christ.',
    'In Roman society, the relationship between an enslaved person and an owner was defined by a significant difference in social status, freedom, and legal rights. Yet Paul introduced a new way of understanding their relationship, one shaped by the gospel.',
    'Onesimus was still the same person, but because of his new identity in Christ, the way Philemon viewed and treated him needed to change.',
    'This is the central message of our devotional this week:',
    '<b>The gospel of Jesus Christ gives us a new identity and transforms the way we see and treat others.</b>']],
   ['Understanding Philemon Within the Bigger Story of the Bible',[
    "This week, we want to help our children recognize that the story of Philemon is part of God's greater story of redemption.",
    "God created every human being in His image (Genesis 1:27). However, sin brought brokenness not only into humanity's relationship with God but also into relationships between people.",
    "Through Jesus Christ, God reconciled us to Himself and brought peace through the cross. In Christ, people from different backgrounds are brought together as members of God's family (Ephesians 2:14–16).",
    'The letter to Philemon offers a practical glimpse of what this gospel-centered reconciliation can look like.',
    'Paul asked Philemon to receive Onesimus as a beloved brother. He even offered to take responsibility for anything Onesimus owed. These actions remind us that reconciliation is not simply an idea or a feeling. The gospel calls us to express love through meaningful actions and renewed relationships.',
    "However, we should not interpret Paul's willingness to assume Onesimus's debt as being identical to Christ's redemptive work on the cross. Rather, Paul's actions can be understood as a human expression of love that reflects the sacrificial love of Christ."]]],
  threeTitle:'Three Theological Truths for Parents to Remember',
  three:[
   ['First, forgiveness does not mean pretending that wrongdoing never happened.','Paul loved Onesimus, but he did not simply ignore the possibility that Onesimus had wronged Philemon or owed him something. Instead, Paul offered to take responsibility for the debt. Love and responsibility are not opposites. Help your child understand that forgiveness does not require denying wrongdoing, ignoring pain, or pretending that harmful actions do not matter.'],
   ['Second, the gospel changes how we recognize the value of others.',"Paul did not define Onesimus only by his past or his social position. He emphasized Onesimus's new relationship with Philemon as a beloved brother in Christ. This teaches us that a person's worth should not be determined by appearance, abilities, circumstances, social position, or past mistakes."],
   ['Third, genuine love grows from a willing heart and becomes visible through action.',"Paul could have commanded Philemon, but he chose to appeal to him through love (vv. 8–9). He wanted Philemon's good deed to come willingly rather than through compulsion (v. 14). Christian love is more than doing the right thing because someone tells us to. It is a response that grows from understanding the love we have already received in Christ."]],
  threeAfter:['Throughout this week, rather than immediately providing answers, encourage your child to observe what the Bible actually says. Help them distinguish between what Scripture clearly records and what we may imagine or infer.',
   'Learning to observe Scripture carefully, understand its meaning in context, and connect a particular passage to the larger message of the gospel is an essential part of growing in biblical understanding.'],
  verse:['Philemon 1:16a','No longer as a bondservant but more than a bondservant, as a beloved brother.'],
  closing:{title:"Closing This Week's Devotional",body:[
    'Throughout this week, children have explored a short letter written by Paul to Philemon and discovered how the gospel can change the way we view and treat others.',
    'Onesimus had been enslaved by Philemon, yet Paul asked that he be received as a beloved brother in Christ. The gospel Paul preached was not simply a collection of religious teachings or new information. It was the good news of Jesus Christ, bringing new life, a new identity, and a new way of relating to others.',
    "Paul's letter reminds us that God's love is not meant to remain an abstract idea. It is meant to shape our attitudes, our decisions, and our relationships.",
    "As you conclude this week's devotional, consider discussing this question with your child:"],
   ask:'“When I remember how much Jesus loves me, how might that change the way I see and treat other people?”',
   after:['Give your child time to think and respond in their own words. Even a simple answer can reveal that your child is beginning to connect the truth of the gospel with everyday life.',
    "This is one of the most meaningful goals of devotional learning: not merely knowing what the Bible says, but gradually learning to understand God's Word and live in response to it."],
   keyTitle:"This Week's Key Message",
   key:'Jesus loves us and makes us new. Because we have received His love, we are called to value and love others as He has loved us.',
   end:"May this small but meaningful letter help our children discover a little more of God's great story of redemption and grow in their ability to recognize His love throughout Scripture and in their everyday lives."}},
 mon:{day:'Monday',name:'Open Hearts',sub:'Feel the Story!',title:"Paul's Special Letter",
  focus:'Entering the world of the Bible through imagination and historical understanding',
  body:['On Monday, children will imagine Paul writing his letter and consider the situation Onesimus may have faced. Before connecting the biblical story to their own experiences, help children become familiar with the historical world in which the events took place.',
   "In Roman society, an enslaved person was not simply an employee or household helper. Enslaved people lived with serious restrictions on their freedom and legal rights and did not enjoy the same social standing as their owners. A simple explanation of this background can help children begin to understand why Paul's request to receive Onesimus as a beloved brother was so significant.",
   'In Question 1, encourage your child to imagine Paul writing his letter while imprisoned. Although Paul was not free, he continued caring for others and writing on their behalf.',
   "Questions 2 and 3 invite children to imagine Onesimus's feelings and what he might have wanted to say when returning to Philemon. However, Scripture does not tell us exactly how Onesimus felt or what he said. Your child might imagine that Onesimus felt afraid, worried, or hopeful. Rather than choosing one emotion as the correct answer, encourage your child to recognize the difference between what Scripture records and what we imagine.",
   'Question 4 asks children to consider what Paul hoped would happen when Philemon received the letter. Remember that the Bible does not tell us how Philemon ultimately responded.'],
  insight:['Understanding Scripture begins with recognizing that the biblical world was different from our own. We should not immediately impose modern assumptions on an ancient text. Instead, we first seek to understand its historical and cultural setting.',
   'When children imagine the circumstances surrounding Paul and Onesimus, they are taking an early step toward interpreting Scripture within its original context.']},
 tue:{day:'Tuesday',name:'Find the Word',sub:'Explore the Word!',title:'What Did Paul Ask Philemon to Do?',
  focus:'Discovering what Scripture actually says',
  body:['On Tuesday, children will carefully examine the passage to discover how Paul describes Onesimus and what he asks Philemon to do.',
   'In Question 1, Paul refers to Onesimus as his "son." This does not mean Onesimus was Paul\'s biological child. Rather, it expresses their spiritual relationship, since Onesimus came to faith while Paul was imprisoned. Help your child recognize the affection and spiritual connection behind Paul\'s words.',
   'Question 2 focuses on Paul\'s description of Onesimus as formerly "useless" but now "useful." The name Onesimus is associated with the idea of being useful or beneficial. Paul appears to use this wordplay to emphasize the change that has taken place in Onesimus\'s life.',
   'However, we must be careful not to suggest that Onesimus became valuable only because he became useful to Paul. A person\'s worth is not determined by how helpful or productive that person is. Instead, Paul is describing the transformation associated with Onesimus\'s new life in Christ.',
   'Question 3 introduces the central verse of the week. Paul asks Philemon to receive Onesimus as a beloved brother. This request goes beyond simply treating someone kindly. It recognizes a new relationship established through their shared identity in Christ.',
   'Question 4 examines Paul\'s willingness to take responsibility for anything Onesimus may have owed. Draw attention to the conditional language of verse 18: "If he has wronged you at all, or owes you anything." The Bible does not specify exactly what Onesimus did or how much he may have owed.'],
  insight:['Faithful biblical interpretation requires distinguishing between what Scripture explicitly states and what we assume or infer.',
   'Helping children search the passage for answers is more than a Bible knowledge exercise. It teaches them to base their understanding on Scripture rather than on personal assumptions. This habit provides an important foundation for lifelong Bible study.']},
 wed:{day:'Wednesday',name:'Hidden Story',sub:'Discover the Heart!',title:"The Heart Behind Paul's Request",
  focus:"Discovering the intentions behind Paul's words and actions",
  body:['On Wednesday, children move beyond identifying what Paul said to considering why he said it.',
   "Question 1 focuses on Paul's choice to appeal to Philemon through love rather than command (vv. 8–9). As an apostle, Paul believed he had the authority to instruct Philemon. Nevertheless, he chose to make a personal appeal grounded in love.",
   "Question 3 connects closely with this idea. Paul wanted Philemon's good deed to come willingly, not through compulsion (v. 14). This reveals an important principle of Christian ethics: the outward appearance of a good action is not the only thing that matters. The attitude and motivation behind an action are also important.",
   'In Question 2, Paul describes Onesimus as his "very heart." The Greek expression uses a word associated with deep inward feelings and affection. It communicates how precious Onesimus had become to Paul. Onesimus was not simply someone who could help Paul with practical tasks. He was someone Paul deeply loved.',
   "Question 4 highlights Paul's request that Philemon welcome Onesimus as he would welcome Paul himself (v. 17). Paul was willing to use his own relationship with Philemon to advocate for Onesimus and encourage reconciliation.",
   "As you discuss these questions, help your child think about how love can shape the way we speak and respond to others. However, Wednesday is primarily about understanding Paul's intentions. There is no need to rush immediately into personal application. Allow your child time to discover the meaning behind Paul's words."],
  insight:["Paul's appeal demonstrates the relationship between love, authority, and willing obedience. Rather than relying only on his authority to secure Philemon's compliance, Paul encouraged a response motivated by love.",
   "This principle also has implications for Christian parenting. Our goal is not merely to produce outwardly correct behavior. We want our children to gradually understand why certain actions reflect God's character and to develop the ability to make thoughtful, willing choices rooted in faith."]},
 thu:{day:'Thursday',name:"God's Heart",sub:"Getting to Know God's Heart!",title:'Relationships Made New in Jesus Christ',
  focus:"Connecting Philemon's story to the larger message of the gospel",
  body:['Thursday invites children to connect the events in Philemon with the broader biblical story of salvation and reconciliation.',
   'Question 1 focuses on Philemon 1:16, where Paul asks Philemon to receive Onesimus not merely as a slave, but as <b>a beloved brother</b> in Christ.',
   "In Roman society, enslaved people and their owners had very different social positions and legal rights. However, Paul emphasizes that Onesimus's new identity in Christ should change the way Philemon sees and treats him.",
   "This reveals an important truth: the gospel does not simply transform a person's inner life. It also transforms the way we relate to others.",
   "Help your child understand that being a “beloved brother” means more than simply being friendly. It means recognizing and welcoming one another as valued members of God's family through Jesus Christ.",
   "Question 2 introduces Galatians 3:28, which teaches that believers from different backgrounds are one in Christ Jesus. In the ancient world, distinctions of ethnicity, social status, and gender strongly influenced how people viewed and treated one another. Yet Paul teaches that these differences do not prevent believers from belonging together to Christ. The gospel does not mean that every human difference disappears. Rather, those differences should not become barriers to recognizing one another as valued members of God's family.",
   "Question 3 compares Paul's willingness to take responsibility for Onesimus's debt with Jesus' sacrifice for our sins. Paul offered to assume the cost of what Onesimus might owe. Jesus Christ gave Himself for our sins through His death on the cross.",
   "Although Paul's action is not equivalent to Christ's saving work, it helps us recognize how sacrificial love can be expressed in human relationships. The gospel invites us not only to receive God's love but also to reflect that love in the way we treat others.",
   'Question 4 asks children how Philemon and Onesimus should treat one another as believers in Jesus. Children may respond with ideas such as love, respect, forgiveness, or welcoming one another as brothers. Help them understand the reason behind these responses: both men now belonged to Christ.'],
  insight:["Philemon demonstrates that the gospel does not remain only within a person's private spiritual life. It has implications for the relationships and social structures in which people live.",
   "Within a society shaped by the distinction between enslaved people and owners, Paul called Philemon to recognize Onesimus as a beloved brother in Christ. This request challenges the assumption that social position should determine a person's worth or the love and respect that person receives.",
   'As you guide your child, avoid reducing this passage to a simple moral instruction such as "Be nice to others." The foundation of Christian love is the gospel: We love because Christ first loved us. Our actions are meant to flow from this truth.']},
 fri:{day:'Friday',name:'Into My Life',sub:'How Should I Live?',title:'Living Out the Love of Jesus',
  focus:'Applying the gospel to everyday relationships',
  body:['On Friday, children bring what they have learned throughout the week into their relationships with others.',
   'Question 1 presents a situation in which a child continues to be labeled as bad because of a past mistake. The purpose is not to teach that wrongdoing should be ignored or excused. Rather, it is to help children recognize that a person\'s identity and value should not be reduced to something they have done wrong. This connects with Paul\'s request that Philemon receive Onesimus as a beloved brother rather than viewing him only through his former position or past circumstances.',
   'Question 2 encourages children to identify words that can help restore a relationship after an argument. Expressions such as "I\'m sorry," "I\'ll listen to you," and "I want us to be friends again" represent important aspects of reconciliation: admitting wrongdoing, listening with understanding, and expressing a desire for peace.',
   'At the same time, be careful not to teach children that every conflict must result in immediate reconciliation. Acknowledging wrongdoing and offering forgiveness are important, but forgiveness does not automatically restore trust. If someone repeatedly hurts a child or behaves in an unsafe way, the child should know that seeking help from a parent or trusted adult is appropriate and necessary.',
   'Question 3 invites children to choose one person to whom they can show love and one specific action they can take. Encourage your child to think of simple and realistic ways to practice love. They might greet someone who often feels left out, invite a classmate to play, listen patiently to a sibling, or acknowledge a mistake and offer a sincere apology.',
   'The goal is not to accomplish something impressive. Instead, help your child understand that even small actions can become meaningful expressions of the love they have received from Jesus.',
   "Most importantly, children should never feel that they must perform loving actions in order to earn God's love. We do not love others to make God love us. We love because God has already loved us in Christ."],
  insight:['Faithful application of Scripture must grow out of the meaning of the passage itself. The central message of Philemon is not simply that Christians should be kind. It is that our new identity in Christ changes how we understand and relate to other people.',
   "Therefore, Friday's activities should not become merely a checklist of good behavior. Instead, they should provide opportunities for children to respond to the gospel through thoughtful and loving actions."]}
};
/* storybook cover for #32: a smiling letter (Paul's letter) with a heart seal, two little heart friends, sun, cloud and stickers */
BOOK_ART.cuteLetter=function(){
 var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
 var HP='M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z';
 var heart=function(x,y,s,c){return O('<path d="'+HP+'" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
 var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
 var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
 var fl=function(x,y,r,c){var h='',i,a;for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
 var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
 var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
 /* little heart friend: white sticker edge, coloured heart and a smiling face */
 var friend=function(x,y,c){return '<g>'+heart(x,y,2.5,c)+face(x,y-2,.62)+'</g>';};
 return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('하트 도장이 찍힌 웃는 편지와 하트 친구들 그림')+'">'+
 /* rainbow (same family as the other covers) */
 '<g fill="none" stroke-linecap="round"><path d="M60 168a90 90 0 0 1 180 0" stroke="#FFFFFF" stroke-width="44"/><path d="M68 168a82 82 0 0 1 164 0" stroke="#F7B8B0" stroke-width="12"/><path d="M80 168a70 70 0 0 1 140 0" stroke="#FBE3A0" stroke-width="12"/><path d="M92 168a58 58 0 0 1 116 0" stroke="#C6E2B0" stroke-width="12"/></g>'+
 cloud(70,172,1.05)+cloud(232,172,1.05)+
 /* sun */
 '<g stroke-linecap="round"><g stroke="#FFFFFF" stroke-width="10"><path d="M44 12v-6M44 82v6M9 47H3M79 47h6M19 22l-4-4M69 72l4 4M69 22l4-4M19 72l-4 4"/></g><g stroke="#F8C548" stroke-width="5"><path d="M44 12v-6M44 82v6M9 47H3M79 47h6M19 22l-4-4M69 72l4 4M69 22l4-4M19 72l-4 4"/></g></g>'+
 '<circle cx="44" cy="47" r="27" fill="#FFFFFF"/><circle cx="44" cy="47" r="22" fill="#FCD866"/>'+face(44,45,.9)+
 /* sleepy cloud */
 '<path d="M218 58a12 12 0 0 1 4-22 16 16 0 0 1 30-6 13 13 0 0 1 22 12 10 10 0 0 1-2 16z" fill="rgba(79,111,150,.14)" transform="translate(2 4)"/>'+O('<path d="M218 58a12 12 0 0 1 4-22 16 16 0 0 1 30-6 13 13 0 0 1 22 12 10 10 0 0 1-2 16z"/>','#FFFFFF')+
 '<path d="M236 44q3 3 6 0M252 44q3 3 6 0" fill="none" stroke="#3A2620" stroke-width="1.8" stroke-linecap="round"/><circle cx="234" cy="50" r="2.8" fill="#F7A39A"/><circle cx="260" cy="50" r="2.8" fill="#F7A39A"/>'+
 /* the letter: open pink flap behind, paper peeking out, cream envelope pocket with a heart seal and a smile */
 '<rect x="98" y="86" width="108" height="90" rx="18" fill="rgba(79,111,150,.16)" transform="translate(3 5)"/>'+
 '<path d="M92 92 150 50l58 42z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/><path d="M98 92 150 55l52 37z" fill="#F6B8C4"/>'+
 '<rect x="112" y="46" width="76" height="70" rx="9" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="6"/><rect x="114" y="48" width="72" height="66" rx="8" fill="#FFFDF4"/>'+
 '<path d="M124 62h52M124 72h44M124 82h50" stroke="#E6DACA" stroke-width="3.4" stroke-linecap="round"/><path d="M150 92s-5-3-5-6a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3-5 6-5 6z" fill="#F2A79E"/>'+
 '<path d="M92 92v62a20 20 0 0 0 20 20h76a20 20 0 0 0 20-20V92l-58 40z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"/>'+
 '<path d="M98 97v56a16 16 0 0 0 16 16h72a16 16 0 0 0 16-16V97l-52 36z" fill="#FFF3E2"/>'+
 '<path d="M100 164l38-26M200 164l-38-26" stroke="#F3DFC4" stroke-width="3" stroke-linecap="round"/>'+
 heart(150,128,1.35,'#E8628F')+
 face(150,152,.95)+
 /* heart friends on both sides */
 friend(62,128,'#F2A79E')+friend(238,128,'#B7A8EE')+
 /* stickers */
 star(78,92,9,'#FCD866')+star(228,94,8,'#9CCBE8')+
 fl(258,190,6,'#F2A79E')+fl(40,192,6,'#9CCBE8')+
 spark(108,34,1.1,'#FFFFFF')+spark(196,30,.9,'#FCD866')+spark(214,112,.7,'#FFFFFF')+spark(88,118,.7,'#FFFFFF')+
 '</svg>';
};
var BOOK32={id:'phm-1-10-18',no:32,ch:1,book:['빌레몬서','Philemon'],title:'사랑받는 형제',ref:'빌레몬서 1:10-18',verses:VERSES32,art:'cuteLetter'};
var MEM32={id:'phm-1-16a',vi:6,
 ko:['이 후로는','종과 같이 대하지 아니하고','종 이상으로','곧 사랑 받는','형제로 둘 자라'],
 en:['no longer as a bondservant','but more than a bondservant,','as a beloved brother']};
var PACK32={no:32,start:new Date(2026,9,26),code:'phm',
 title:'사랑받는 형제',titleEn:'A Beloved Brother',
 ref:'빌레몬서 1:10-18',refEn:'Philemon 1:10–18',
 memRef:'빌레몬서 1:16상',memRefEn:'Philemon 1:16a',
 mem:'이 후로는 종과 같이 대하지 아니하고 종 이상으로 곧 사랑 받는 형제로 둘 자라',memEn:'No longer as a bondservant but more than a bondservant, as a beloved brother.',
 verses:VERSES32,lessons:LESSONS32,lessonsEn:LESSONS32_EN,pg:PG32,pgEn:PG32_EN,book:BOOK32,memo:MEM32,bible:BIBLE32};

BOOK_ART.cuteKite=function(){
 var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
 var HP='M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z';
 var heart=function(x,y,s,c){return O('<path d="'+HP+'" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
 var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
 var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
 var fl=function(x,y,r,c){var h='',i,a;for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
 var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
 var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
 /* little heart friend: white sticker edge, coloured heart and a smiling face */
 var friend=function(x,y,c){return '<g>'+heart(x,y,2.5,c)+face(x,y-2,.62)+'</g>';};
 var leaf=function(x,y,r,c){return '<g transform="translate('+x+' '+y+') rotate('+r+')">'+O('<path d="M0-10C7-6 9 4 0 11C-9 4-7-6 0-10z"/>',c)+'<path d="M0-6V8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>';};
 var swirl=function(d){return '<path d="'+d+'" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/><path d="'+d+'" fill="none" stroke="#9CCBE8" stroke-width="3.4" stroke-linecap="round"/>';};
 return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('바람에 날아가는 웃는 연과 하트 리본, 나뭇잎 그림')+'">'+
 '<g fill="none" stroke-linecap="round"><path d="M60 168a90 90 0 0 1 180 0" stroke="#FFFFFF" stroke-width="44"/><path d="M68 168a82 82 0 0 1 164 0" stroke="#F7B8B0" stroke-width="12"/><path d="M80 168a70 70 0 0 1 140 0" stroke="#FBE3A0" stroke-width="12"/><path d="M92 168a58 58 0 0 1 116 0" stroke="#C6E2B0" stroke-width="12"/></g>'+
 cloud(70,172,1.05)+cloud(232,172,1.05)+
 '<g stroke-linecap="round"><g stroke="#FFFFFF" stroke-width="10"><path d="M44 12v-6M44 82v6M9 47H3M79 47h6M19 22l-4-4M69 72l4 4M69 22l4-4M19 72l-4 4"/></g><g stroke="#F8C548" stroke-width="5"><path d="M44 12v-6M44 82v6M9 47H3M79 47h6M19 22l-4-4M69 72l4 4M69 22l4-4M19 72l-4 4"/></g></g>'+
 '<circle cx="44" cy="47" r="27" fill="#FFFFFF"/><circle cx="44" cy="47" r="22" fill="#FCD866"/>'+face(44,45,.9)+
 /* the wind: a puffy cloud blowing curly swirls toward the kite */
 '<path d="M218 58a12 12 0 0 1 4-22 16 16 0 0 1 30-6 13 13 0 0 1 22 12 10 10 0 0 1-2 16z" fill="rgba(79,111,150,.14)" transform="translate(2 4)"/>'+O('<path d="M218 58a12 12 0 0 1 4-22 16 16 0 0 1 30-6 13 13 0 0 1 22 12 10 10 0 0 1-2 16z"/>','#FFFFFF')+
 '<path d="M236 42q3 3 6 0M252 42q3 3 6 0" fill="none" stroke="#3A2620" stroke-width="1.8" stroke-linecap="round"/><circle cx="234" cy="49" r="2.8" fill="#F7A39A"/><circle cx="260" cy="49" r="2.8" fill="#F7A39A"/><ellipse cx="247" cy="50" rx="3" ry="3.6" fill="#3A2620"/>'+
 swirl('M214 60c-12 2-20-6-30-2')+swirl('M214 70c-14 4-24-2-36 2c-8 3-12 8-20 6')+
 /* the kite with a smiling face and a heart-ribbon tail */
 '<path d="M150 118c-12 14 12 24 0 38s12 22 2 32" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/><path d="M150 118c-12 14 12 24 0 38s12 22 2 32" fill="none" stroke="#B79A8A" stroke-width="2.6" stroke-linecap="round"/>'+
 '<path d="M150 22 192 72 150 122 108 72z" fill="rgba(79,111,150,.16)" transform="translate(3 5)"/>'+
 '<path d="M150 22 192 72 150 122 108 72z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/>'+
 '<path d="M150 28 186 72 150 116 114 72z" fill="#F6B8C4"/><path d="M150 28 186 72 150 72z" fill="#FBE3A0"/><path d="M114 72 150 72 150 116z" fill="#C6E2B0"/>'+
 '<path d="M150 28V116M114 72H186" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".85"/>'+
 face(150,78,.8)+
 heart(144,138,.85,'#F2A79E')+heart(156,163,.85,'#B7A8EE')+heart(147,186,.85,'#FCD866')+
 /* leaves and stickers dancing in the wind */
 leaf(70,104,-30,'#A9C66F')+leaf(96,138,25,'#C6E2B0')+leaf(250,118,40,'#A9C66F')+leaf(222,150,-20,'#E3B35A')+
 star(80,70,9,'#FCD866')+star(228,98,8,'#9CCBE8')+
 fl(258,190,6,'#F2A79E')+fl(40,192,6,'#9CCBE8')+
 spark(108,34,1.1,'#FFFFFF')+spark(196,30,.9,'#FCD866')+spark(206,126,.7,'#FFFFFF')+spark(90,176,.7,'#FFFFFF')+
 '</svg>';
};
BOOK_ART.cuteHelpers=function(){
 var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
 var HP='M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z';
 var heart=function(x,y,s,c){return O('<path d="'+HP+'" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
 var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
 var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
 var fl=function(x,y,r,c){var h='',i,a;for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
 var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
 var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
 var leaf=function(x,y,r,c){return '<g transform="translate('+x+' '+y+') rotate('+r+')">'+O('<path d="M0-10C7-6 9 4 0 11C-9 4-7-6 0-10z"/>',c)+'<path d="M0-6V8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>';};
 /* a fluffy little lamb: cloud-like wool, round face, tiny legs */
 var lamb=function(x,y,s){var w='',b=[[-17,-5,10],[-5,-12,11],[9,-9,10],[18,1,9],[-18,6,9],[0,8,11]],i;
  w+='<g stroke="#8A6A58" stroke-width="'+(3.6*s)+'" stroke-linecap="round"><path d="M'+(x-9*s)+' '+(y+14*s)+'v'+(10*s)+'M'+(x+9*s)+' '+(y+14*s)+'v'+(10*s)+'"/></g>';
  for(i=0;i<b.length;i++)w+='<circle cx="'+(x+b[i][0]*s)+'" cy="'+(y+b[i][1]*s)+'" r="'+(b[i][2]*s)+'" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="'+(6*s)+'"/>';
  for(i=0;i<b.length;i++)w+='<circle cx="'+(x+b[i][0]*s)+'" cy="'+(y+b[i][1]*s)+'" r="'+(b[i][2]*s)+'" fill="#FFF8EE"/>';
  w+='<ellipse cx="'+(x+28*s)+'" cy="'+(y+3*s)+'" rx="'+(10*s)+'" ry="'+(9.5*s)+'" fill="#F3CDAE" stroke="#FFFFFF" stroke-width="'+(5*s)+'"/><ellipse cx="'+(x+28*s)+'" cy="'+(y+3*s)+'" rx="'+(10*s)+'" ry="'+(9.5*s)+'" fill="#F3CDAE"/>';
  w+='<ellipse cx="'+(x+20*s)+'" cy="'+(y-3*s)+'" rx="'+(4*s)+'" ry="'+(6*s)+'" fill="#E8B896" transform="rotate(-25 '+(x+20*s)+' '+(y-3*s)+')"/>';
  w+='<circle cx="'+(x+31*s)+'" cy="'+(y+1*s)+'" r="'+(1.7*s)+'" fill="#3A2620"/><circle cx="'+(x+26*s)+'" cy="'+(y+1*s)+'" r="'+(1.7*s)+'" fill="#3A2620"/><circle cx="'+(x+34*s)+'" cy="'+(y+6*s)+'" r="'+(2.6*s)+'" fill="#F7A39A" opacity=".8"/><path d="M'+(x+27*s)+' '+(y+7*s)+'q'+(2*s)+' '+(2*s)+' '+(4*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.3*s)+'" stroke-linecap="round"/>';
  return w;};
 /* a round loaf of bread to share */
 var bread=function(x,y,s){var d='M'+(x-26*s)+' '+(y+10*s)+'C'+(x-28*s)+' '+(y-12*s)+' '+(x-10*s)+' '+(y-20*s)+' '+x+' '+(y-20*s)+'S'+(x+28*s)+' '+(y-12*s)+' '+(x+26*s)+' '+(y+10*s)+'Q'+(x+26*s)+' '+(y+16*s)+' '+(x+18*s)+' '+(y+16*s)+'H'+(x-18*s)+'Q'+(x-26*s)+' '+(y+16*s)+' '+(x-26*s)+' '+(y+10*s)+'z';
  return O('<path d="'+d+'"/>','#E9B26B')+'<path d="M'+(x-14*s)+' '+(y-8*s)+'l'+(5*s)+' '+(9*s)+'M'+x+' '+(y-12*s)+'l'+(5*s)+' '+(10*s)+'M'+(x+13*s)+' '+(y-8*s)+'l'+(5*s)+' '+(9*s)+'" stroke="#F8DDA8" stroke-width="'+(3.2*s)+'" stroke-linecap="round" fill="none"/>';};
 return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('웃는 큰 하트와 아기 양, 빵, 꽃 그림')+'">'+
 /* soft green hill and a sky with clouds */
 '<ellipse cx="150" cy="214" rx="190" ry="48" fill="#DDEBC6"/><ellipse cx="150" cy="224" rx="190" ry="44" fill="#C6E2B0"/>'+
 cloud(60,48,.9)+cloud(244,40,.8)+
 '<g stroke-linecap="round"><g stroke="#FFFFFF" stroke-width="9"><path d="M150 8v-3M150 88v3M110 48h-3M190 48h3"/></g></g>'+
 /* the big smiling heart */
 '<path d="M150 188C84 150 54 112 54 80a44 44 0 0 1 96-8 44 44 0 0 1 96 8c0 32-30 70-96 108z" fill="rgba(79,111,150,.15)" transform="translate(3 5)"/>'+
 heart(150,102,8.4,'#F2A79E')+
 '<ellipse cx="108" cy="80" rx="9" ry="14" fill="#FFFFFF" opacity=".5" transform="rotate(25 108 80)"/>'+
 face(150,100,1.45)+
 /* friends around the heart */
 lamb(56,168,.95)+bread(238,176,1)+
 heart(36,86,1.5,'#B7A8EE')+heart(264,98,1.5,'#FCD866')+heart(222,24,1.2,'#F2A79E')+
 leaf(100,200,-30,'#A9C66F')+leaf(196,202,28,'#C6E2B0')+leaf(278,150,40,'#A9C66F')+
 star(86,30,9,'#FCD866')+star(214,70,8,'#9CCBE8')+
 fl(150,206,6,'#F2A79E')+fl(24,200,6,'#9CCBE8')+fl(284,200,6,'#F8C548')+
 spark(120,22,1.1,'#FFFFFF')+spark(184,18,.9,'#FCD866')+spark(40,120,.8,'#FFFFFF')+spark(270,60,.8,'#FFFFFF')+
 '</svg>';
};
BOOK_ART.lovingPrayer=function(){
 var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
 var HP='M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z';
 var heart=function(x,y,s,c){return O('<path d="'+HP+'" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
 var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
 var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
 var fl=function(x,y,r,c){var h='',i,a;for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
 var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
 var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
 var leaf=function(x,y,r,c){return '<g transform="translate('+x+' '+y+') rotate('+r+')">'+O('<path d="M0-10C7-6 9 4 0 11C-9 4-7-6 0-10z"/>',c)+'<path d="M0-6V8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>';};
 /* a fluffy little lamb: cloud-like wool, round face, tiny legs */
 var lamb=function(x,y,s){var w='',b=[[-17,-5,10],[-5,-12,11],[9,-9,10],[18,1,9],[-18,6,9],[0,8,11]],i;
  w+='<g stroke="#8A6A58" stroke-width="'+(3.6*s)+'" stroke-linecap="round"><path d="M'+(x-9*s)+' '+(y+14*s)+'v'+(10*s)+'M'+(x+9*s)+' '+(y+14*s)+'v'+(10*s)+'"/></g>';
  for(i=0;i<b.length;i++)w+='<circle cx="'+(x+b[i][0]*s)+'" cy="'+(y+b[i][1]*s)+'" r="'+(b[i][2]*s)+'" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="'+(6*s)+'"/>';
  for(i=0;i<b.length;i++)w+='<circle cx="'+(x+b[i][0]*s)+'" cy="'+(y+b[i][1]*s)+'" r="'+(b[i][2]*s)+'" fill="#FFF8EE"/>';
  w+='<ellipse cx="'+(x+28*s)+'" cy="'+(y+3*s)+'" rx="'+(10*s)+'" ry="'+(9.5*s)+'" fill="#F3CDAE" stroke="#FFFFFF" stroke-width="'+(5*s)+'"/><ellipse cx="'+(x+28*s)+'" cy="'+(y+3*s)+'" rx="'+(10*s)+'" ry="'+(9.5*s)+'" fill="#F3CDAE"/>';
  w+='<ellipse cx="'+(x+20*s)+'" cy="'+(y-3*s)+'" rx="'+(4*s)+'" ry="'+(6*s)+'" fill="#E8B896" transform="rotate(-25 '+(x+20*s)+' '+(y-3*s)+')"/>';
  w+='<circle cx="'+(x+31*s)+'" cy="'+(y+1*s)+'" r="'+(1.7*s)+'" fill="#3A2620"/><circle cx="'+(x+26*s)+'" cy="'+(y+1*s)+'" r="'+(1.7*s)+'" fill="#3A2620"/><circle cx="'+(x+34*s)+'" cy="'+(y+6*s)+'" r="'+(2.6*s)+'" fill="#F7A39A" opacity=".8"/><path d="M'+(x+27*s)+' '+(y+7*s)+'q'+(2*s)+' '+(2*s)+' '+(4*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.3*s)+'" stroke-linecap="round"/>';
  return w;};
 /* a round loaf of bread to share */
 var bread=function(x,y,s){var d='M'+(x-26*s)+' '+(y+10*s)+'C'+(x-28*s)+' '+(y-12*s)+' '+(x-10*s)+' '+(y-20*s)+' '+x+' '+(y-20*s)+'S'+(x+28*s)+' '+(y-12*s)+' '+(x+26*s)+' '+(y+10*s)+'Q'+(x+26*s)+' '+(y+16*s)+' '+(x+18*s)+' '+(y+16*s)+'H'+(x-18*s)+'Q'+(x-26*s)+' '+(y+16*s)+' '+(x-26*s)+' '+(y+10*s)+'z';
  return O('<path d="'+d+'"/>','#E9B26B')+'<path d="M'+(x-14*s)+' '+(y-8*s)+'l'+(5*s)+' '+(9*s)+'M'+x+' '+(y-12*s)+'l'+(5*s)+' '+(10*s)+'M'+(x+13*s)+' '+(y-8*s)+'l'+(5*s)+' '+(9*s)+'" stroke="#F8DDA8" stroke-width="'+(3.2*s)+'" stroke-linecap="round" fill="none"/>';};

 var kid=function(x,y,hair,shirt,flip){return O('<ellipse cx="'+x+'" cy="'+(y+34)+'" rx="25" ry="20"/>',shirt)+O('<circle cx="'+x+'" cy="'+y+'" r="23"/>','#F9D9B5')+'<path d="M'+(x-23)+' '+(y-2)+'a23 23 0 0 1 46 0q-10-13-23-11q-13-2-23 11z" fill="'+hair+'"/>'+face(x,y+5,.85);};
 var flame=function(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0-22c3 9 15 12 15 26a15 15 0 0 1-30 0c0-7 4-11 8-14 0 4 2 6 4 6-3-8-2-15 3-18z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/><path d="M0-22c3 9 15 12 15 26a15 15 0 0 1-30 0c0-7 4-11 8-14 0 4 2 6 4 6-3-8-2-15 3-18z" fill="#F59B4B"/><path d="M0-4c2 6 8 8 8 15a8 8 0 0 1-16 0c0-5 3-7 5-9 0 2 1 3 3 3z" fill="#FBD36A"/></g>';};
 return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('큰 하트와 불꽃, 서로 사랑하는 두 아이와 빵 그림')+'">'+
 '<ellipse cx="150" cy="214" rx="190" ry="48" fill="#DDEBC6"/><ellipse cx="150" cy="224" rx="190" ry="44" fill="#C6E2B0"/>'+
 cloud(58,40,.85)+cloud(246,34,.75)+
 '<path d="'+HP+'" transform="translate(150 108) scale(8.2)" fill="#F2A79E" stroke="#FFFFFF" stroke-width=".9" stroke-linejoin="round"/>'+
 '<ellipse cx="108" cy="86" rx="9" ry="14" fill="#FFFFFF" opacity=".5" transform="rotate(25 108 86)"/>'+
 face(150,106,1.4)+flame(150,30,.95)+
 kid(48,150,'#6B4A3A','#9CCBE8')+kid(252,150,'#3A2620','#F7C873')+
 bread(150,204,.8)+
 heart(30,76,1.3,'#B7A8EE')+heart(272,82,1.3,'#FCD866')+heart(92,196,1,'#F2A79E')+heart(208,196,1,'#B7A8EE')+
 leaf(18,196,-30,'#A9C66F')+leaf(284,194,30,'#A9C66F')+
 star(96,22,8,'#FCD866')+star(206,24,7,'#9CCBE8')+
 fl(112,208,5,'#F8C548')+fl(188,208,5,'#F2A79E')+
 spark(70,60,.9,'#FFFFFF')+spark(232,58,.9,'#FCD866')+spark(120,14,.8,'#FFFFFF')+
 '</svg>';
};
BOOK_ART.waitingHope=function(){
 var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
 var HP='M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z';
 var heart=function(x,y,s,c){return O('<path d="'+HP+'" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
 var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
 var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
 var fl=function(x,y,r,c){var h='',i,a;for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
 var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
 var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
 var leaf=function(x,y,r,c){return '<g transform="translate('+x+' '+y+') rotate('+r+')">'+O('<path d="M0-10C7-6 9 4 0 11C-9 4-7-6 0-10z"/>',c)+'<path d="M0-6V8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>';};
 /* a fluffy little lamb: cloud-like wool, round face, tiny legs */
 var lamb=function(x,y,s){var w='',b=[[-17,-5,10],[-5,-12,11],[9,-9,10],[18,1,9],[-18,6,9],[0,8,11]],i;
  w+='<g stroke="#8A6A58" stroke-width="'+(3.6*s)+'" stroke-linecap="round"><path d="M'+(x-9*s)+' '+(y+14*s)+'v'+(10*s)+'M'+(x+9*s)+' '+(y+14*s)+'v'+(10*s)+'"/></g>';
  for(i=0;i<b.length;i++)w+='<circle cx="'+(x+b[i][0]*s)+'" cy="'+(y+b[i][1]*s)+'" r="'+(b[i][2]*s)+'" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="'+(6*s)+'"/>';
  for(i=0;i<b.length;i++)w+='<circle cx="'+(x+b[i][0]*s)+'" cy="'+(y+b[i][1]*s)+'" r="'+(b[i][2]*s)+'" fill="#FFF8EE"/>';
  w+='<ellipse cx="'+(x+28*s)+'" cy="'+(y+3*s)+'" rx="'+(10*s)+'" ry="'+(9.5*s)+'" fill="#F3CDAE" stroke="#FFFFFF" stroke-width="'+(5*s)+'"/><ellipse cx="'+(x+28*s)+'" cy="'+(y+3*s)+'" rx="'+(10*s)+'" ry="'+(9.5*s)+'" fill="#F3CDAE"/>';
  w+='<ellipse cx="'+(x+20*s)+'" cy="'+(y-3*s)+'" rx="'+(4*s)+'" ry="'+(6*s)+'" fill="#E8B896" transform="rotate(-25 '+(x+20*s)+' '+(y-3*s)+')"/>';
  w+='<circle cx="'+(x+31*s)+'" cy="'+(y+1*s)+'" r="'+(1.7*s)+'" fill="#3A2620"/><circle cx="'+(x+26*s)+'" cy="'+(y+1*s)+'" r="'+(1.7*s)+'" fill="#3A2620"/><circle cx="'+(x+34*s)+'" cy="'+(y+6*s)+'" r="'+(2.6*s)+'" fill="#F7A39A" opacity=".8"/><path d="M'+(x+27*s)+' '+(y+7*s)+'q'+(2*s)+' '+(2*s)+' '+(4*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.3*s)+'" stroke-linecap="round"/>';
  return w;};
 /* a round loaf of bread to share */
 var bread=function(x,y,s){var d='M'+(x-26*s)+' '+(y+10*s)+'C'+(x-28*s)+' '+(y-12*s)+' '+(x-10*s)+' '+(y-20*s)+' '+x+' '+(y-20*s)+'S'+(x+28*s)+' '+(y-12*s)+' '+(x+26*s)+' '+(y+10*s)+'Q'+(x+26*s)+' '+(y+16*s)+' '+(x+18*s)+' '+(y+16*s)+'H'+(x-18*s)+'Q'+(x-26*s)+' '+(y+16*s)+' '+(x-26*s)+' '+(y+10*s)+'z';
  return O('<path d="'+d+'"/>','#E9B26B')+'<path d="M'+(x-14*s)+' '+(y-8*s)+'l'+(5*s)+' '+(9*s)+'M'+x+' '+(y-12*s)+'l'+(5*s)+' '+(10*s)+'M'+(x+13*s)+' '+(y-8*s)+'l'+(5*s)+' '+(9*s)+'" stroke="#F8DDA8" stroke-width="'+(3.2*s)+'" stroke-linecap="round" fill="none"/>';};


 var kid=function(x,y,hair,shirt){return O('<ellipse cx="'+x+'" cy="'+(y+34)+'" rx="25" ry="20"/>',shirt)+O('<circle cx="'+x+'" cy="'+y+'" r="23"/>','#F9D9B5')+'<path d="M'+(x-23)+' '+(y-2)+'a23 23 0 0 1 46 0q-10-13-23-11q-13-2-23 11z" fill="'+hair+'"/>'+face(x,y+5,.85);};
 var rays='';for(var i=0;i<16;i++){var a=i*Math.PI/8,x1=150+Math.cos(a)*68,y1=104+Math.sin(a)*68,x2=150+Math.cos(a)*(i%2?78:84),y2=104+Math.sin(a)*(i%2?78:84);rays+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="#F8C548" stroke-width="5" stroke-linecap="round"/>';}
 var ticks='';for(var j=0;j<12;j++){var b=j*Math.PI/6,tx=150+Math.cos(b)*37,ty=104+Math.sin(b)*37;ticks+='<circle cx="'+tx.toFixed(1)+'" cy="'+ty.toFixed(1)+'" r="'+(j%3?2:3.2)+'" fill="#B98A4A"/>';}
 return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('시계와 떠오르는 해, 기다리는 두 아이 그림')+'">'+
 '<ellipse cx="150" cy="214" rx="190" ry="48" fill="#DDEBC6"/><ellipse cx="150" cy="224" rx="190" ry="44" fill="#C6E2B0"/>'+
 cloud(52,38,.85)+cloud(250,30,.75)+rays+
 '<circle cx="150" cy="104" r="62" fill="#FCD866"/>'+
 '<circle cx="150" cy="104" r="52" fill="#FFF8E6" stroke="#FFFFFF" stroke-width="5"/><circle cx="150" cy="104" r="50" fill="none" stroke="#E7B65A" stroke-width="5"/>'+ticks+
 '<line x1="150" y1="104" x2="150" y2="76" stroke="#7A5A3A" stroke-width="5" stroke-linecap="round"/><line x1="150" y1="104" x2="170" y2="112" stroke="#7A5A3A" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="104" r="5" fill="#F2A79E"/>'+
 heart(150,128,1.1,'#F2A79E')+
 kid(46,152,'#6B4A3A','#9CCBE8')+kid(254,152,'#3A2620','#F2A79E')+
 heart(26,92,1.2,'#B7A8EE')+heart(276,92,1.2,'#FCD866')+
 leaf(18,198,-30,'#A9C66F')+leaf(284,196,30,'#A9C66F')+leaf(96,206,-20,'#A9C66F')+leaf(204,206,20,'#A9C66F')+
 fl(112,204,5,'#F8C548')+fl(188,204,5,'#F2A79E')+fl(150,208,5,'#B7A8EE')+
 star(88,22,8,'#FCD866')+star(212,20,7,'#9CCBE8')+
 spark(76,60,.9,'#FFFFFF')+spark(226,64,.9,'#FCD866')+spark(122,14,.8,'#FFFFFF')+
 '</svg>';
};
BOOK_ART.madeAll=function(){
 var O=function(shape,fill,extra){return shape.replace('/>',' fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>')+shape.replace('/>',' fill="'+fill+'"'+(extra||'')+'/>');};
 var HP='M0 7S-8 2.2-8-3a4.2 4.2 0 0 1 8-1.8A4.2 4.2 0 0 1 8-3c0 5.2-8 10-8 10z';
 var heart=function(x,y,s,c){return O('<path d="'+HP+'" transform="translate('+x+' '+y+') scale('+s+')"/>',c);};
 var star=function(x,y,r,c){var p='';for(var i=0;i<10;i++){var a=(i*36-90)*Math.PI/180,rr=i%2?r*.5:r;p+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1);}return O('<path d="'+p+'z"/>',c,' stroke="'+c+'" stroke-width="2" stroke-linejoin="round"');};
 var spark=function(x,y,s,c){return '<path d="m'+x+' '+(y-6*s)+' '+(1.6*s)+' '+(4.4*s)+' '+(4.4*s)+' '+(1.6*s)+'-'+(4.4*s)+' '+(1.6*s)+'L'+x+' '+(y+6*s)+'l-'+(1.6*s)+'-'+(4.4*s)+'-'+(4.4*s)+'-'+(1.6*s)+' '+(4.4*s)+'-'+(1.6*s)+'z" fill="'+c+'"/>';};
 var fl=function(x,y,r,c){var h='',i,a;for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+(r+3.5).toFixed(1)+'" fill="#FFFFFF"/>';}for(i=0;i<5;i++){a=(i*72-90)*Math.PI/180;h+='<circle cx="'+(x+r*1.1*Math.cos(a)).toFixed(1)+'" cy="'+(y+r*1.1*Math.sin(a)).toFixed(1)+'" r="'+r+'" fill="'+c+'"/>';}return h+'<circle cx="'+x+'" cy="'+y+'" r="'+(r*.85).toFixed(1)+'" fill="#FCD866"/>';};
 var face=function(x,y,s){return '<circle cx="'+(x-6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x+6*s)+'" cy="'+y+'" r="'+(2.6*s)+'" fill="#3A2620"/><circle cx="'+(x-6.8*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x+5.2*s)+'" cy="'+(y-.9*s)+'" r="'+(.9*s)+'" fill="#FFFFFF"/><circle cx="'+(x-11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><circle cx="'+(x+11*s)+'" cy="'+(y+6*s)+'" r="'+(3.4*s)+'" fill="#F7A39A"/><path d="M'+(x-4*s)+' '+(y+5*s)+'q'+(4*s)+' '+(3.6*s)+' '+(8*s)+' 0" fill="none" stroke="#3A2620" stroke-width="'+(1.8*s)+'" stroke-linecap="round"/>';};
 var cloud=function(x,y,s){return O('<path d="M'+(x-26*s)+' '+(y+8*s)+'a'+(10*s)+' '+(10*s)+' 0 0 1 '+(4*s)+'-'+(18*s)+' '+(14*s)+' '+(14*s)+' 0 0 1 '+(26*s)+'-'+(6*s)+' '+(11*s)+' '+(11*s)+' 0 0 1 '+(18*s)+' '+(10*s)+' '+(8*s)+' '+(8*s)+' 0 0 1 -'+(2*s)+' '+(14*s)+'z"/>','#FFFFFF');};
 var leaf=function(x,y,r,c){return '<g transform="translate('+x+' '+y+') rotate('+r+')">'+O('<path d="M0-10C7-6 9 4 0 11C-9 4-7-6 0-10z"/>',c)+'<path d="M0-6V8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>';};

 var bg='M0 0H300V220H0z';
 var rays='';for(var i=0;i<14;i++){var a=(i*360/14-90)*Math.PI/180,x1=150+Math.cos(a)*46,y1=140+Math.sin(a)*46,x2=150+Math.cos(a)*(i%2?66:78),y2=140+Math.sin(a)*(i%2?66:78);rays+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" stroke="#FCD866" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>';}
 var tree=function(x,y,s,c){return '<rect x="'+(x-3*s)+'" y="'+y+'" width="'+(6*s)+'" height="'+(16*s)+'" rx="2" fill="#B9825A"/>'+O('<circle cx="'+x+'" cy="'+(y-4*s)+'" r="'+(15*s)+'"/>',c)+'<circle cx="'+(x-5*s)+'" cy="'+(y-9*s)+'" r="'+(4*s)+'" fill="#FFFFFF" opacity=".35"/>';};
 var baby='<ellipse cx="150" cy="154" rx="30" ry="15" fill="#FFFFFF"/><ellipse cx="150" cy="154" rx="27" ry="12.5" fill="#FFF8EE"/><path d="M128 154q22 10 44 0" fill="none" stroke="#F2C3A0" stroke-width="2" stroke-linecap="round"/>'+O('<circle cx="150" cy="134" r="20"/>','#F9D9B5')+'<path d="M131 130a19 19 0 0 1 38 0q-8-9-19-8q-11-1-19 8z" fill="#8A6A58"/>'+face(150,138,.78)+'<ellipse cx="150" cy="106" rx="19" ry="5.5" fill="none" stroke="#FFFFFF" stroke-width="7"/><ellipse cx="150" cy="106" rx="19" ry="5.5" fill="none" stroke="#F8C548" stroke-width="3.6"/>';
 var manger='<path d="M104 178 94 212M196 178 206 212M104 178 196 212M196 178 104 212" stroke="#8A5A3C" stroke-width="5" stroke-linecap="round"/>'+O('<path d="M92 156H208L192 188H108z"/>','#C99466')+'<path d="M99 166H201M104 176H196" stroke="#A9744B" stroke-width="2.4" stroke-linecap="round"/><path d="M94 157q56 14 112 0" fill="none" stroke="#F8DDA8" stroke-width="5" stroke-linecap="round"/>';
 return '<svg viewBox="0 0 300 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+t('별이 가득한 밤하늘 아래 빛나는 구유 속 아기 그림')+'">'+
 '<rect width="300" height="220" fill="#5A5FA6"/><circle cx="150" cy="130" r="132" fill="#6C71BA"/><circle cx="150" cy="140" r="96" fill="#8389CE"/><circle cx="150" cy="142" r="64" fill="#A7ACE4" opacity=".75"/>'+
 '<ellipse cx="150" cy="226" rx="200" ry="40" fill="#7FA66A"/><ellipse cx="60" cy="222" rx="110" ry="30" fill="#93B97C"/><ellipse cx="250" cy="224" rx="100" ry="28" fill="#93B97C"/>'+
 rays+
 O('<path d="M56 24a22 22 0 1 0 24 26a17 17 0 1 1-24-26z"/>','#FBE9B7')+'<circle cx="52" cy="42" r="2.4" fill="#EBD08C"/><circle cx="64" cy="56" r="1.8" fill="#EBD08C"/>'+
 O('<circle cx="252" cy="40" r="19"/>','#9CCBE8')+'<path d="M243 33q5-4 9 1t-1 8q-5 1-8-3zM256 46q5-2 8 2t-3 6q-5 0-5-8z" fill="#A9C66F"/><ellipse cx="247" cy="34" rx="3" ry="4.5" fill="#FFFFFF" opacity=".5"/>'+
 star(150,34,14,'#FCD866')+spark(120,52,.9,'#FFFFFF')+spark(184,50,.9,'#FFFFFF')+
 spark(92,20,1,'#FFFFFF')+star(206,18,6,'#FCD866')+star(22,92,5,'#FCD866')+spark(284,100,.9,'#FFFFFF')+spark(30,134,.8,'#FFFFFF')+star(272,140,4,'#FCD866')+
 spark(100,100,.8,'#FFFFFF')+spark(204,96,.8,'#FCD866')+
 tree(34,172,1,'#A9C66F')+tree(268,176,.9,'#A9C66F')+tree(64,190,.7,'#C6E2B0')+tree(238,192,.7,'#C6E2B0')+
 baby+manger+
 heart(80,150,1,'#F2A79E')+heart(222,152,1,'#B7A8EE')+
 fl(40,208,5,'#F8C548')+fl(262,208,5,'#F2A79E')+fl(150,212,4.5,'#FFFFFF')+
 '</svg>';
};
var VERSES33=[[1, "믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거니", "Now faith is the assurance of things hoped for, the conviction of things not seen."], [2, "선진들이 이로써 증거를 얻었느니라", "For by it the people of old received their commendation."], [3, "믿음으로 모든 세계가 하나님의 말씀으로 지어진 줄을 우리가 아나니 보이는 것은 나타난 것으로 말미암아 된 것이 아니니라", "By faith we understand that the universe was created by the word of God, so that what is seen was not made out of things that are visible."], [4, "믿음으로 아벨은 가인보다 더 나은 제사를 하나님께 드림으로 의로운 자라 하시는 증거를 얻었으니 하나님이 그 예물에 대하여 증언하심이라 그가 죽었으나 그 믿음으로써 지금도 말하느니라", "By faith Abel offered to God a more acceptable sacrifice than Cain, through which he was commended as righteous, God commending him by accepting his gifts. And through his faith, though he died, he still speaks."], [5, "믿음으로 에녹은 죽음을 보지 않고 옮겨졌으니 하나님이 그를 옮기심으로 다시 보이지 아니하였느니라 그는 옮겨지기 전에 하나님을 기쁘시게 하는 자라 하는 증거를 받았느니라", "By faith Enoch was taken up so that he should not see death, and he was not found, because God had taken him. Now before he was taken he was commended as having pleased God."], [6, "믿음이 없이는 하나님을 기쁘시게 하지 못하나니 하나님께 나아가는 자는 반드시 그가 계신 것과 또한 그가 자기를 찾는 자들에게 상 주시는 이심을 믿어야 할지니라", "And without faith it is impossible to please him, for whoever would draw near to God must believe that he exists and that he rewards those who seek him.", 1]];
var BIBLE33={"heb": {"11": {"1": ["믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거니", "Now faith is the assurance of things hoped for, the conviction of things not seen."], "2": ["선진들이 이로써 증거를 얻었느니라", "For by it the people of old received their commendation."], "3": ["믿음으로 모든 세계가 하나님의 말씀으로 지어진 줄을 우리가 아나니 보이는 것은 나타난 것으로 말미암아 된 것이 아니니라", "By faith we understand that the universe was created by the word of God, so that what is seen was not made out of things that are visible."], "4": ["믿음으로 아벨은 가인보다 더 나은 제사를 하나님께 드림으로 의로운 자라 하시는 증거를 얻었으니 하나님이 그 예물에 대하여 증언하심이라 그가 죽었으나 그 믿음으로써 지금도 말하느니라", "By faith Abel offered to God a more acceptable sacrifice than Cain, through which he was commended as righteous, God commending him by accepting his gifts. And through his faith, though he died, he still speaks."], "5": ["믿음으로 에녹은 죽음을 보지 않고 옮겨졌으니 하나님이 그를 옮기심으로 다시 보이지 아니하였느니라 그는 옮겨지기 전에 하나님을 기쁘시게 하는 자라 하는 증거를 받았느니라", "By faith Enoch was taken up so that he should not see death, and he was not found, because God had taken him. Now before he was taken he was commended as having pleased God."], "6": ["믿음이 없이는 하나님을 기쁘시게 하지 못하나니 하나님께 나아가는 자는 반드시 그가 계신 것과 또한 그가 자기를 찾는 자들에게 상 주시는 이심을 믿어야 할지니라", "And without faith it is impossible to please him, for whoever would draw near to God must believe that he exists and that he rewards those who seek him."]}, "12": {"2": ["믿음의 주요 또 온전하게 하시는 이인 예수를 바라보자 그는 그 앞에 있는 기쁨을 위하여 십자가를 참으사 부끄러움을 개의치 아니하시더니 하나님 보좌 우편에 앉으셨느니라", "looking to Jesus, the founder and perfecter of our faith, who for the joy that was set before him endured the cross, despising the shame, and is seated at the right hand of the throne of God."]}}, "gen": {"5": {"24": ["에녹이 하나님과 동행하더니 하나님이 그를 데려 가시므로 세상에 있지 아니하였더라", "Enoch walked with God, and he was not, for God took him."]}}};
var LESSONS33={"mon": {"name": "마음 열기", "tag": "OPEN OUR HEARTS", "title": "말씀을 느껴요!", "en": "Feel the Story!", "color": "#F6D6D1", "ink": "#7A3A35", "teaser": "눈에 보이지 않아도 있는 것들", "qs": [{"type": "pickmany", "label": "모두 고르기", "q": "바람은 눈에 보이지 않아요. 그런데 바람이 불고 있다는 것을 어떻게 알 수 있을까요? 알맞은 그림을 모두 골라요.", "en": "We cannot see the wind. How can we tell it is blowing? Choose all the correct pictures.", "opts": [["흔들리는 나뭇잎", "Moving leaves", "leaf"], ["날아가는 연", "Flying kite", "kite"], ["움직이지 않는 돌", "Still rock", "rock"]], "answer": [0, 1], "ok": "맞아요! 흔들리는 나뭇잎과 날아가는 연을 보면 바람이 부는 것을 알 수 있어요.", "no": "다시 살펴봐요. 바람이 불면 무엇이 움직일까요?"}, {"type": "multi", "label": "모두 고르기", "q": "눈에 보이지 않아도 있다는 것을 알 수 있는 것들이 있어요. 알맞은 것을 모두 골라요.", "en": "Some things cannot be seen, but we can still know they are there. Choose all the correct answers.", "opts": [["사랑", "Love"], ["바람", "Wind"], ["소리", "Sound"], ["돌멩이", "Rock"]], "answer": [0, 1, 2], "ok": "잘했어요! 눈에 보이지 않아도 있는 것들이 있어요.", "no": "돌멩이는 눈으로 볼 수 있어요. 다시 골라 볼까요?"}, {"type": "multi", "free": true, "label": "모두 골라 보기", "q": "하나님은 눈에 보이지 않으세요. 여러분은 언제 하나님을 생각하나요? 해당하는 것을 모두 골라요.", "en": "We cannot see God. When do you think about Him? Check all that apply.", "opts": [["기도할 때", "When I pray"], ["찬양할 때", "When I sing praise"], ["성경을 읽을 때", "When I read the Bible"], ["어려운 일이 있을 때", "When things are hard"]], "answer": [0, 1, 2, 3], "ok": "좋아요! 하나님을 생각하는 때를 떠올려 봤어요."}, {"type": "text", "bubble": true, "label": "말풍선 쓰기", "q": "하나님이 계시다는 것을 믿는다면, 하나님께 어떤 말을 하고 싶나요? 말풍선에 적어 보세요.", "en": "If you believe God exists, what would you like to say to Him? Write it in the speech bubble.", "ph": "하나님께 하고 싶은 말", "ok": "멋져요! 하나님께 드리는 말이 곧 기도예요."}]}, "tue": {"name": "말씀 찾기", "tag": "VIEWING WHAT HAS BEEN GIVEN", "title": "말씀에 있는 그대로 찾아요", "en": "Explore the Word.", "color": "#E1DBF8", "ink": "#4F4290", "teaser": "믿음이 무엇인지 말씀에서 찾아요", "qs": [{"type": "blanks", "label": "빈칸 채우기 · 1절", "q": "히브리서 11장 1절을 읽고 빈칸을 채워 보세요.", "en": "Read Hebrews 11:1 and fill in the blanks.", "lines": [["믿음은 바라는 것들의 ", 0, "이요, 보이지 않는 것들의 ", 1, "니"]], "words": ["실상", "증거", "소원", "상상"], "answers": ["실상", "증거"], "ok": "맞아요! 믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거예요."}, {"type": "single", "label": "고르기 · 3절", "q": "하나님은 무엇으로 세상을 만드셨나요?", "en": "How did God create the universe?", "opts": [["사람의 힘으로", "By human strength"], ["하나님의 말씀으로", "By God’s word"], ["천사의 도움으로", "With the help of angels"], ["저절로 만들어졌어요.", "It came into being by itself."]], "answer": 1, "ok": "맞아요! 하나님은 말씀으로 세상을 만드셨어요.", "no": "3절을 다시 읽어 볼까요?"}, {"type": "match", "label": "짝 맞추기 · 4-5절", "q": "믿음의 사람들과 그들이 한 일을 연결해요. 왼쪽을 누르고 알맞은 말을 오른쪽에서 눌러요.", "en": "Match each person with what the Bible says. Tap a name on the left, then tap the matching sentence on the right.", "left": [["아벨", "Abel"], ["에녹", "Enoch"]], "right": [["하나님을 기쁘시게 했어요.", "Pleased God by faith."], ["믿음으로 제사를 드렸어요.", "Offered a sacrifice to God by faith."]], "answer": [1, 0], "ok": "모두 맞았어요! 아벨은 믿음으로 제사를 드렸고, 에녹은 하나님을 기쁘시게 했어요."}, {"type": "single", "label": "고르기 · 6절", "q": "하나님을 기쁘시게 하려면 무엇이 있어야 하나요?", "en": "What do we need to please God?", "opts": [["믿음", "Faith"], ["많은 돈", "Lots of money"], ["큰 힘", "Great strength"], ["많은 지식", "A lot of knowledge"]], "answer": 0, "ok": "맞아요! 믿음이 없이는 하나님을 기쁘시게 할 수 없어요.", "no": "6절을 다시 읽어 볼까요?"}]}, "wed": {"name": "숨은 이야기", "tag": "FINDING HIDDEN STORIES", "title": "숨은 마음을 발견해요!", "en": "Discover the Heart!", "color": "#DCE7C6", "ink": "#44572A", "teaser": "아벨과 에녹의 믿음 이야기", "qs": [{"type": "single", "label": "고르기 · 4절", "q": "아벨은 하나님께 믿음으로 제사를 드렸어요. 아벨의 마음을 가장 잘 나타내는 것은 무엇일까요?", "en": "Abel offered a sacrifice to God by faith. Which statement best shows Abel’s heart?", "opts": [["하나님을 믿고 예배드리고 싶어요.", "I want to trust and worship God."], ["다른 사람들에게 칭찬받고 싶어요.", "I want others to praise me."], ["유명해지고 싶어요.", "I want to be more famous than others."]], "answer": 0, "ok": "맞아요! 아벨은 하나님을 믿고 예배드리고 싶어 했어요.", "no": "4절을 다시 읽어 볼까요?"}, {"type": "ox", "label": "O / X · 창 5:24", "q": "에녹은 하나님과 동행했어요. 하나님과 동행한다는 것은 무엇을 의미할까요? 맞으면 O, 틀리면 X를 골라요.", "en": "Enoch walked with God. What does it mean to walk with God? Mark O for true or X for false.", "items": [["하나님을 믿고 의지하며 살아요.", "Live trusting and depending on God.", "O"], ["하나님의 말씀을 따라 살아요.", "Live according to God’s Word.", "O"], ["하나님을 잊고 내 마음대로 살아요.", "Forget God and live only my own way.", "X"]], "ok": "잘했어요! 하나님과 동행하는 것은 하나님을 믿고 의지하며 말씀대로 사는 거예요."}, {"type": "blanks", "label": "빈칸 채우기 · 4-6절", "q": "아벨과 에녹은 서로 다른 삶을 살았지만, 두 사람 모두 하나님을 믿었어요.", "en": "Abel and Enoch lived different lives, but both trusted God.", "lines": [["아벨과 에녹은 하나님을 ", 0, " 사람들이었어요."]], "words": ["믿었던", "잊어버린"], "answers": ["믿었던"], "ok": "맞아요! 아벨과 에녹은 하나님을 믿었던 사람들이에요."}, {"type": "single", "label": "고르기 · 4-6절", "q": "히브리서를 쓴 사람은 왜 아벨과 에녹의 믿음을 소개했을까요?", "en": "Why did the writer of Hebrews tell us about Abel and Enoch’s faith?", "opts": [["누가 더 훌륭한 사람인지 비교하려고", "To compare who was better."], ["아벨과 에녹처럼 유명해지라고", "To teach us to become famous like them."], ["우리가 하나님을 믿고 따르도록 격려하려고", "To encourage us to trust and follow God."]], "answer": 2, "ok": "맞아요! 우리도 하나님을 믿고 따르도록 격려하려고 소개했어요.", "no": "다시 생각해 봐요. 믿음의 사람들은 우리에게 어떤 도움을 줄까요?"}]}, "thu": {"name": "하나님 마음", "tag": "ENCOUNTERING THE HEART OF GOD", "title": "하나님의 마음을 알아가요!", "en": "Getting to Know God's Heart!", "color": "#FBE3D2", "ink": "#8A4A22", "teaser": "하나님은 어떤 사람을 기뻐하실까?", "qs": [{"type": "blanks", "label": "빈칸 채우기 · 6절", "q": "하나님께 나아가는 사람은 무엇을 믿어야 할까요?", "en": "What must we believe when we come to God?", "lines": [["① 하나님이 ", 0, " 것을 믿어요."], ["② 하나님이 자기를 찾는 사람들에게 ", 1, " 주시는 분임을 믿어요."]], "words": ["계시는", "상을", "떠나시는", "잊으시는"], "answers": ["계시는", "상을"], "ok": "잘했어요! 하나님은 계시고, 자기를 찾는 사람들에게 상을 주시는 분이에요."}, {"type": "single", "label": "고르기 · 6절", "q": "하나님은 어떤 사람을 기뻐하실까요?", "en": "Who pleases God?", "opts": [["실수하지 않는 사람", "Someone who never makes mistakes."], ["하나님을 믿고 찾는 사람", "Someone who trusts and seeks God."], ["모든 일을 잘하는 사람", "Someone who does everything perfectly."]], "answer": 1, "ok": "맞아요! 하나님은 하나님을 믿고 찾는 사람을 기뻐하세요.", "no": "6절을 다시 읽어 볼까요?"}, {"type": "fill", "label": "써 보기 · 5절 · 12:2", "q": "에녹의 믿음과 예수님이 하시는 일을 비교해 보세요. 성경에서 찾아 빈칸에 적어 보세요.", "en": "Compare Enoch’s faith with Jesus’ work. Find the words in the Bible and write them in the blanks.", "parts": ["① 에녹 (히브리서 11:5)<br>“그는 하나님을 기쁘시게 하는 자라 하는 ", 0, "를 받았느니라”<br>② 예수님 (히브리서 12:2)<br>“믿음의 주요 또 온전하게 하시는 이인 ", 1, "를 바라보자”"], "ok": "잘 찾았어요! 에녹은 하나님을 기쁘시게 했고, 예수님은 우리 믿음을 온전하게 하세요."}, {"type": "single", "label": "고르기 · 12:2", "q": "에녹은 믿음으로 하나님을 기쁘시게 했어요. 우리는 누구를 바라보며 믿음으로 살아가야 할까요?", "en": "Enoch pleased God by faith. Who should we look to as we live by faith?", "opts": [["나 자신", "Myself"], ["유명한 사람들", "Famous people"], ["예수님", "Jesus"]], "answer": 2, "ok": "맞아요! 우리는 믿음의 주이신 예수님을 바라봐요.", "no": "히브리서 12:2를 다시 읽어 볼까요?"}]}, "fri": {"name": "내 삶으로", "tag": "INTO MY LIFE", "title": "나는 어떻게 살아야 할까요?", "en": "How Should I Live?", "color": "#FBEBB8", "ink": "#6E5410", "teaser": "걱정될 때 어떻게 할까?", "qs": [{"type": "match", "label": "짝 맞추기 · 1, 6절", "q": "내가 원하는 대로 되지 않을 때도 있어요. 하나님을 믿는 사람은 어떻게 행동할 수 있을까요? 왼쪽 상황을 누르고 알맞은 행동을 오른쪽에서 눌러요.", "en": "Sometimes things don’t go the way we want. What can we do when we trust God? Tap a situation on the left, then tap the matching action of faith.", "left": [["열심히 공부했지만 시험이 걱정돼요.", "I studied hard, but I’m worried about my test."], ["기도했지만 아직 원하는 일이 이루어지지 않았어요.", "I prayed, but what I hoped for hasn’t happened yet."], ["친구와 화해하고 싶지만 용기가 나지 않아요.", "I want to make peace with my friend, but I’m afraid."]], "right": [["하나님을 믿고 기다리며 계속 기도해요.", "Trust God, wait, and keep praying."], ["하나님께 도움을 구하고 먼저 다가가요.", "Ask God for help and reach out first."], ["결과를 하나님께 맡기고 최선을 다해요.", "Trust God with the result and do my best."]], "answer": [2, 0, 1], "ok": "모두 맞았어요! 걱정될 때도 하나님을 믿고 의지할 수 있어요."}, {"type": "multi", "free": true, "label": "실천하고 싶은 것 고르기 · 12:2", "q": "어려운 일이 있을 때, 어떻게 예수님을 바라볼 수 있을까요? 실천하고 싶은 행동을 모두 골라요.", "en": "How can you look to Jesus when things are hard? Check the actions you want to practice.", "opts": [["예수님께 걱정을 말씀드려요.", "Tell Jesus my worries."], ["예수님의 말씀을 따라요.", "Follow Jesus’ words."], ["예수님께 도움을 구해요.", "Ask Jesus for help."], ["예수님이 함께하심을 믿어요.", "Trust that Jesus is with me."]], "answer": [0, 1, 2, 3], "ok": "좋아요! 예수님을 바라보는 방법을 골랐어요."}, {"type": "fill", "label": "기도 완성하기", "q": "요즘 걱정하거나 기다리고 있는 일이 있나요? 한 가지를 적고 기도를 완성해 봐요.", "en": "Is there something you are worried about or waiting for? Write it down and complete the prayer.", "parts": ["하나님, 저는 지금 ", 0, " 때문에 걱정이 돼요(기다리고 있어요).<br>그래도 하나님을 믿고 ", 1, " 하게 도와주세요."], "ok": "기도해 줘서 고마워요! 하나님은 우리의 마음을 들어 주세요."}]}};
var LESSONS33_EN={"mon": {"name": "Open Hearts", "title": "Feel the Story!", "teaser": "Things we cannot see, but know are real", "qs": [{"label": "Choose all", "q": "We cannot see the wind. How can we tell it is blowing? Choose all the correct pictures.", "ok": "That’s right! Moving leaves and a flying kite show us the wind is blowing.", "no": "Let’s look again. What moves when the wind blows?"}, {"label": "Choose all", "q": "Some things cannot be seen, but we can still know they are there. Choose all the correct answers.", "ok": "Well done! Some things cannot be seen, but they are real.", "no": "We can see a rock with our eyes. Let’s choose again."}, {"label": "Check all that apply", "q": "We cannot see God. When do you think about Him? Check all that apply.", "ok": "Good! You thought about when you think of God."}, {"label": "Speech bubble", "q": "If you believe God exists, what would you like to say to Him? Write it in the speech bubble.", "ok": "Wonderful! Words to God are prayer.", "ph": "What I want to say to God"}]}, "tue": {"name": "Find the Word", "title": "Explore the Word", "teaser": "Find out what faith is in the Bible", "qs": [{"label": "Fill in the blanks · v. 1", "q": "Read Hebrews 11:1 and fill in the blanks.", "ok": "That’s right! Faith is the assurance of things hoped for, the conviction of things not seen.", "lines": [["Faith is the ", 0, " of things hoped for, the ", 1, " of things not seen."]], "wordsEn": ["assurance", "conviction", "wish", "imagination"]}, {"label": "Choose · v. 3", "q": "How did God create the universe?", "ok": "That’s right! God created the universe by His word.", "no": "Let’s read verse 3 again."}, {"label": "Match · vv. 4–5", "q": "Match each person with what the Bible says. Tap a name on the left, then tap the matching sentence on the right.", "ok": "All correct! Abel offered a sacrifice by faith, and Enoch pleased God."}, {"label": "Choose · v. 6", "q": "What do we need to please God?", "ok": "That’s right! Without faith it is impossible to please God.", "no": "Let’s read verse 6 again."}]}, "wed": {"name": "Hidden Story", "title": "Discover the Heart!", "teaser": "The faith of Abel and Enoch", "qs": [{"label": "Choose · v. 4", "q": "Abel offered a sacrifice to God by faith. Which statement best shows Abel’s heart?", "ok": "That’s right! Abel wanted to trust and worship God.", "no": "Let’s read verse 4 again."}, {"label": "True or False · Gen 5:24", "q": "Enoch walked with God. What does it mean to walk with God? Mark O for true or X for false.", "ok": "Well done! Walking with God means trusting Him and following His Word."}, {"label": "Fill in the blank · vv. 4–6", "q": "Abel and Enoch lived different lives, but both trusted God.", "ok": "That’s right! Abel and Enoch were people who trusted God.", "lines": [["Abel and Enoch were people who ", 0, " God."]], "wordsEn": ["trusted", "forgot"]}, {"label": "Choose · vv. 4–6", "q": "Why did the writer of Hebrews tell us about Abel and Enoch’s faith?", "ok": "That’s right! He wanted to encourage us to trust and follow God.", "no": "Let’s think again. How can people of faith help us?"}]}, "thu": {"name": "God's Heart", "title": "Getting to Know God's Heart!", "teaser": "Who pleases God?", "qs": [{"label": "Fill in the blanks · v. 6", "q": "What must we believe when we come to God?", "ok": "Well done! God exists, and He rewards those who seek Him.", "lines": [["① Believe that God ", 0, "."], ["② Believe that God ", 1, " those who seek Him."]], "wordsEn": ["exists", "rewards", "leaves", "forgets"]}, {"label": "Choose · v. 6", "q": "Who pleases God?", "ok": "That’s right! God is pleased with someone who trusts and seeks Him.", "no": "Let’s read verse 6 again."}, {"label": "Write · v. 5 · 12:2", "q": "Compare Enoch’s faith with Jesus’ work. Find the words in the Bible and write them in the blanks.", "ok": "Great finding! Enoch pleased God, and Jesus perfects our faith.", "parts": ["① Enoch (Hebrews 11:5)<br>“He was commended as having ", 0, " God.”<br>② Jesus (Hebrews 12:2)<br>“Looking to ", 1, ", the founder and perfecter of our faith.”"]}, {"label": "Choose · 12:2", "q": "Enoch pleased God by faith. Who should we look to as we live by faith?", "ok": "That’s right! We look to Jesus, the founder of our faith.", "no": "Let’s read Hebrews 12:2 again."}]}, "fri": {"name": "Into My Life", "title": "How Should I Live?", "teaser": "What can I do when I am worried?", "qs": [{"label": "Match · vv. 1, 6", "q": "Sometimes things don’t go the way we want. What can we do when we trust God? Tap a situation on the left, then tap the matching action of faith.", "ok": "All correct! Even when we are worried, we can trust God."}, {"label": "Choose the ones you want to do · 12:2", "q": "How can you look to Jesus when things are hard? Check the actions you want to practice.", "ok": "Good! You chose ways to look to Jesus."}, {"label": "Finish the prayer", "q": "Is there something you are worried about or waiting for? Write it down and complete the prayer.", "ok": "Thank you for praying! God listens to our hearts.", "parts": ["Dear God, I am worried about (or waiting for) ", 0, ".<br>Help me trust You and ", 1, ". Amen."]}]}};
/* parent guide #33 (text from the church's guide, Korean and English) */
var PG33={"week": {"chip": "이번 주 말씀 한눈에 보기", "title": "믿음으로 살아가요!", "sub": "히브리서 — 보이지 않는 하나님을 신뢰하는 믿음", "period": "2026.11.2–11.8 · 부모님을 위한 묵상 가이드", "ref": "히브리서 11:1-6", "color": "#FBEBB8", "ink": "#6E5410", "desc": "한 주의 핵심 메시지와 주제", "refs": [["본문", "히브리서 11:1–6"], ["참고 말씀", "히브리서 11장, 12:1–2"], ["암송 말씀", "히브리서 11:6"]], "parts": [["보이지 않는 하나님을 신뢰하는 믿음", ["히브리서는 신앙 때문에 어려움을 겪고 있던 성도들에게 믿음을 굳게 지키도록 권면하는 말씀입니다. 그들은 예수님을 믿는다는 이유로 여러 어려움을 경험했고, 신앙을 포기하고 싶은 유혹과도 마주해야 했습니다.", "이러한 성도들에게 히브리서 기자는 믿음으로 살아갔던 구약의 사람들을 소개합니다. 그들은 모두 서로 다른 시대와 환경 속에서 살았지만, 눈에 보이는 상황보다 하나님과 그분의 약속을 신뢰하며 살아갔습니다.", "히브리서 11장 1절은 믿음을 '바라는 것들의 실상이요 보이지 않는 것들의 증거'라고 설명합니다. 여기에서 믿음은 단순히 눈에 보이지 않는 것을 사실이라고 생각하거나, 간절히 바라는 일이 반드시 이루어질 것이라고 확신하는 것이 아닙니다. 아직 눈앞에 결과가 나타나지 않았더라도 하나님이 신실하신 분임을 믿고 의지하는 것입니다.", "이번 주 본문은 아벨과 에녹이라는 두 사람을 소개합니다.", "아벨은 믿음으로 하나님께 더 나은 제사를 드렸고, 에녹은 하나님과 동행하며 하나님을 기쁘시게 한 사람으로 인정받았습니다. 두 사람의 삶은 서로 달랐지만, 그들이 하나님께 나아가는 중심에는 믿음이 있었습니다.", "히브리서 11장 6절은 믿음이 없이는 하나님을 기쁘시게 할 수 없다고 말씀합니다. 하나님께 나아가는 사람은 하나님이 계신 것과 자신을 찾는 사람들에게 상 주시는 분임을 믿어야 합니다.", "여기에서 '상'은 우리가 하나님께 기도하거나 순종하면 원하는 것을 반드시 얻게 된다는 의미가 아닙니다. 하나님은 자신을 찾는 사람들을 외면하지 않으시며, 자신의 약속에 신실하신 분이라는 사실을 보여 줍니다.", "히브리서 11장의 마지막은 믿음의 사람들조차 하나님의 약속이 완전히 이루어지는 것을 모두 보지는 못했다고 말씀합니다(11:39–40). 그리고 12장 2절에서는 우리의 시선을 예수님께로 향하게 합니다.", "예수님은 단순히 믿음의 좋은 본보기가 아니라 우리 믿음의 근원이시며 그 믿음을 온전하게 하시는 분입니다.", "이번 주 아이들이 배워야 할 믿음도 여기에 있습니다. 하나님을 믿는다고 해서 어려움이 없어지거나 원하는 일이 모두 이루어지는 것은 아닙니다. 그러나 어려움 가운데서도 예수님을 바라보고, 하나님께 도움을 구하며, 말씀을 따라 살아갈 수 있습니다."]]], "threeTitle": "이번 주 묵상의 세 가지 목표", "three": ["하나님은 눈에 보이지 않지만 살아 계시며 신뢰할 수 있는 분임을 알아갑니다.", "아벨과 에녹의 삶을 통해 믿음이 예배와 하나님과의 동행으로 나타난다는 사실을 배웁니다.", "어려움과 기다림 속에서도 우리의 믿음을 온전하게 하시는 예수님을 바라보며 살아가는 방법을 익힙니다."], "verse": ["히브리서 11:6", "믿음이 없이는 하나님을 기쁘시게 하지 못하나니 하나님께 나아가는 자는 반드시 그가 계신 것과 또한 그가 자기를 찾는 자들에게 상 주시는 이심을 믿어야 할지니라"], "closing": {"title": "이번 주 부모님께 전하고 싶은 마지막 메시지", "body": ["이번 히브리서 묵상에서 가장 강조하고 싶은 것은 아이들이 믿음을 잘해야 하는 또 하나의 숙제로 여기지 않도록 하는 것입니다.", "아벨과 에녹의 삶을 배웠다고 해서 아이들에게 언제나 믿음이 좋아야 하고, 두려워하지 않아야 하며, 하나님을 실망시키지 않아야 한다는 부담을 주어서는 안 됩니다.", "히브리서는 믿음의 사람들을 소개한 후 우리의 시선을 예수님께로 돌립니다.", "아이들이 이번 주를 마칠 때 다음과 같은 고백을 할 수 있다면 좋겠습니다."], "ask": "“하나님, 저는 아직 하나님을 잘 모르는 것도 있고, 걱정되는 일도 있어요. 그래도 예수님을 바라보며 하나님을 믿고 살아가고 싶어요.”", "after": ["그렇게 믿음은 완벽한 사람에게 요구되는 조건이 아니라, 연약한 우리를 붙드시는 예수님을 신뢰하며 자라 가는 삶이라는 사실을 배워 가게 될 것입니다."]}}, "mon": {"day": "월요일", "name": "마음 열기", "sub": "말씀을 느껴요!", "title": "보이지 않는 것을 생각하며 믿음에 마음을 열어요.", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "월요일에는 아이들이 바람을 관찰하는 것에서 출발합니다.", "body": ["바람 자체는 눈으로 볼 수 없지만, 흔들리는 나뭇잎이나 날아가는 연을 통해 바람이 불고 있다는 사실을 알 수 있습니다. 이어서 사랑과 소리처럼 눈에 보이지 않아도 존재를 알 수 있는 것들을 생각해 봅니다.", "이 활동의 목적은 자연현상을 통해 하나님의 존재를 증명하는 것이 아닙니다. 아이들이 <b>'눈에 보이지 않는다고 해서 존재하지 않는 것은 아니다'</b>라는 개념을 친숙한 경험으로 이해하도록 돕는 것입니다.", "이후 하나님을 언제 생각하는지 돌아보고, 하나님께 하고 싶은 말을 적도록 안내합니다.", "부모님께서는 아이가 하나님에 대해 어떤 생각을 가지고 있는지 먼저 들어 주세요. 아이가 기도하거나 찬양할 때 하나님을 생각한다고 답할 수도 있지만, 잘 모르겠다고 말할 수도 있습니다.", "믿음에 관한 질문에 반드시 긍정적인 답을 해야 한다는 부담을 주지 않는 것이 중요합니다. 오히려 자신의 생각과 궁금증을 솔직하게 표현하도록 격려해 주세요."], "tip": "\"우리는 하나님을 눈으로 볼 수 없지만, 성경을 통해 하나님이 어떤 분이신지 알아갈 수 있어. 하나님에 대해 궁금한 것이 있니?\""}, "tue": {"day": "화요일", "name": "말씀 찾기", "sub": "말씀에 있는 그대로 찾아요", "title": "성경이 말씀하는 믿음의 의미와 믿음의 사람들을 발견해요.", "color": "#E1DBF8", "ink": "#4F4290", "focus": "화요일에는 히브리서 11장 1–6절을 직접 읽고 믿음에 관해 성경이 무엇이라고 말씀하는지 찾아봅니다.", "body": ["첫 번째 질문에서는 '실상'과 '증거'라는 단어를 발견합니다. 이 단어들은 초등학교 저학년 아이들에게 어렵게 느껴질 수 있습니다.", "부모님께서는 '실상'을 하나님이 약속하신 것을 확신하는 마음으로, '증거'를 아직 눈으로 보지 못하더라도 하나님의 말씀을 신뢰하는 것으로 쉽게 설명해 주시면 좋겠습니다.", "3절에서는 하나님이 말씀으로 세상을 창조하셨다는 사실을 발견하고, 4–5절에서는 아벨과 에녹이라는 두 믿음의 사람을 만납니다.", "아벨은 믿음으로 제사를 드렸고 에녹은 하나님을 기쁘시게 했습니다. 여기에서 아이들이 발견해야 할 것은 단순히 두 사람의 이름과 행동을 연결하는 것이 아닙니다. 하나님을 기쁘시게 하는 삶에는 하나님을 향한 믿음이 있다는 사실입니다.", "특히 믿음이 어떤 특별한 능력이나 대단한 일을 이루는 힘이라고 이해하지 않도록 주의해 주세요."], "tip": "\"아벨과 에녹은 서로 다른 일을 했지만 둘 다 하나님을 믿었어. 하나님께서는 그들의 믿음을 기쁘게 보셨단다.\""}, "wed": {"day": "수요일", "name": "숨은 이야기", "sub": "숨은 마음을 발견해요!", "title": "아벨과 에녹의 행동에 담긴 믿음의 의미를 발견해요.", "color": "#DCE7C6", "ink": "#44572A", "focus": "수요일에는 본문에 기록된 행동을 한 걸음 더 깊이 살펴봅니다.", "body": ["아벨은 제사를 드렸습니다. 그러나 성경은 단순히 제사를 드렸다는 사실만을 강조하지 않고 '믿음으로' 더 나은 제사를 드렸다고 말씀합니다.", "창세기 4장의 이야기에서도 하나님은 아벨과 그의 제물을 받으셨다고 기록합니다. 따라서 부모님께서는 제물의 종류나 외적인 모습만으로 두 사람의 차이를 설명하기보다, 히브리서가 강조하는 하나님을 향한 믿음에 주목하도록 도와주세요.", "에녹에 관해서는 창세기 5장 22–24절이 하나님과 동행한 사람이라고 설명합니다. 하나님과 동행한다는 것은 하나님과 실제로 나란히 걸어 다녔다는 뜻이 아니라, 하나님과 지속적인 관계를 맺으며 그분을 의지하는 삶을 가리킵니다.", "아이들은 기도하거나 하나님의 말씀을 따르는 행동을 통해 그 의미를 이해할 수 있습니다.", "마지막 질문에서는 히브리서 기자가 왜 두 사람의 믿음을 소개했는지 생각합니다. 당시 어려움을 겪던 성도들에게 믿음으로 살아가는 모습을 보여 주고, 그들도 하나님을 계속 신뢰하도록 격려하기 위해서입니다."], "tip": "\"아벨은 하나님께 예배드렸고 에녹은 하나님과 동행했어. 하나님을 믿는 모습은 서로 달라도 괜찮아. 우리도 매일의 생활에서 하나님을 믿고 따를 수 있단다.\""}, "thu": {"day": "목요일", "name": "하나님 마음", "sub": "하나님의 마음을 알아가요!", "title": "믿음을 기뻐하시는 하나님과 믿음을 온전하게 하시는 예수님을 알아가요.", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "목요일은 이번 주 묵상에서 가장 중요한 신학적 연결이 이루어지는 날입니다.", "body": ["먼저 히브리서 11장 6절을 통해 하나님이 계신 것과 자신을 찾는 사람들에게 상 주시는 분임을 배웁니다.", "'상을 주시는 하나님'이라는 표현을 설명할 때에는 특별한 주의가 필요합니다. 아이들은 하나님을 믿고 기도하면 좋은 성적을 받거나 원하는 선물을 얻게 된다고 이해할 수 있습니다.", "그러나 하나님을 믿는 것은 원하는 결과를 얻기 위한 방법이 아닙니다. 하나님이 자신을 찾는 사람들을 외면하지 않으시며 약속에 신실하신 분이라는 사실을 신뢰하는 것입니다.", "이후 히브리서 12장 2절을 통해 우리의 시선이 예수님께로 향하게 됩니다.", "아벨과 에녹은 믿음으로 하나님을 기쁘시게 한 사람들이지만, 예수님은 우리의 믿음을 시작하시고 온전하게 하시는 분입니다.", "아이들이 예수님을 바라본다는 말을 실제로 예수님의 모습을 눈으로 찾는 일로 이해하지 않도록 도와주세요. 예수님을 바라본다는 것은 예수님이 누구신지 기억하고, 그분의 말씀을 신뢰하며, 그분께 도움을 구하고 의지하는 것을 의미합니다."], "tip": "\"하나님은 우리가 하나님을 믿고 찾아오는 것을 기뻐하셔. 그리고 예수님은 우리의 믿음을 도와주시고 온전하게 하시는 분이야. 그러니까 믿음이 약해질 때에도 예수님께 나아갈 수 있어.\""}, "fri": {"day": "금요일", "name": "내 삶으로", "sub": "나는 어떻게 살아야 할까요?", "title": "어려움과 기다림 속에서도 예수님을 바라보며 믿음으로 살아가요.", "color": "#D6ECF5", "ink": "#2F5A72", "focus": "금요일에는 한 주 동안 배운 믿음의 의미를 아이들의 실제 생활에 적용합니다.", "body": ["시험이 걱정되거나, 기도한 일이 아직 이루어지지 않았거나, 친구에게 먼저 다가갈 용기가 나지 않는 상황을 생각합니다.", "이러한 질문의 목적은 아이들에게 무조건 긍정적으로 생각하거나 두려움을 없애라고 가르치는 것이 아닙니다.", "믿음은 걱정이 없는 상태가 아니라 걱정되는 상황에서도 하나님께 나아가고 그분을 의지하는 것임을 배우도록 돕는 것입니다.", "예를 들어 시험이 걱정될 때에는 기도하며 최선을 다해 준비할 수 있습니다. 기도한 일이 아직 이루어지지 않았다면 하나님께 자신의 마음을 계속 말씀드리며 기다릴 수 있습니다. 친구와 화해하는 일이 두렵다면 예수님께 도움을 구하고 용기를 내어 먼저 다가갈 수 있습니다.", "두 번째 질문에서는 예수님을 바라보는 구체적인 행동을 선택합니다. 기도하고, 예수님의 말씀을 따르며, 도움을 구하고, 예수님이 함께하심을 믿는 일은 믿음이 일상에서 나타나는 실제적인 모습입니다.", "마지막 질문에서는 자신의 걱정이나 기다림을 직접 기도로 표현합니다.", "부모님께서는 아이가 적은 걱정을 가볍게 여기지 말고 함께 들어 주세요. 아이가 기다리는 일이 이루어질 것이라고 쉽게 약속하기보다는, 결과를 알 수 없는 상황에서도 하나님께 마음을 맡길 수 있도록 격려하는 것이 중요합니다."], "tip": "\"하나님을 믿는다고 해서 모든 일이 우리 마음대로 되는 것은 아니야. 하지만 어떤 일이 생겨도 우리는 하나님께 기도할 수 있어. 예수님을 바라보며 함께 믿음으로 걸어가 보자.\""}};
var PG33_EN={"week": {"chip": "This Week at a Glance", "title": "Live by Faith!", "sub": "Hebrews — Trusting the God We Cannot See", "period": "Nov 2 – Nov 8, 2026 · Devotional Guide for Parents", "ref": "Hebrews 11:1–6", "desc": "This week’s main message and theme", "refs": [["Passage", "Hebrews 11:1–6"], ["Further reading", "Hebrews 11; 12:1–2"], ["Memory verse", "Hebrews 11:6"]], "parts": [["Trusting the God We Cannot See", ["The book of Hebrews encourages believers who were facing difficulties because of their faith to remain steadfast in trusting God. They experienced hardship and faced the temptation to turn away from what they believed.", "To encourage them, the writer of Hebrews introduces people from the Old Testament who lived by faith. Although they lived in different times and circumstances, they shared something important: they trusted God and His promises even when they could not see how everything would turn out.", "Hebrews 11:1 describes faith as the assurance of things hoped for and the conviction of things not seen.", "Faith does not simply mean believing that something invisible exists. Nor does it mean being certain that everything we wish for will happen. Faith means trusting that God is faithful, even when we cannot yet see the outcome.", "This week's passage introduces two people of faith: Abel and Enoch.", "Abel offered a better sacrifice to God by faith, and Enoch was commended as someone who pleased God. Although their lives were different, both demonstrated faith in God.", "Hebrews 11:6 teaches that without faith it is impossible to please God. Those who come to Him must believe that He exists and that He rewards those who seek Him.", "The promise that God rewards those who seek Him should not be understood as a guarantee that He will give us everything we ask for. Rather, it reminds us that God is faithful and does not disregard those who seek Him.", "Toward the end of Hebrews 11, we learn that even the great examples of faith did not receive the complete fulfillment of everything God had promised during their lifetimes (Hebrews 11:39–40). The writer then directs our attention to Jesus in Hebrews 12:2.", "Jesus is not simply another example of faith. He is the founder and perfecter of our faith.", "Through this week's devotional, children will discover that trusting God does not mean life will always be easy. Even when they are worried, afraid, or waiting for an answer, they can look to Jesus and continue trusting God."]]], "threeTitle": "Three Goals for This Week", "three": ["Discover that God exists, even though we cannot see Him, and that He is worthy of our trust.", "Learn through Abel and Enoch that faith is expressed through worship and walking with God.", "Practice looking to Jesus, the founder and perfecter of our faith, in everyday situations."], "verse": ["Hebrews 11:6", "And without faith it is impossible to please him, for whoever would draw near to God must believe that he exists and that he rewards those who seek him."], "closing": {"title": "A Final Message for Parents This Week", "body": ["The most important thing we hope for in this study of Hebrews is that children do not treat faith as one more assignment to do well.", "Having learned about Abel and Enoch, children should not feel pressure to always have strong faith, never be afraid, or never disappoint God.", "After introducing the people of faith, Hebrews turns our eyes to Jesus.", "We hope that at the end of this week your child can say something like this:"], "ask": "“God, there are still things I don’t know about You, and there are things I am worried about. Even so, I want to look to Jesus and live trusting You.”", "after": ["Faith is not about being perfect. It is about learning to trust Jesus, who holds us and brings our faith to completion."]}}, "mon": {"day": "Monday", "name": "Open Hearts", "sub": "Feel the Story!", "title": "Exploring what we cannot see and opening our hearts to faith.", "focus": "Monday begins with a familiar experience: the wind.", "body": ["Although children cannot see the wind itself, they can recognize its presence through moving leaves or a flying kite. They then consider other things, such as love and sound, that cannot be seen but whose presence can still be recognized.", "The purpose of this activity is not to prove God's existence through natural examples. Rather, it helps children understand that something does not have to be visible to be real.", "Children then think about when they remember God and what they would like to say to Him.", "Encourage your child to express their thoughts freely. Some children may confidently describe their faith, while others may have questions or uncertainties.", "Avoid pressuring children to give what they think is the correct answer. Their honest thoughts can become a meaningful starting point for conversations about God."], "tip": "\"We cannot see God with our eyes, but we can learn about Him through the Bible. Is there anything you wonder about God?\""}, "tue": {"day": "Tuesday", "name": "Find the Word", "sub": "Explore the Word.", "title": "Discovering what the Bible teaches about faith.", "focus": "On Tuesday, children read Hebrews 11:1–6 and identify what Scripture teaches about faith.", "body": ["The words assurance and conviction may be difficult for younger children. Explain assurance as confidence in what God has promised and conviction as trusting God's Word even when we cannot see everything He is doing.", "Verse 3 teaches that God created the universe by His word. Verses 4–5 introduce Abel and Enoch as examples of faith.", "Abel offered a sacrifice by faith, and Enoch was commended for pleasing God.", "Help your child notice that the central lesson is not simply what these people accomplished, but their trust in God.", "Faith is not a special power that enables us to achieve extraordinary things. It is trusting the God who is faithful."], "tip": "\"Abel and Enoch did different things, but they both trusted God. God was pleased with their faith.\""}, "wed": {"day": "Wednesday", "name": "Hidden Story", "sub": "Discover the Heart!", "title": "Discovering the faith behind Abel's and Enoch's actions.", "focus": "Wednesday helps children move beyond identifying what Abel and Enoch did to considering the faith behind their actions.", "body": ["Hebrews emphasizes that Abel offered a better sacrifice by faith. Genesis 4 also describes how God regarded Abel and his offering.", "Rather than focusing only on the type or appearance of the sacrifice, guide your child to notice the importance Hebrews places on Abel's faith.", "Genesis 5:22–24 tells us that Enoch walked with God. This does not mean that he was simply walking physically beside God. It describes a life of ongoing fellowship with and trust in God.", "Children can begin to understand this through familiar practices such as prayer, listening to God's Word, and choosing to follow Him.", "The final question invites children to consider why the writer of Hebrews included these examples. The writer wanted to encourage believers facing difficulties to continue trusting God."], "tip": "\"Abel worshiped God, and Enoch walked with God. Their lives were different, but both trusted Him. We can also trust and follow God in our everyday lives.\""}, "thu": {"day": "Thursday", "name": "God's Heart", "sub": "Getting to Know God's Heart!", "title": "Knowing the God who is pleased by faith and Jesus who perfects our faith.", "focus": "Thursday brings together two important truths from Hebrews 11:6 and 12:2.", "body": ["First, children learn that those who come to God must believe He exists and that He rewards those who seek Him.", "Be careful when explaining God's reward. Children may assume that praying or obeying God guarantees good grades, special gifts, or the answers they want.", "Help them understand that faith is not a way to obtain everything we desire. God is faithful, and He does not disregard those who seek Him.", "Next, children discover Jesus as the founder and perfecter of our faith.", "Abel and Enoch are examples of people who trusted God, but Jesus is more than an example. He is the One through whom our faith begins and is brought to completion.", "Explain that looking to Jesus does not mean trying to see Him with our physical eyes. It means remembering who He is, trusting His Word, seeking His help, and depending on Him."], "tip": "\"God is pleased when we trust and seek Him. Jesus is the One who helps us grow in faith. Even when our faith feels weak, we can come to Him.\""}, "fri": {"day": "Friday", "name": "Into My Life", "sub": "How Should I Live?", "title": "Looking to Jesus and practicing faith in everyday life.", "focus": "Friday invites children to apply what they have learned to real situations.", "body": ["They consider what to do when they are worried about a test, when a prayer has not yet been answered, or when they are afraid to approach a friend after an argument.", "The goal is not to teach children that faith means having no fear or always thinking positively.", "Faith does not mean the absence of worry. It means learning to trust God even when we are worried.", "A child who is anxious about a test can pray and prepare responsibly. A child waiting for an answer to prayer can continue bringing that hope to God. A child who is afraid to make peace with a friend can ask Jesus for help and take a courageous step.", "The second question invites children to identify practical ways to look to Jesus: praying honestly, following His Word, asking for help, and remembering His presence.", "The final activity encourages children to express their own worries or hopes through prayer.", "Listen carefully to what your child shares. Avoid making promises that a particular outcome will happen. Instead, reassure them that they can bring their concerns to God and continue trusting Him."], "tip": "\"Trusting God does not mean everything will happen exactly the way we want. But whatever happens, we can pray, seek His help, and keep looking to Jesus.\""}};
var BOOK33={id:'heb-11-1-6',no:33,ch:11,book:['히브리서','Hebrews'],title:'믿음으로 살아가요!',ref:'히브리서 11:1-6',verses:VERSES33,art:'cuteKite'};
var MEM33={"id": "heb-11-6", "vi": 5, "ko": ["믿음이 없이는", "하나님을 기쁘시게 하지 못하나니", "하나님께 나아가는 자는", "반드시 그가 계신 것과", "또한 그가 자기를 찾는 자들에게", "상 주시는 이심을", "믿어야 할지니라"], "en": ["And without faith it is impossible to please him,", "for whoever would draw near to God", "must believe that he exists", "and that he rewards those who seek him."]};
var PACK33={no:33,start:new Date(2026,10,2),code:'heb',
 title:'믿음으로 살아가요!',titleEn:'Live by Faith!',
 ref:'히브리서 11:1-6',refEn:'Hebrews 11:1–6',
 memRef:'히브리서 11:6',memRefEn:'Hebrews 11:6',
 mem:'믿음이 없이는 하나님을 기쁘시게 하지 못하나니 하나님께 나아가는 자는 반드시 그가 계신 것과 또한 그가 자기를 찾는 자들에게 상 주시는 이심을 믿어야 할지니라',memEn:'And without faith it is impossible to please him, for whoever would draw near to God must believe that he exists and that he rewards those who seek him.',
 verses:VERSES33,lessons:LESSONS33,lessonsEn:LESSONS33_EN,pg:PG33,pgEn:PG33_EN,book:BOOK33,memo:MEM33,bible:BIBLE33};

/* ---------- #34 · 야고보서 2:21-26 · 믿음은 행동으로 보여요 (2026.11.9–11.15) ---------- */
var VERSES34=[[21, "우리 조상 아브라함이 그 아들 이삭을 제단에 바칠 때에 행함으로 의롭다 하심을 받은 것이 아니냐", "Was not Abraham our father justified by works when he offered up his son Isaac on the altar?"], [22, "네가 보거니와 믿음이 그의 행함과 함께 일하고 행함으로 믿음이 온전하게 되었느니라", "You see that faith was active along with his works, and faith was completed by his works;"], [23, "이에 성경에 이른 바 아브라함이 하나님을 믿으니 이것을 의로 여기셨다는 말씀이 이루어졌고 그는 하나님의 벗이라 칭함을 받았나니", "and the Scripture was fulfilled that says, “Abraham believed God, and it was counted to him as righteousness”—and he was called a friend of God."], [24, "이로 보건대 사람이 행함으로 의롭다 하심을 받고 믿음으로만은 아니니라", "You see that a person is justified by works and not by faith alone."], [25, "또 이와 같이 기생 라합이 사자들을 접대하여 다른 길로 나가게 할 때에 행함으로 의롭다 하심을 받은 것이 아니냐", "And in the same way was not also Rahab the prostitute justified by works when she received the messengers and sent them out by another way?"], [26, "영혼 없는 몸이 죽은 것 같이 행함이 없는 믿음은 죽은 것이니라", "For as the body apart from the spirit is dead, so also faith apart from works is dead.", 1]];
var BIBLE34={"jas": {"2": {"1": ["내 형제들아 영광의 주 곧 우리 주 예수 그리스도에 대한 믿음을 너희가 가졌으니 사람을 차별하여 대하지 말라", "My brothers, show no partiality as you hold the faith in our Lord Jesus Christ, the Lord of glory."], "2": ["만일 너희 회당에 금 가락지를 끼고 아름다운 옷을 입은 사람이 들어오고 또 남루한 옷을 입은 가난한 사람이 들어올 때에", "For if a man wearing a gold ring and fine clothing comes into your assembly, and a poor man in shabby clothing also comes in,"], "3": ["너희가 아름다운 옷을 입은 자를 눈여겨 보고 말하되 여기 좋은 자리에 앉으소서 하고 또 가난한 자에게 말하되 너는 거기 서 있든지 내 발등상 아래에 앉으라 하면", "and if you pay attention to the one who wears the fine clothing and say, “You sit here in a good place,” while you say to the poor man, “You stand over there,” or, “Sit down at my feet,”"], "4": ["너희끼리 서로 차별하며 악한 생각으로 판단하는 자가 되는 것이 아니냐", "have you not then made distinctions among yourselves and become judges with evil thoughts?"], "5": ["내 사랑하는 형제들아 들을지어다 하나님이 세상에서 가난한 자를 택하사 믿음에 부요하게 하시고 또 자기를 사랑하는 자들에게 약속하신 나라를 상속으로 받게 하지 아니하셨느냐", "Listen, my beloved brothers, has not God chosen those who are poor in the world to be rich in faith and heirs of the kingdom, which he has promised to those who love him?"]}}, "gen": {"22": {"1": ["그 일 후에 하나님이 아브라함을 시험하시려고 그를 부르시되 아브라함아 하시니 그가 이르되 내가 여기 있나이다", "After these things God tested Abraham and said to him, “Abraham!” And he said, “Here I am.”"], "2": ["여호와께서 이르시되 네 아들 네 사랑하는 독자 이삭을 데리고 모리아 땅으로 가서 내가 네게 일러 준 한 산 거기서 그를 번제로 드리라", "He said, “Take your son, your only son Isaac, whom you love, and go to the land of Moriah, and offer him there as a burnt offering on one of the mountains of which I shall tell you.”"], "3": ["아브라함이 아침에 일찍이 일어나 나귀에 안장을 지우고 두 종과 그의 아들 이삭을 데리고 번제에 쓸 나무를 쪼개어 가지고 떠나 하나님이 자기에게 일러 주신 곳으로 가더니", "So Abraham rose early in the morning, saddled his donkey, and took two of his young men with him, and his son Isaac. And he cut the wood for the burnt offering and arose and went to the place of which God had told him."], "4": ["제삼일에 아브라함이 눈을 들어 그 곳을 멀리 바라본지라", "On the third day Abraham lifted up his eyes and saw the place from afar."], "5": ["이에 아브라함이 종들에게 이르되 너희는 나귀와 함께 여기서 기다리라 내가 아이와 함께 저기 가서 예배하고 우리가 너희에게로 돌아오리라 하고", "Then Abraham said to his young men, “Stay here with the donkey; I and the boy will go over there and worship and come again to you.”"], "6": ["아브라함이 이에 번제 나무를 가져다가 그의 아들 이삭에게 지우고 자기는 불과 칼을 손에 들고 두 사람이 동행하더니", "And Abraham took the wood of the burnt offering and laid it on Isaac his son. And he took in his hand the fire and the knife. So they went both of them together."], "7": ["이삭이 그 아버지 아브라함에게 말하여 이르되 내 아버지여 하니 그가 이르되 내 아들아 내가 여기 있노라 이삭이 이르되 불과 나무는 있거니와 번제할 어린 양은 어디 있나이까", "And Isaac said to his father Abraham, “My father!” And he said, “Here I am, my son.” He said, “Behold, the fire and the wood, but where is the lamb for a burnt offering?”"], "8": ["아브라함이 이르되 내 아들아 번제할 어린 양은 하나님이 자기를 위하여 친히 준비하시리라 하고 두 사람이 함께 나아가서", "Abraham said, “God will provide for himself the lamb for a burnt offering, my son.” So they went both of them together."], "9": ["하나님이 그에게 일러 주신 곳에 이른지라 이에 아브라함이 그 곳에 제단을 쌓고 나무를 벌여 놓고 그의 아들 이삭을 결박하여 제단 나무 위에 놓고", "When they came to the place of which God had told him, Abraham built the altar there and laid the wood in order and bound Isaac his son and laid him on the altar, on top of the wood."], "10": ["손을 내밀어 칼을 잡고 그 아들을 잡으려 하니", "Then Abraham reached out his hand and took the knife to slaughter his son."], "11": ["여호와의 사자가 하늘에서부터 그를 불러 이르시되 아브라함아 아브라함아 하시는지라 아브라함이 이르되 내가 여기 있나이다 하매", "But the angel of the Lord called to him from heaven and said, “Abraham, Abraham!” And he said, “Here I am.”"], "12": ["사자가 이르시되 그 아이에게 네 손을 대지 말라 그에게 아무 일도 하지 말라 네가 네 아들 네 독자까지도 내게 아끼지 아니하였으니 내가 이제야 네가 하나님을 경외하는 줄을 아노라", "He said, “Do not lay your hand on the boy or do anything to him, for now I know that you fear God, seeing you have not withheld your son, your only son, from me.”"], "13": ["아브라함이 눈을 들어 살펴본즉 한 숫양이 뒤에 있는데 뿔이 수풀에 걸려 있는지라 아브라함이 가서 그 숫양을 가져다가 아들을 대신하여 번제로 드렸더라", "And Abraham lifted up his eyes and looked, and behold, behind him was a ram, caught in a thicket by his horns. And Abraham went and took the ram and offered it up as a burnt offering instead of his son."], "14": ["아브라함이 그 땅 이름을 여호와 이레라 하였으므로 오늘날까지 사람들이 이르기를 여호와의 산에서 준비되리라 하더라", "So Abraham called the name of that place, “The Lord will provide”; as it is said to this day, “On the mount of the Lord it shall be provided.”"]}}, "jos": {"2": {"9": ["말하되 여호와께서 이 땅을 너희에게 주신 줄을 내가 아노라 우리가 너희를 심히 두려워하고 이 땅 주민들이 다 너희 앞에서 간담이 녹나니", "and said to the men, “I know that the Lord has given you the land, and that the fear of you has fallen upon us, and that all the inhabitants of the land melt away before you."], "10": ["이는 너희가 애굽에서 나올 때에 여호와께서 너희 앞에서 홍해 물을 마르게 하신 일과 너희가 요단 저쪽에 있는 아모리 사람의 두 왕 시혼과 옥에게 행한 일 곧 그들을 전멸시킨 일을 우리가 들었음이니라", "For we have heard how the Lord dried up the water of the Red Sea before you when you came out of Egypt, and what you did to the two kings of the Amorites who were beyond the Jordan, to Sihon and Og, whom you devoted to destruction."], "11": ["우리가 듣자 곧 마음이 녹았고 너희로 말미암아 사람이 정신을 잃었나니 너희의 하나님 여호와는 위로는 하늘에서도 아래로는 땅에서도 하나님이시니라", "And as soon as we heard it, our hearts melted, and there was no spirit left in any man because of you, for the Lord your God, he is God in the heavens above and on the earth beneath."]}}};
var LESSONS34={"mon": {"name": "마음 열기", "tag": "OPEN OUR HEARTS", "title": "말씀 속으로 들어가요!", "en": "Feel the Story!", "color": "#F6D6D1", "ink": "#7A3A35", "teaser": "아브라함과 이삭이 산에 오르는 이야기", "qs": [{"type": "pickmany", "label": "모두 고르기 · 창 22:6", "q": "아브라함과 이삭이 산으로 올라가고 있어요. 말씀에 나온 물건들을 찾아 모두 골라요.", "en": "Abraham and Isaac are walking up the mountain. Choose the things mentioned in the Bible.", "opts": [["나무", "Wood", "wood"], ["불", "Fire", "fire"], ["빵", "Bread", "bread"], ["칼", "Knife", "knife"]], "answer": [0, 1, 3], "ok": "맞아요! 아브라함은 번제 나무와 불, 칼을 가지고 올라갔어요.", "no": "창세기 22장 6절을 다시 읽어 볼까요? 빵은 나오지 않아요."}, {"type": "fill", "label": "써 보기 · 창 22:7", "q": "산을 올라가던 이삭이 아버지에게 질문했어요. 이삭이 한 말을 완성해 보세요.", "en": "Isaac asked his father a question. Fill in the missing word.", "parts": ["“불과 나무는 있거니와 번제할 ", 0, "은 어디 있나이까?”"], "ok": "잘했어요! 이삭은 번제할 어린양이 어디 있는지 물었어요."}, {"type": "match", "label": "순서 맞추기 · 창 22:6-13", "q": "아브라함과 이삭의 이야기를 순서대로 연결해요. 왼쪽을 누르고 알맞은 순서를 오른쪽에서 눌러요.", "en": "Put the events in the correct order. Tap an event on the left, then tap its place in the order on the right.", "left": [["하나님이 준비하신 숫양을 발견했어요.", "They found the ram God provided."], ["아브라함과 이삭이 함께 산에 올라갔어요.", "Abraham and Isaac went up the mountain."], ["이삭이 번제할 어린양이 어디 있는지 물었어요.", "Isaac asked where the lamb was."]], "right": [["첫 번째", "First"], ["두 번째", "Second"], ["세 번째", "Third"]], "answer": [2, 0, 1], "ok": "모두 맞았어요! 산에 올라가고, 이삭이 묻고, 하나님이 준비하신 숫양을 발견했어요."}, {"type": "text", "label": "한두 단어로 쓰기 · 창 22:13", "q": "하나님이 준비하신 숫양을 발견한 아브라함은 어떤 마음이었을까요? 한두 단어로 적어 보세요.", "en": "How do you think Abraham felt when he found the ram God provided? Write one or two words.", "ph": "아브라함의 마음", "ok": "멋져요! 아브라함의 마음을 상상해 봤어요."}]}, "tue": {"name": "말씀 찾기", "tag": "VIEWING WHAT HAS BEEN GIVEN", "title": "말씀에 있는 그대로 찾아요", "en": "Explore the Word.", "color": "#E1DBF8", "ink": "#4F4290", "teaser": "믿음과 함께 일하는 것은?", "qs": [{"type": "single", "label": "고르기 · 22절", "q": "아브라함의 믿음은 무엇과 함께 일했나요? 정답을 골라요.", "en": "What worked together with Abraham's faith? Choose the correct answer.", "opts": [["말", "Words"], ["행함", "Actions"], ["생각", "Thoughts"]], "answer": 1, "ok": "맞아요! 아브라함의 믿음은 행함과 함께 일했어요.", "no": "22절을 다시 읽어 볼까요?"}, {"type": "blanks", "label": "빈칸 채우기 · 22절", "q": "알맞은 말을 골라 빈칸에 넣어 보세요.", "en": "Choose the correct words to fill in the blanks.", "lines": [["믿음이 그의 ", 0, "과 함께 일하고, 행함으로 믿음이 ", 1, "하게 되었느니라."]], "words": ["행함", "온전", "사랑"], "answers": ["행함", "온전"], "ok": "맞아요! 믿음이 행함과 함께 일하고, 행함으로 믿음이 온전하게 되었어요."}, {"type": "single", "label": "고르기 · 23절", "q": "아브라함은 무엇이라고 불렸나요? 알맞은 답을 골라요.", "en": "What was Abraham called? Choose the correct answer.", "opts": [["하나님의 종", "God's servant"], ["하나님의 벗", "God's friend"], ["하나님의 선지자", "God's prophet"]], "answer": 1, "ok": "맞아요! 아브라함은 하나님의 벗이라 칭함을 받았어요.", "no": "23절을 다시 읽어 볼까요?"}, {"type": "match", "label": "짝 맞추기 · 26절", "q": "야고보는 행함이 없는 믿음을 무엇에 비유했나요? 왼쪽을 누르고 알맞은 것을 오른쪽에서 눌러요.", "en": "What does James compare faith without actions to? Tap the left, then tap the matching answer on the right.", "left": [["행함이 없는 믿음", "Faith without actions"]], "right": [["뿌리 없는 나무", "A tree without roots"], ["영혼 없는 몸", "A body without the spirit"]], "answer": [1], "ok": "맞아요! 행함이 없는 믿음은 영혼 없는 몸과 같아요."}]}, "wed": {"name": "숨은 이야기", "tag": "FINDING HIDDEN STORIES", "title": "왜 그렇게 행동했을까요?", "en": "Why Did They Act That Way?", "color": "#DCE7C6", "ink": "#44572A", "teaser": "아브라함과 라합은 왜 그렇게 했을까?", "qs": [{"type": "single", "label": "고르기 · 21-23절", "q": "아브라함은 왜 하나님의 말씀에 순종했을까요? 알맞은 답을 골라요.", "en": "Why did Abraham obey God's Word? Choose the correct answer.", "opts": [["사람들에게 칭찬받고 싶어서", "To receive praise from others."], ["하나님을 믿고 신뢰했기 때문에", "Because he believed and trusted God."], ["자신이 용감하다는 것을 보여주려고", "To show how brave he was."]], "answer": 1, "ok": "맞아요! 아브라함은 하나님을 믿고 신뢰했기 때문에 순종했어요.", "no": "다시 생각해 봐요. 아브라함은 무엇을 믿었을까요?"}, {"type": "single", "label": "고르기 · 25절 · 수 2:9-11", "q": "라합은 왜 위험을 무릅쓰고 정탐꾼들을 도와주었을까요? 알맞은 생각을 골라요.", "en": "Why did Rahab risk her safety to help the spies? Choose the correct thought.", "opts": [["하나님은 참 하나님이시니까!", "Because the Lord is the true God!"], ["정탐꾼들에게 칭찬받고 싶으니까!", "Because I want the spies to praise me!"]], "answer": 0, "ok": "맞아요! 라합은 여호와가 참 하나님이시라고 믿었어요.", "no": "여호수아 2장 9-11절을 다시 읽어 볼까요?"}, {"type": "blanks", "label": "빈칸 채우기 · 21-25절", "q": "아브라함과 라합의 믿음에는 어떤 공통점이 있을까요? 알맞은 말을 골라 빈칸에 넣어 보세요.", "en": "What did Abraham and Rahab have in common? Choose the correct words to fill in the blanks.", "lines": [["두 사람 모두 하나님을 ", 0, "했고, 그 믿음을 ", 1, "으로 나타냈어요."]], "words": ["신뢰", "행동", "말"], "answers": ["신뢰", "행동"], "ok": "맞아요! 두 사람 모두 하나님을 신뢰했고, 그 믿음을 행동으로 나타냈어요."}, {"type": "match", "label": "짝 맞추기 · 21-25절", "q": "아브라함과 라합은 하나님을 믿는 마음을 어떻게 행동으로 나타냈나요? 왼쪽을 누르고 알맞은 행동을 오른쪽에서 눌러요.", "en": "How did Abraham and Rahab show their trust in God through their actions? Tap a person on the left, then tap the matching action.", "left": [["아브라함", "Abraham"], ["라합", "Rahab"]], "right": [["정탐꾼들을 도와주었어요.", "Helped the spies."], ["하나님의 말씀에 순종했어요.", "Obeyed God's Word."]], "answer": [1, 0], "ok": "모두 맞았어요! 아브라함은 하나님의 말씀에 순종했고, 라합은 정탐꾼들을 도와주었어요."}]}, "thu": {"name": "하나님 마음", "tag": "ENCOUNTERING THE HEART OF GOD", "title": "하나님의 마음을 알아가요!", "en": "Getting to Know God's Heart!", "color": "#FBE3D2", "ink": "#8A4A22", "teaser": "하나님은 어떤 믿음을 귀하게 여기실까?", "qs": [{"type": "single", "label": "고르기 · 23절", "q": "하나님은 아브라함의 믿음을 의로 여기셨어요. 이것은 하나님께서 무엇을 중요하게 여기신다는 뜻일까요?", "en": "God counted Abraham's faith as righteousness. What does this tell us is important to God?", "opts": [["의로 여기셨어요.", "Counted it as righteousness."], ["소중하지 않게 여기셨어요.", "Did not value his faith."], ["믿음이 없다고 하셨어요.", "Said he had no faith."]], "answer": 0, "ok": "맞아요! 하나님은 아브라함의 믿음을 의로 여기셨어요.", "no": "23절을 다시 읽어 볼까요?"}, {"type": "single", "label": "고르기 · 23절", "q": "하나님은 아브라함을 ‘하나님의 벗’이라고 부르셨어요. 이것은 하나님과 아브라함이 어떤 관계였다는 뜻일까요?", "en": "Abraham was called “God's friend.” What does this tell us about his relationship with God?", "opts": [["서로 믿고 가까이하는 관계", "A close relationship built on trust."], ["서로 모르는 사이", "A relationship between strangers."], ["서로 경쟁하는 관계", "A relationship between rivals."]], "answer": 0, "ok": "맞아요! 하나님과 아브라함은 서로 믿고 가까이하는 관계였어요.", "no": "‘벗’은 어떤 사이일까요? 다시 생각해 봐요."}, {"type": "pickmany", "label": "고르기 · 22절", "q": "하나님은 우리의 믿음이 어떻게 나타나기를 원하실까요? 알맞은 그림을 골라요.", "en": "How does God want our faith to be shown? Choose the correct picture.", "opts": [["말로만 믿어요.", "Only saying, “I believe.”", "talk"], ["믿음으로 행동해요.", "Putting faith into action.", "share"]], "answer": [1], "ok": "맞아요! 하나님은 우리의 믿음이 행동으로 나타나기를 원하세요.", "no": "22절을 다시 읽어 볼까요?"}, {"type": "single", "label": "고르기 · 26절", "q": "야고보는 행함이 없는 믿음을 영혼 없는 몸에 비유했어요. 하나님께서 기뻐하시는 믿음은 어떤 믿음일까요?", "en": "James compares faith without actions to a body without the spirit. What kind of faith pleases God?", "opts": [["행함이 없는 믿음", "Faith without actions."], ["행함이 함께하는 살아 있는 믿음", "Living faith shown through actions."]], "answer": 1, "ok": "맞아요! 하나님은 행함이 함께하는 살아 있는 믿음을 기뻐하세요.", "no": "26절을 다시 읽어 볼까요?"}]}, "fri": {"name": "내 삶으로", "tag": "INTO MY LIFE", "title": "나는 어떻게 살아야 할까요?", "en": "How Should I Live?", "color": "#FBEBB8", "ink": "#6E5410", "teaser": "믿음을 행동으로 옮기려면?", "qs": [{"type": "multi", "free": true, "label": "모두 골라 보기", "q": "나는 평소 하나님을 믿는 마음을 어떻게 나타내고 있나요? 해당하는 것을 모두 골라요.", "en": "How do you show your faith in God? Check all that apply.", "opts": [["하나님의 말씀을 따라 행동해요.", "I put God's Word into action."], ["도움이 필요한 사람을 도와요.", "I help people in need."], ["다른 사람을 사랑하고 배려해요.", "I show love and care for others."], ["아직 행동으로 옮기기 어려울 때가 많아요.", "Sometimes it's hard for me to put my faith into action."]], "answer": [0, 1, 2, 3], "ok": "좋아요! 하나님을 믿는 마음을 어떻게 나타내는지 돌아봤어요."}, {"type": "blanks", "label": "빈칸 채우기 · 약 2:1-5", "q": "하나님은 가난한 사람도 믿음에 부요하게 하셨어요. 우리는 사람들을 어떻게 대해야 할까요?", "en": "God has made the poor rich in faith. How should we treat others?", "lines": [["우리는 사람들을 ", 0, " 않고, ", 1, " 대해야 해요."]], "words": ["차별하지", "사랑하며", "무시하며"], "answers": ["차별하지", "사랑하며"], "ok": "맞아요! 우리는 사람들을 차별하지 않고, 사랑하며 대해야 해요."}, {"type": "single", "label": "고르기", "q": "하나님의 말씀대로 행동하기 어려울 때, 나는 어떻게 해야 할까요?", "en": "What should I do when it's hard to put God's Word into action?", "opts": [["포기해요.", "Give up."], ["하나님께 도움을 구하고 다시 노력해요.", "Ask God for help and try again."], ["다른 사람이 하기를 기다려요.", "Wait for someone else to do it."]], "answer": 1, "ok": "맞아요! 어려울 때는 하나님께 도움을 구하고 다시 노력해요.", "no": "다시 생각해 봐요. 어려울 때 누구에게 도움을 구할 수 있을까요?"}, {"type": "fill", "label": "써 보기", "q": "이번 주에 하나님을 믿는 마음으로 실천하고 싶은 일 한 가지를 적어 보세요.", "en": "Write one thing you want to do this week to show your faith in God.", "parts": ["나는 하나님을 믿기 때문에 ", 0, " 실천할 거예요!"], "ok": "멋져요! 이번 주에 꼭 실천해 봐요."}]}};
var LESSONS34_EN={"mon": {"name": "Open Hearts", "title": "Feel the Story!", "teaser": "Abraham and Isaac go up the mountain", "qs": [{"label": "Choose all · Gen 22:6", "ok": "That’s right! Abraham took the wood, the fire, and the knife.", "no": "Let’s read Genesis 22:6 again. There is no bread.", "q": "Abraham and Isaac are walking up the mountain. Choose the things mentioned in the Bible."}, {"label": "Write · Gen 22:7", "ok": "Well done! Isaac asked where the lamb for the burnt offering was.", "parts": ["“We have the fire and wood, but where is the ", 0, "?”"], "q": "Isaac asked his father a question. Fill in the missing word."}, {"label": "Put in order · Gen 22:6–13", "ok": "All correct! They went up the mountain, Isaac asked, and they found the ram God provided.", "q": "Put the events in the correct order. Tap an event on the left, then tap its place in the order on the right."}, {"label": "Write one or two words · Gen 22:13", "ok": "Wonderful! You imagined how Abraham felt.", "ph": "How Abraham felt", "q": "How do you think Abraham felt when he found the ram God provided? Write one or two words."}]}, "tue": {"name": "Find the Word", "title": "Explore the Word.", "teaser": "What worked with Abraham’s faith?", "qs": [{"label": "Choose · v. 22", "ok": "That’s right! Abraham’s faith worked together with his actions.", "no": "Let’s read verse 22 again.", "q": "What worked together with Abraham's faith? Choose the correct answer."}, {"label": "Fill in the blanks · v. 22", "ok": "That’s right! Faith worked together with his actions, and by his actions his faith was made complete.", "lines": [["His faith worked together with his ", 0, ", and by his actions his faith was made ", 1, "."]], "wordsEn": ["actions", "complete", "love"], "q": "Choose the correct words to fill in the blanks."}, {"label": "Choose · v. 23", "ok": "That’s right! Abraham was called God’s friend.", "no": "Let’s read verse 23 again.", "q": "What was Abraham called? Choose the correct answer."}, {"label": "Match · v. 26", "ok": "That’s right! Faith without actions is like a body without the spirit.", "q": "What does James compare faith without actions to? Tap the left, then tap the matching answer on the right."}]}, "wed": {"name": "Hidden Story", "title": "Why Did They Act That Way?", "teaser": "Why did Abraham and Rahab act?", "qs": [{"label": "Choose · vv. 21–23", "ok": "That’s right! Abraham obeyed because he believed and trusted God.", "no": "Let’s think again. What did Abraham believe?", "q": "Why did Abraham obey God's Word? Choose the correct answer."}, {"label": "Choose · v. 25 · Josh 2:9–11", "ok": "That’s right! Rahab believed the Lord is the true God.", "no": "Let’s read Joshua 2:9–11 again.", "q": "Why did Rahab risk her safety to help the spies? Choose the correct thought."}, {"label": "Fill in the blanks · vv. 21–25", "ok": "That’s right! Both trusted God and showed their faith through their actions.", "lines": [["They both ", 0, " God and showed their faith through their ", 1, "."]], "wordsEn": ["trusted", "actions", "words"], "q": "What did Abraham and Rahab have in common? Choose the correct words to fill in the blanks."}, {"label": "Match · vv. 21–25", "ok": "All correct! Abraham obeyed God’s Word, and Rahab helped the spies.", "q": "How did Abraham and Rahab show their trust in God through their actions? Tap a person on the left, then tap the matching action."}]}, "thu": {"name": "God's Heart", "title": "Getting to Know God's Heart!", "teaser": "What kind of faith does God value?", "qs": [{"label": "Choose · v. 23", "ok": "That’s right! God counted Abraham’s faith as righteousness.", "no": "Let’s read verse 23 again.", "q": "God counted Abraham's faith as righteousness. What does this tell us is important to God?"}, {"label": "Choose · v. 23", "ok": "That’s right! God and Abraham had a close relationship built on trust.", "no": "What kind of relationship is a friend? Let’s think again.", "q": "Abraham was called “God's friend.” What does this tell us about his relationship with God?"}, {"label": "Choose · v. 22", "ok": "That’s right! God wants our faith to be shown through our actions.", "no": "Let’s read verse 22 again.", "q": "How does God want our faith to be shown? Choose the correct picture."}, {"label": "Choose · v. 26", "ok": "That’s right! God is pleased with living faith shown through actions.", "no": "Let’s read verse 26 again.", "q": "James compares faith without actions to a body without the spirit. What kind of faith pleases God?"}]}, "fri": {"name": "Into My Life", "title": "How Should I Live?", "teaser": "How can I put my faith into action?", "qs": [{"label": "Check all that apply", "ok": "Good! You thought about how you show your faith.", "q": "How do you show your faith in God? Check all that apply."}, {"label": "Fill in the blanks · Jas 2:1–5", "ok": "That’s right! We should treat others without favoritism and with love.", "lines": [["We should treat others ", 0, " and ", 1, "."]], "wordsEn": ["without favoritism", "with love", "by ignoring"], "q": "God has made the poor rich in faith. How should we treat others?"}, {"label": "Choose", "ok": "That’s right! When it’s hard, we ask God for help and try again.", "no": "Let’s think again. Who can we ask for help?", "q": "What should I do when it's hard to put God's Word into action?"}, {"label": "Write", "ok": "Great! Try it this week.", "parts": ["Because I trust God, I will ", 0, "."], "q": "Write one thing you want to do this week to show your faith in God."}]}};
/* parent guide #34 (text from the church's guide, Korean and English) */
var PG34={"week": {"chip": "이번 주 말씀 한눈에 보기", "title": "믿음은 행동으로 보여요!", "sub": "야고보서 — 믿음과 행함의 관계", "period": "2026.11.9–11.15 · 부모님을 위한 묵상 가이드", "ref": "야고보서 2:21-26", "color": "#FBEBB8", "ink": "#6E5410", "desc": "한 주의 핵심 메시지와 주제", "refs": [["본문", "야고보서 2:21–26"], ["참고 말씀", "창세기 22:1–14, 여호수아 2:9–11, 야고보서 1–5장"], ["암송 말씀", "야고보서 2:26"]], "parts": [["이번 주 묵상의 이해", ["이번 주에는 야고보서를 통해 믿음과 행함의 관계를 살펴봅니다. 야고보는 행함이 없는 믿음은 죽은 것이라고 말하면서, 아브라함과 라합의 이야기를 통해 살아 있는 믿음이 무엇인지 설명합니다.", "우리는 하나님의 은혜로, 믿음을 통해 구원받습니다(엡 2:8–9). 그렇다면 야고보가 행함을 강조하는 이유는 무엇일까요? 야고보는 행함을 구원을 얻기 위한 조건으로 제시하는 것이 아니라, 참된 믿음이 삶에서 어떻게 드러나는지를 강조합니다. 믿음과 행함은 분리된 것이 아닙니다. 하나님을 진정으로 믿고 신뢰하는 마음은 그분의 말씀에 순종하는 행동으로 이어지기 때문입니다.", "아브라함은 하나님의 약속을 믿었고, 그 믿음은 이삭을 바치라는 말씀에 순종하려는 행동으로 나타났습니다. 라합 역시 이스라엘의 하나님이 참 하나님이심을 믿었기에 정탐꾼들을 보호했습니다. 두 사람은 서로 다른 상황에 있었지만, 하나님을 믿는 마음이 구체적인 행동으로 나타났다는 공통점을 가지고 있습니다.", "야고보서가 강조하는 행함은 개인적인 순종에만 머무르지 않습니다. 가난한 사람을 차별하지 않고, 도움이 필요한 이웃을 돌보며, 사랑을 실천하는 공동체의 삶으로 이어집니다. 하나님을 믿는다는 고백이 실제 삶의 태도와 행동에서도 드러나야 한다는 것입니다.", "이번 주 묵상을 통해 아이들이 착한 행동을 많이 해야 하나님께 사랑받을 수 있다고 생각하지 않도록 주의해 주세요. 중요한 것은 행동의 양이나 결과가 아니라 하나님을 믿고 사랑하는 마음입니다. 우리는 때로 말씀대로 행동하지 못할 수 있지만, 그때에도 하나님께 도움을 구하며 다시 순종하는 법을 배워갑니다.", "<b>이번 주 묵상의 핵심은 하나님을 믿는 마음이 우리의 행동으로 나타나며, 그 과정에서 믿음이 온전해져 간다는 사실을 발견하는 것입니다.</b>"]]], "verse": ["야고보서 2:26", "영혼 없는 몸이 죽은 것 같이 행함이 없는 믿음은 죽은 것이니라"], "closing": {"title": "이번 주 묵상을 마치며", "body": ["야고보는 행함이 없는 믿음은 죽은 것이라고 말합니다. 이 말씀은 우리에게 더 많은 일을 해서 하나님의 사랑을 얻으라는 요구가 아닙니다. 우리가 고백하는 믿음이 실제 삶과 분리되어 있지는 않은지 돌아보라는 가르침입니다.", "아브라함과 라합은 하나님을 믿었기 때문에 행동했습니다. 그들의 믿음은 서로 다른 모습으로 나타났지만, 두 사람 모두 하나님을 신뢰하는 마음을 삶에서 드러냈습니다.", "이번 주 아이들이 믿음을 단순히 알고 고백하는 데서 그치지 않고, 하나님을 신뢰하며 말씀에 순종하는 삶으로 조금씩 자라가기를 바랍니다."], "keyTitle": "이번 주 핵심", "key": "하나님을 믿는 마음은 우리의 행동으로 나타납니다. 그리고 그 순종의 과정에서 우리의 믿음은 더욱 온전해져 갑니다."}}, "mon": {"day": "월요일", "name": "마음 열기", "sub": "말씀 속으로 들어가요!", "title": "창세기 22:1–14", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "월요일에는 야고보서에서 언급하는 아브라함의 순종을 이해하기 위해 창세기 22장의 이야기로 돌아갑니다.", "body": ["아브라함과 이삭이 산으로 올라가는 장면을 함께 읽으며, 아이들이 이야기 속 상황을 구체적으로 상상하도록 도와주세요. 나무와 불, 칼을 살펴보고 이삭이 아버지에게 던진 질문을 읽으면서 두 사람이 어떤 상황에 있었는지 이해하게 됩니다.", "특히 이삭이 번제할 어린양이 어디 있는지 물었을 때, 아브라함은 하나님께서 친히 준비하실 것이라고 대답합니다(창 22:8). 이는 아브라함이 하나님의 약속을 신뢰하고 있음을 보여주는 중요한 장면입니다.", "마지막 질문에서는 하나님이 준비하신 숫양을 발견했을 때 아브라함이 어떤 마음이었을지 상상하게 됩니다. 성경은 이때 아브라함의 감정을 직접 기록하지 않으므로 정해진 답을 요구하지 마세요. 안도감이나 감사함, 놀라움 등 아이들이 상상하는 마음을 자유롭게 표현하도록 격려해 주세요.", "무엇보다 하나님께서 이삭을 실제로 희생하게 하지 않으시고 숫양을 준비하셨다는 결말까지 충분히 읽어 주세요. 이 이야기는 아이들에게 두려운 명령을 무조건 따라야 한다는 교훈이 아니라, 하나님의 약속을 신뢰했던 아브라함의 믿음을 보여주는 사건입니다."]}, "tue": {"day": "화요일", "name": "말씀 찾기", "sub": "말씀에 있는 그대로 찾아요!", "title": "야고보서 2:21–26", "color": "#E1DBF8", "ink": "#4F4290", "focus": "화요일에는 야고보가 아브라함의 이야기를 통해 무엇을 가르치고 있는지 말씀에서 직접 발견합니다.", "body": ["22절의 '믿음이 그의 행함과 함께 일하고'라는 표현에 주목해 주세요. 야고보는 믿음과 행함을 서로 다른 두 가지로 설명하지 않습니다. 아브라함의 믿음은 순종이라는 행동과 함께 나타났고, 그 행함으로 믿음이 온전하게 되었다고 말합니다.", "여기서 '온전하게 되었다'는 것은 아브라함에게 믿음이 전혀 없었는데 행동을 통해 처음으로 믿음을 얻게 되었다는 뜻이 아닙니다. 이미 하나님을 믿었던 아브라함의 믿음이 순종을 통해 더욱 분명하게 드러났다는 의미입니다.", "23절에서 아브라함이 '하나님의 벗'이라고 불렸다는 사실도 함께 확인합니다. 이 표현은 목요일에 하나님과 아브라함의 관계를 더 깊이 생각하는 기초가 됩니다.", "마지막으로 26절에서 야고보가 행함이 없는 믿음을 영혼 없는 몸에 비유한 이유를 살펴보세요. 몸에 생명이 있으면 움직임이 나타나는 것처럼, 살아 있는 믿음도 삶에서 그 모습이 드러납니다.", "오늘은 말씀의 의미를 모두 설명하기보다 아이들이 본문에 기록된 표현을 정확하게 찾도록 도와주세요."]}, "wed": {"day": "수요일", "name": "숨은 이야기", "sub": "왜 그렇게 행동했을까요?", "title": "야고보서 2:21–25, 여호수아 2:9–11", "color": "#DCE7C6", "ink": "#44572A", "focus": "수요일에는 아브라함과 라합이 무엇을 했는지보다 왜 그렇게 행동했는지 생각해 봅니다.", "body": ["아브라함은 사람들에게 인정받거나 자신의 용기를 보여주기 위해 순종한 것이 아닙니다. 그는 하나님과 그분의 약속을 신뢰했습니다. 히브리서 11:17–19은 아브라함이 하나님께서 이삭을 죽은 자 가운데서도 다시 살리실 수 있다고 믿었음을 보여줍니다.", "라합 역시 단순히 낯선 사람들을 도와준 것이 아닙니다. 여호수아 2:9–11을 보면 라합은 하나님께서 이스라엘을 위해 행하신 일들을 들었고, 하나님이 하늘과 땅의 하나님이심을 인정했습니다. 그 믿음이 정탐꾼들을 보호하는 행동으로 이어졌습니다.", "두 사람은 처한 상황과 행동이 달랐지만 하나님을 믿고 신뢰했다는 공통점이 있습니다. 아이들이 인물의 행동만 기억하는 데 그치지 않고, 그 행동을 이끌었던 믿음을 발견하도록 도와주세요.", "특히 믿음이란 단순히 하나님이 계시다는 사실을 아는 것이 아니라, 하나님을 신뢰하기 때문에 자신의 선택과 행동에도 변화가 나타나는 것임을 이해하도록 안내하면 좋겠습니다."]}, "thu": {"day": "목요일", "name": "하나님 마음", "sub": "하나님의 마음을 알아가요!", "title": "야고보서 2:22–26", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "목요일에는 아브라함과 라합의 행동을 통해 하나님이 어떤 믿음을 귀하게 여기시는지 살펴봅니다.", "body": ["먼저 23절은 아브라함이 하나님을 믿었고, 하나님께서 그 믿음을 의로 여기셨다고 말합니다. 하나님은 사람에게 보이는 행동이나 업적만을 중요하게 여기시는 분이 아닙니다. 하나님을 믿고 신뢰하는 것이 하나님과의 관계에서 중요하다는 사실을 발견하도록 도와주세요.", "특히 아브라함이 '하나님의 벗'이라고 불렸다는 표현에 주목해 주세요. 벗은 서로를 알고 신뢰하며 가까이 지내는 관계를 떠올리게 합니다. 하나님께서 아브라함을 단순히 명령을 수행하는 사람으로만 대하신 것이 아니라, 믿음의 관계 안에서 그를 받아 주셨다는 의미를 생각해 볼 수 있습니다.", "다만 아브라함이 순종을 많이 했기 때문에 하나님의 친구가 될 자격을 얻었다고 설명하지 않도록 주의해야 합니다. 아브라함은 먼저 하나님을 믿었고, 그 믿음이 순종으로 나타났습니다.", "22절과 26절을 통해서는 하나님을 신뢰하는 믿음이 삶에서 어떻게 드러나는지 살펴봅니다. 말로만 믿는다고 하는 것과 믿음에 따라 행동하는 것의 차이를 생각하면서, 하나님께서 원하시는 믿음은 삶과 분리되지 않는 살아 있는 믿음임을 발견하도록 도와주세요.", "오늘은 아이들에게 무엇을 해야 하는지 묻기보다, 이 말씀을 통해 하나님이 어떤 분이신지, 하나님께서 믿음을 어떻게 바라보시는지 생각하도록 이끄는 것이 중요합니다."]}, "fri": {"day": "금요일", "name": "내 삶으로", "sub": "나는 어떻게 살아야 할까요?", "title": "야고보서 2:21–26, 2:1–5", "color": "#D6ECF5", "ink": "#2F5A72", "focus": "금요일에는 한 주 동안 묵상한 말씀을 자신의 삶과 연결합니다.", "body": ["첫 번째 질문에서는 아이들이 평소 하나님을 믿는 마음을 어떻게 나타내고 있는지 돌아봅니다. 말씀대로 행동하는 모습뿐 아니라, 믿음을 행동으로 옮기기 어려웠던 경험도 솔직하게 인정할 수 있도록 도와주세요. 이 질문은 아이들의 신앙을 평가하기 위한 것이 아닙니다.", "두 번째 질문은 야고보서 2장 앞부분과 연결됩니다. 하나님은 가난한 사람들을 세상의 기준으로 판단하지 않으시며, 믿음에 부요한 자로 택하셨다고 말씀합니다(약 2:5). 그런데 당시 교회 안에서는 부유한 사람을 우대하고 가난한 사람을 차별하는 일이 있었습니다.", "아이들이 사람의 외모나 소유, 인기에 따라 다른 사람을 대하지 않고, 하나님의 사랑을 기억하며 모든 사람을 존중해야 한다는 사실을 생각하도록 도와주세요. 이는 단순한 예절이 아니라 하나님을 믿는 마음이 이웃을 대하는 태도에 나타나는 것입니다.", "세 번째 질문에서는 말씀대로 행동하기 어려울 때 어떻게 해야 하는지 생각합니다. 믿음의 삶은 한 번의 결심으로 완성되지 않습니다. 아이들이 자신의 부족함 때문에 포기하기보다 하나님께 도움을 구하고 다시 순종하는 법을 배우도록 격려해 주세요.", "마지막 질문에서는 이번 주에 실천할 수 있는 일 한 가지를 정합니다. 거창한 행동일 필요는 없습니다. 친구를 차별하지 않는 것, 가족을 돕는 것, 어려운 사람에게 먼저 다가가는 것처럼 일상에서 실천할 수 있는 작은 행동이면 충분합니다.", "이때 '무슨 착한 일을 할까?'라고 묻기보다 '하나님을 믿기 때문에 어떤 일을 해 보고 싶니?'라고 물어보세요. 행동 자체보다 그 행동의 출발점이 하나님을 향한 믿음이라는 사실을 기억하도록 도울 수 있습니다."]}};
var PG34_EN={"week": {"chip": "This Week at a Glance", "title": "Faith Shows Through Actions!", "sub": "James — How Faith and Actions Belong Together", "period": "Nov 9 – Nov 15, 2026 · Devotional Guide for Parents", "ref": "James 2:21–26", "desc": "This week’s main message and theme", "refs": [["Passage", "James 2:21–26"], ["Further reading", "Genesis 22:1–14; Joshua 2:9–11; James 1–5"], ["Memory verse", "James 2:26"]], "parts": [["Understanding This Week's Devotional", ["This week, we will explore the relationship between faith and actions through the book of James. James teaches that faith without works is dead, using Abraham and Rahab as examples of what living faith looks like.", "We are saved by God's grace through faith (Ephesians 2:8–9). Why, then, does James emphasize works? James is not teaching that good actions earn salvation. Rather, he explains that genuine faith becomes visible through the way we live.", "Abraham trusted God's promises, and his faith was expressed through obedience. Rahab believed that the Lord was the true God, and her faith led her to protect the spies. Although their circumstances were very different, both demonstrated their faith through concrete actions.", "James also connects faith to the way believers treat others. Living faith is expressed by caring for people in need, refusing to show favoritism, and loving our neighbors.", "As you guide your child, be careful not to communicate that doing more good deeds makes us worthy of God's love. Our actions do not earn God's grace. Instead, we learn to obey because we trust and love Him. When we struggle to obey, we can ask God for help and continue growing.", "<b>The central message this week is that genuine faith becomes visible through our actions and grows toward maturity as we obey God.</b>"]]], "verse": ["James 2:26", "For as the body apart from the spirit is dead, so also faith apart from works is dead."], "closing": {"title": "Closing Reflection for Parents", "body": ["James reminds us that faith without works is dead. This is not a command to earn God's love through good behavior. It is an invitation to examine whether the faith we profess is being expressed in the way we live.", "Abraham and Rahab acted because they trusted God. Their actions were different, but both reflected genuine faith.", "As this devotional week comes to an end, encourage your child to see faith as something that shapes everyday choices, relationships, and acts of love."], "keyTitle": "Key message", "key": "Our faith in God is shown through our actions, and through obedience, our faith continues to grow toward maturity."}, "color": "#FBEBB8", "ink": "#6E5410"}, "mon": {"day": "Monday", "name": "Open Hearts", "sub": "Feel the Story!", "title": "Genesis 22:1–14", "focus": "Begin by reading the story of Abraham and Isaac in Genesis 22. Help your child imagine the journey up the mountain by noticing the wood, fire, knife, and conversation between Abraham and Isaac.", "body": ["When Isaac asks about the lamb, Abraham responds that God will provide. This moment helps children see Abraham's trust in God's promises.", "In the final question, your child will imagine how Abraham may have felt when he discovered the ram. Scripture does not explicitly describe his emotions, so allow your child to suggest different feelings without insisting on one correct answer.", "Be sure to read through the end of the story, emphasizing that God did not allow Isaac to be sacrificed and provided a ram instead.", "The goal is not to teach children to follow frightening requests without question, but to help them enter the biblical story and begin recognizing Abraham's trust in God."], "color": "#F6D6D1", "ink": "#7A3A35"}, "tue": {"day": "Tuesday", "name": "Find the Word", "sub": "Explore the Word!", "title": "James 2:21–26", "focus": "Tuesday focuses on discovering what James actually says about faith and works.", "body": ["Pay special attention to verse 22, where faith is described as working together with Abraham's actions. His obedience did not create faith where none existed. Rather, his actions demonstrated and brought his existing faith to maturity.", "Verse 23 introduces Abraham as God's friend, preparing children to consider the meaning of that relationship on Thursday.", "Verse 26 compares faith without works to a body without the spirit. Just as life is evident in a living body, genuine faith becomes visible through the way a person lives.", "Help your child find these expressions directly in Scripture before discussing their deeper meaning."], "color": "#E1DBF8", "ink": "#4F4290"}, "wed": {"day": "Wednesday", "name": "Hidden Story", "sub": "Why Did They Act That Way?", "title": "James 2:21–25; Joshua 2:9–11", "focus": "On Wednesday, help your child look beyond what Abraham and Rahab did and consider why they acted.", "body": ["Abraham obeyed because he trusted God and His promises. Hebrews 11:17–19 provides additional insight into Abraham's confidence in God's power.", "Rahab helped the spies because she recognized the Lord as the true God. Joshua 2:9–11 reveals the belief behind her courageous actions.", "Although Abraham and Rahab lived in very different circumstances, they shared a common trust in God.", "Help your child understand that faith is more than knowing facts about God. Trusting God influences our choices and leads us to act according to His Word."], "color": "#DCE7C6", "ink": "#44572A"}, "thu": {"day": "Thursday", "name": "God's Heart", "sub": "Getting to Know God's Heart!", "title": "James 2:22–26", "focus": "Thursday focuses on what the passage reveals about God and how He regards faith.", "body": ["Verse 23 tells us that Abraham believed God and that his faith was counted as righteousness. Help your child recognize the importance of trusting God rather than focusing only on outward achievements.", "The description of Abraham as God's friend offers an opportunity to discuss a close relationship built on trust. Abraham did not earn God's friendship by performing enough good deeds. His obedience expressed the faith he already had in God.", "Verses 22 and 26 show that genuine faith does not remain disconnected from everyday life. It becomes visible through obedience.", "Rather than asking what your child should do today, focus on what these verses reveal about God's character, His relationship with those who trust Him, and the kind of faith He desires."], "color": "#FBE3D2", "ink": "#8A4A22"}, "fri": {"day": "Friday", "name": "Into My Life", "sub": "How Should I Live?", "title": "James 2:21–26; 2:1–5", "focus": "Friday invites children to connect the week's message to their everyday lives.", "body": ["In the first question, encourage honest reflection. Your child may recognize ways they have followed God's Word or situations where putting faith into action has been difficult. Avoid treating the answers as a measure of spiritual success.", "The second question connects to James's teaching about favoritism. God does not judge people by wealth or social position. Help your child consider how faith should shape the way we treat others, especially those who may be overlooked or excluded.", "The third question reminds children that following God's Word can be difficult. When they struggle, they can ask God for help and try again rather than giving up.", "In the final question, invite your child to choose one simple way to put faith into action. It might be helping someone at home, including a lonely classmate, or treating others with kindness.", "Instead of asking, \"What good deed will you do?\" consider asking, \"Because you trust God, what would you like to do?\"", "This helps children understand that obedience grows out of faith rather than a desire to earn God's approval."], "color": "#D6ECF5", "ink": "#2F5A72"}};
var BOOK34={id:'jas-2-21-26',no:34,ch:2,book:['야고보서','James'],title:'믿음은 행동으로 보여요!',ref:'야고보서 2:21-26',verses:VERSES34,art:'cuteHelpers'};
var MEM34={"id": "jas-2-26", "vi": 5, "ko": ["영혼 없는 몸이", "죽은 것 같이", "행함이 없는 믿음은", "죽은 것이니라"], "en": ["For as the body apart from the spirit is dead,", "so also faith apart from works is dead."]};
var PACK34={no:34,start:new Date(2026,10,9),code:'jas',
 title:'믿음은 행동으로 보여요!',titleEn:'Faith Shows Through Actions!',
 ref:'야고보서 2:21-26',refEn:'James 2:21–26',
 memRef:'야고보서 2:26',memRefEn:'James 2:26',
 mem:'영혼 없는 몸이 죽은 것 같이 행함이 없는 믿음은 죽은 것이니라',memEn:'For as the body apart from the spirit is dead, so also faith apart from works is dead.',
 verses:VERSES34,lessons:LESSONS34,lessonsEn:LESSONS34_EN,pg:PG34,pgEn:PG34_EN,book:BOOK34,memo:MEM34,bible:BIBLE34};

/* ---------- #35 · 베드로전서 4:7-11 · 기도하고 뜨겁게 사랑해요 (2026.11.16–11.22) ---------- */
var VERSES35=[[7, "만물의 마지막이 가까이 왔으니 그러므로 너희는 정신을 차리고 근신하여 기도하라", "The end of all things is at hand; therefore be self-controlled and sober-minded for the sake of your prayers.", 1], [8, "무엇보다도 뜨겁게 서로 사랑할지니 사랑은 허다한 죄를 덮느니라", "Above all, keep loving one another earnestly, since love covers a multitude of sins.", 1], [9, "서로 대접하기를 원망 없이 하고", "Show hospitality to one another without grumbling."], [10, "각각 은사를 받은 대로 하나님의 여러 가지 은혜를 맡은 선한 청지기 같이 서로 봉사하라", "As each has received a gift, use it to serve one another, as good stewards of God's varied grace:"], [11, "만일 누가 말하려면 하나님의 말씀을 하는 것 같이 하고 누가 봉사하려면 하나님이 공급하시는 힘으로 하는 것 같이 하라 이는 범사에 예수 그리스도로 말미암아 하나님이 영광을 받으시게 하려 함이니 그에게 영광과 권능이 세세에 무궁하도록 있느니라 아멘", "whoever speaks, as one who speaks oracles of God; whoever serves, as one who serves by the strength that God supplies—in order that in everything God may be glorified through Jesus Christ. To him belong glory and dominion forever and ever. Amen."]];
var BIBLE35={"1pe": {"4": {"7": ["만물의 마지막이 가까이 왔으니 그러므로 너희는 정신을 차리고 근신하여 기도하라", "The end of all things is at hand; therefore be self-controlled and sober-minded for the sake of your prayers."], "8": ["무엇보다도 뜨겁게 서로 사랑할지니 사랑은 허다한 죄를 덮느니라", "Above all, keep loving one another earnestly, since love covers a multitude of sins."], "9": ["서로 대접하기를 원망 없이 하고", "Show hospitality to one another without grumbling."], "10": ["각각 은사를 받은 대로 하나님의 여러 가지 은혜를 맡은 선한 청지기 같이 서로 봉사하라", "As each has received a gift, use it to serve one another, as good stewards of God's varied grace:"], "11": ["만일 누가 말하려면 하나님의 말씀을 하는 것 같이 하고 누가 봉사하려면 하나님이 공급하시는 힘으로 하는 것 같이 하라 이는 범사에 예수 그리스도로 말미암아 하나님이 영광을 받으시게 하려 함이니 그에게 영광과 권능이 세세에 무궁하도록 있느니라 아멘", "whoever speaks, as one who speaks oracles of God; whoever serves, as one who serves by the strength that God supplies—in order that in everything God may be glorified through Jesus Christ. To him belong glory and dominion forever and ever. Amen."]}}};
var LESSONS35={"mon": {"name": "마음 열기", "tag": "OPEN OUR HEARTS", "title": "말씀 속으로 들어가요!", "en": "Feel the Story!", "color": "#F6D6D1", "ink": "#7A3A35", "teaser": "어려운 때에 함께 모여 편지를 듣는 사람들", "qs": [{"type": "multi", "free": true, "label": "모두 고르기 · 벧전 4:7", "q": "예수님을 믿는다는 이유로 어려움을 겪던 사람들이 함께 모여 베드로의 편지를 듣고 있어요. 여러분이 그 자리에 있다면 어떤 소리가 들릴까요? 모두 골라요.", "en": "Imagine you are with Christians facing hard times because they believe in Jesus. As they listen to Peter's letter, what sounds might you hear? Choose all you like.", "opts": [["편지를 읽어 주는 목소리", "Someone reading the letter"], ["조용히 기도하는 소리", "People praying quietly"], ["서로 위로하는 목소리", "People comforting one another"]], "answer": [0, 1, 2], "ok": "좋아요! 그 자리의 소리를 상상해 봤어요."}, {"type": "multi", "free": true, "label": "모두 고르기 · 벧전 4:9", "q": "베드로는 “서로 대접하기를 원망 없이 하고”(9절)라고 말했어요. 여러분이 그 자리에 있다면 사람들이 어떤 모습으로 서로를 도와주고 있을까요? 모두 골라요.", "en": "Peter said, “Show hospitality to one another without grumbling.” (v. 9) How might you see people helping one another? Choose all you like.", "opts": [["배고픈 사람에게 기쁜 마음으로 음식을 나누어 주어요.", "Sharing food gladly with someone who is hungry."], ["혼자 있는 사람을 반갑게 맞아 주어요.", "Welcoming someone who is alone."], ["쉴 곳이 필요한 사람에게 자리를 내어 주어요.", "Offering a place to rest to someone who needs it."]], "answer": [0, 1, 2], "ok": "멋져요! 원망 없는 대접이 어떤 모습인지 떠올려 봤어요."}, {"type": "text", "label": "써 보기 · 벧전 4:8", "q": "만약 여러분이 슬프고 걱정되는 마음으로 그 자리에 앉아 있다면, 누군가 여러분에게 어떤 사랑을 보여 주었으면 좋겠나요?", "en": "If you were sitting there feeling sad or worried, how would you want someone to show you love?", "ph": "내가 받고 싶은 사랑", "ok": "잘했어요! 내가 받고 싶은 사랑을 생각해 봤어요."}, {"type": "pickmany", "label": "그림 고르기 · 벧전 4:8", "q": "베드로의 편지를 듣던 사람들이 어려움 속에서도 서로 사랑하는 모습을 상상해 보세요. 그들의 얼굴에는 어떤 표정이 보일까요? 모두 골라요.", "en": "Imagine the people listening to Peter's letter showing love during hard times. What expressions might you see? Choose all you like.", "opts": [["기쁜 얼굴", "Happy", "f_happy"], ["평안한 얼굴", "Peaceful", "f_peace"], ["감동한 얼굴", "Touched", "f_touch"], ["걱정하는 얼굴", "Worried", "f_worry"]], "ok": "좋아요! 걱정하는 얼굴이어도 괜찮아요. 어려움 속에서도 서로 사랑할 수 있어요."}]}, "tue": {"name": "말씀 찾기", "tag": "VIEWING WHAT HAS BEEN GIVEN", "title": "말씀에 있는 그대로 찾아요", "en": "Explore the Word.", "color": "#E1DBF8", "ink": "#4F4290", "teaser": "마지막이 가까이 왔으니 무엇을 할까요?", "qs": [{"type": "single", "label": "고르기 · 7절", "q": "베드로는 만물의 마지막이 가까이 왔으니 무엇을 하라고 했나요?", "en": "What did Peter tell believers to do because the end of all things was near?", "opts": [["기도해요", "Pray"], ["걱정해요", "Worry"], ["숨어요", "Hide"]], "answer": 0, "ok": "맞아요! 베드로는 정신을 차리고 기도하라고 했어요.", "no": "7절을 다시 읽어 볼까요?"}, {"type": "blanks", "label": "빈칸 채우기 · 8절", "q": "베드로는 무엇보다도 무엇을 하라고 했나요? 알맞은 말을 골라 빈칸에 넣어요.", "en": "What did Peter tell believers to do above all?", "lines": [["“무엇보다도 뜨겁게 서로 ", 0, " 할지니”"]], "words": ["기도", "사랑", "봉사"], "answers": ["사랑"], "ok": "맞아요! 무엇보다도 뜨겁게 서로 사랑하라고 했어요."}, {"type": "single", "label": "고르기 · 9절", "q": "베드로는 우리가 서로 대접할 때 어떻게 하라고 했나요?", "en": "How did Peter say we should show hospitality to one another?", "opts": [["원망 없이", "Without grumbling"], ["불평하면서", "With complaining"], ["자랑하면서", "While showing off"]], "answer": 0, "ok": "맞아요! 원망 없이 서로 대접하라고 했어요.", "no": "9절을 다시 읽어 볼까요?"}, {"type": "match", "label": "짝 맞추기 · 11절", "q": "베드로는 말하는 사람과 봉사하는 사람이 각각 어떻게 하라고 했나요? 왼쪽을 누르고 알맞은 것을 오른쪽에서 눌러요.", "en": "What did Peter tell those who speak and serve to do? Tap the left, then tap the matching answer on the right.", "left": [["말하는 사람", "One who speaks"], ["봉사하는 사람", "One who serves"]], "right": [["하나님께서 주시는 힘으로 섬겨요.", "Serve with God's strength."], ["하나님의 말씀을 전해요.", "Speak God's words."]], "answer": [1, 0], "ok": "모두 맞았어요! 말하는 사람은 하나님의 말씀을 전하고, 봉사하는 사람은 하나님이 주시는 힘으로 섬겨요."}]}, "wed": {"name": "숨은 이야기", "tag": "FINDING HIDDEN STORIES", "title": "왜 그렇게 행동했을까요?", "en": "Why Did They Act That Way?", "color": "#DCE7C6", "ink": "#44572A", "teaser": "기도하고 사랑하고 섬기는 이유", "qs": [{"type": "single", "label": "고르기 · 7절", "q": "베드로는 왜 어려운 때에도 기도하라고 했을까요? 알맞은 말을 골라요.", "en": "Why did Peter tell believers to pray during hard times? Choose the correct answer.", "opts": [["하나님을 의지하기 위해서", "To trust God."], ["하나님을 잊어버리기 위해서", "To forget God."]], "answer": 0, "ok": "맞아요! 기도는 하나님을 의지하는 믿음의 표현이에요.", "no": "다시 생각해 봐요. 어려울 때 누구를 의지할 수 있을까요?"}, {"type": "single", "label": "☆ 고르기 · 8절", "q": "베드로는 “사랑은 허다한 죄를 덮느니라”라고 했어요. 어떤 모습이 이 말씀에 더 가까울까요?", "en": "Peter said, “Love covers a multitude of sins.” Which action shows this love?", "opts": [["친구의 실수를 계속 놀려요.", "Keep teasing a friend for making a mistake."], ["친구의 실수를 용서하고 계속 사랑해요.", "Forgive a friend and keep loving them."]], "answer": 1, "ok": "맞아요! 사랑은 실수를 용서하고 관계를 지켜 가요.", "no": "사랑은 친구의 실수를 어떻게 대할까요? 다시 생각해 봐요."}, {"type": "blanks", "label": "빈칸 채우기 · 9절", "q": "베드로는 왜 원망 없이 서로 대접하라고 했을까요? 알맞은 말을 골라 빈칸에 넣어요.", "en": "Why did Peter tell believers to welcome others without grumbling?", "lines": [["다른 사람을 도울 때 ", 0, "하기보다 ", 1, "하는 마음이 중요해요."]], "words": ["사랑", "불평"], "answers": ["불평", "사랑"], "ok": "맞아요! 불평하기보다 사랑하는 마음이 중요해요."}, {"type": "multi", "label": "모두 찾기 · 10절", "q": "베드로는 하나님께 받은 은사로 서로 봉사하라고 했어요. 말씀에 맞는 행동을 모두 찾아요.", "en": "Peter told believers to use God's gifts to serve one another. Choose all the actions that follow his teaching.", "opts": [["내가 잘하는 것을 친구들에게 자랑해요.", "Show off what I'm good at."], ["어려워하는 친구에게 친절하게 가르쳐 줘요.", "Kindly teach a friend who needs help."], ["내가 가진 것을 필요한 친구와 나누어요.", "Share what I have with a friend in need."]], "answer": [1, 2], "ok": "모두 맞았어요! 받은 것으로 친구를 돕고 나눠요.", "no": "받은 것은 자랑하는 것이 아니라 서로 섬기는 데 써요. 다시 골라 봐요."}]}, "thu": {"name": "하나님 마음", "tag": "ENCOUNTERING THE HEART OF GOD", "title": "하나님의 마음을 알아가요!", "en": "Getting to Know God's Heart!", "color": "#FBE3D2", "ink": "#8A4A22", "teaser": "하나님은 어떤 분이실까요?", "qs": [{"type": "single", "label": "고르기 · 10절", "q": "베드로는 우리가 받은 은사를 ‘하나님의 여러 가지 은혜’와 연결해서 말했어요. 이 말씀을 통해 하나님은 어떤 분이심을 알 수 있나요?", "en": "Peter connects our gifts with God's many kinds of grace. What does this tell us about God?", "opts": [["하나님은 우리 각 사람에게 다양한 은혜를 주시는 분이에요.", "God gives different kinds of grace to each of us."], ["하나님은 모든 사람에게 똑같은 재능만 주시는 분이에요.", "God gives everyone exactly the same talents."]], "answer": 0, "ok": "맞아요! 하나님은 각 사람에게 다양한 은혜를 주세요.", "no": "10절을 다시 읽어 볼까요?"}, {"type": "single", "label": "고르기 · 11절", "q": "11절을 읽어 보세요. 우리가 다른 사람을 섬길 때 하나님께서는 무엇을 주시나요?", "en": "Read verse 11. What does God provide when we serve others?", "opts": [["힘", "Strength"], ["걱정", "Worry"], ["두려움", "Fear"]], "answer": 0, "ok": "맞아요! 하나님은 섬길 힘을 공급해 주세요.", "no": "11절을 다시 읽어 볼까요?"}, {"type": "single", "label": "고르기 · 10절", "q": "베드로는 우리가 하나님의 은혜를 맡은 ‘선한 청지기’라고 했어요. 하나님께서 우리에게 은혜를 맡기신 것을 통해 하나님의 어떤 마음을 알 수 있을까요?", "en": "Peter called us stewards of God's grace. What does this show us about God's heart?", "opts": [["하나님은 우리에게 은혜를 맡기시고 서로 섬기는 일에 참여하게 하세요.", "God trusts us with His grace and invites us to serve others."], ["하나님은 우리가 받은 은혜를 다른 사람과 나누지 않기를 바라세요.", "God wants us to keep His grace to ourselves."]], "answer": 0, "ok": "맞아요! 하나님은 우리가 은혜를 나누는 일에 함께하게 하세요.", "no": "청지기는 맡은 것을 어떻게 사용하는 사람일까요?"}, {"type": "blanks", "label": "빈칸 채우기 · 11절", "q": "베드로는 우리가 서로 섬길 때 하나님께 영광이 돌아가게 하라고 했어요. 우리의 섬김을 통해 누구의 사랑과 은혜가 드러나야 할까요?", "en": "Peter said our service should bring glory to God. Whose love and grace should shine through our service?", "lines": [["하나님은 우리의 섬김을 통해 ", 0, " 사랑과 은혜가 드러나기를 원하세요."]], "words": ["나의", "하나님의"], "answers": ["하나님의"], "ok": "맞아요! 우리의 섬김을 통해 하나님의 사랑과 은혜가 드러나요."}]}, "fri": {"name": "내 삶으로", "tag": "INTO MY LIFE", "title": "나는 어떻게 살아야 할까요?", "en": "How Should I Live?", "color": "#FBEBB8", "ink": "#6E5410", "teaser": "하나님의 사랑을 기억하며 살아요", "qs": [{"type": "pick", "label": "하나 고르기", "q": "이번 주에 베드로가 가르쳐 준 말씀 가운데 나에게 가장 필요한 것은 무엇인가요? 하나를 골라요.", "en": "Which of Peter's teachings do you need most in your life? Choose one.", "opts": [["어려울 때 하나님께 기도해요.", "Pray to God during hard times."], ["친구의 실수를 용서하고 사랑해요.", "Forgive and love a friend."], ["불평하지 않고 다른 사람을 도와요.", "Help others without complaining."], ["하나님께 받은 것으로 서로 섬겨요.", "Use God's gifts to serve others."]], "ok": "좋아요! 나에게 필요한 말씀을 골랐어요."}, {"type": "fill", "label": "써 보기", "q": "내가 사랑하기 어렵거나 도와주기 힘들었던 때가 있었나요? 그때 나는 어떻게 행동했나요?", "en": "Was there a time when it was hard to love or help someone? What did you do?", "parts": ["그때 나는 ", 0], "ok": "솔직하게 돌아봤어요. 하나님께 도움을 구해요!"}, {"type": "multi", "free": true, "label": "모두 고르기", "q": "이번 주에 하나님의 사랑을 기억하며 실천하고 싶은 것을 모두 골라요.", "en": "Choose all the ways you want to show God's love this week.", "opts": [["걱정될 때 하나님께 기도할래요.", "Pray when I'm worried."], ["친구의 실수를 용서할래요.", "Forgive a friend's mistake."], ["불평하지 않고 도울래요.", "Help without complaining."], ["내가 가진 것을 나눌래요.", "Share what I have."]], "answer": [0, 1, 2, 3], "ok": "멋져요! 하나님이 먼저 사랑해 주셨으니 우리도 사랑할 수 있어요."}], "confess": {"title": "이번 주 믿음의 고백", "en": "My Faith Confession", "ko": ["하나님, 저를 먼저 사랑해 주셔서 감사해요.", "하나님께서 보여 주신 그 사랑으로 저도 다른 사람들을 사랑할 수 있도록 도와주세요.", "그리고 기쁜 마음으로 다른 사람들을 섬길 수 있도록 힘을 주세요."], "enLines": ["Thank You, God, for loving me first.", "Help me love others with the love You have shown me.", "Give me strength to serve others with a joyful heart."]}}};
var LESSONS35_EN={"mon": {"name": "Open Hearts", "title": "Feel the Story!", "teaser": "People gathering to hear a letter in hard times", "qs": [{"label": "Choose all · 1 Pet 4:7", "ok": "Good! You imagined the sounds in that room.", "q": "Imagine you are with Christians facing hard times because they believe in Jesus. As they listen to Peter's letter, what sounds might you hear? Choose all you like."}, {"label": "Choose all · 1 Pet 4:9", "ok": "Wonderful! You pictured what hospitality without grumbling looks like.", "q": "Peter said, “Show hospitality to one another without grumbling.” (v. 9) How might you see people helping one another? Choose all you like."}, {"label": "Write · 1 Pet 4:8", "ok": "Well done! You thought about the love you would want to receive.", "ph": "The love I want to receive", "q": "If you were sitting there feeling sad or worried, how would you want someone to show you love?"}, {"label": "Choose pictures · 1 Pet 4:8", "ok": "Good! A worried face is okay too. We can love one another even in hard times.", "q": "Imagine the people listening to Peter's letter showing love during hard times. What expressions might you see? Choose all you like."}]}, "tue": {"name": "Find the Word", "title": "Explore the Word.", "teaser": "What should we do since the end is near?", "qs": [{"label": "Choose · v. 7", "ok": "That’s right! Peter told them to be self-controlled and pray.", "no": "Let’s read verse 7 again.", "q": "What did Peter tell believers to do because the end of all things was near?"}, {"label": "Fill in the blank · v. 8", "ok": "That’s right! Above all, love one another deeply.", "lines": [["“Above all, ", 0, " one another deeply.”"]], "wordsEn": ["Pray", "Love", "Serve"], "q": "What did Peter tell believers to do above all?"}, {"label": "Choose · v. 9", "ok": "That’s right! Show hospitality without grumbling.", "no": "Let’s read verse 9 again.", "q": "How did Peter say we should show hospitality to one another?"}, {"label": "Match · v. 11", "ok": "All correct! Those who speak share God’s words, and those who serve do so with the strength God supplies.", "q": "What did Peter tell those who speak and serve to do? Tap the left, then tap the matching answer on the right."}]}, "wed": {"name": "Hidden Story", "title": "Why Did They Act That Way?", "teaser": "Why pray, love, and serve?", "qs": [{"label": "Choose · v. 7", "ok": "That’s right! Prayer shows that we trust God.", "no": "Let’s think again. Who can we trust in hard times?", "q": "Why did Peter tell believers to pray during hard times? Choose the correct answer."}, {"label": "Choose ☆ · v. 8", "ok": "That’s right! Love forgives mistakes and keeps the friendship.", "no": "How does love treat a friend’s mistake? Let’s think again.", "q": "Peter said, “Love covers a multitude of sins.” Which action shows this love?"}, {"label": "Fill in the blanks · v. 9", "ok": "That’s right! Love matters more than complaining.", "lines": [["When helping others, show ", 1, " instead of ", 0, "."]], "wordsEn": ["love", "complaining"], "q": "Why did Peter tell believers to welcome others without grumbling?"}, {"label": "Choose all · v. 10", "ok": "All correct! We use what we have received to help and share.", "no": "What we receive is for serving one another, not for showing off. Let’s choose again.", "q": "Peter told believers to use God's gifts to serve one another. Choose all the actions that follow his teaching."}]}, "thu": {"name": "God's Heart", "title": "Getting to Know God's Heart!", "teaser": "What is God like?", "qs": [{"label": "Choose · v. 10", "ok": "That’s right! God gives different kinds of grace to each of us.", "no": "Let’s read verse 10 again.", "q": "Peter connects our gifts with God's many kinds of grace. What does this tell us about God?"}, {"label": "Choose · v. 11", "ok": "That’s right! God supplies the strength to serve.", "no": "Let’s read verse 11 again.", "q": "Read verse 11. What does God provide when we serve others?"}, {"label": "Choose · v. 10", "ok": "That’s right! God invites us to share His grace.", "no": "What does a steward do with what is entrusted to him?", "q": "Peter called us stewards of God's grace. What does this show us about God's heart?"}, {"label": "Fill in the blank · v. 11", "ok": "That’s right! God’s love and grace shine through our service.", "lines": [["God wants ", 0, " love and grace to shine through our service."]], "wordsEn": ["my", "God's"], "q": "Peter said our service should bring glory to God. Whose love and grace should shine through our service?"}]}, "fri": {"name": "Into My Life", "title": "How Should I Live?", "teaser": "Living in the remembrance of God’s love", "qs": [{"label": "Choose one", "ok": "Good! You chose the teaching you need most.", "q": "Which of Peter's teachings do you need most in your life? Choose one."}, {"label": "Write", "ok": "Thank you for being honest. Let’s ask God for help!", "parts": ["I ", 0], "q": "Was there a time when it was hard to love or help someone? What did you do?"}, {"label": "Choose all", "ok": "Wonderful! God loved us first, so we can love others too.", "q": "Choose all the ways you want to show God's love this week."}]}};
/* parent guide #35 (Korean text from the church's guide; the English is our translation) */
var PG35={"week": {"chip": "이번 주 말씀 한눈에 보기", "title": "기도하고 뜨겁게 사랑해요", "sub": "베드로전서 — 어려움 속에서도 사랑하는 그리스도인", "period": "2026.11.16–11.22 · 부모님을 위한 묵상 가이드", "ref": "베드로전서 4:7-11", "color": "#F6D6D1", "ink": "#7A3A35", "desc": "한 주의 핵심 메시지와 주제", "refs": [["본문", "베드로전서 4:7–11"], ["암송 말씀", "베드로전서 4:7–8"]], "parts": [["이번 주 묵상의 이해", ["베드로전서는 예수 그리스도를 믿는다는 이유로 여러 어려움과 고난을 겪던 그리스도인들에게 보내진 편지입니다. 당시 성도들은 자신들이 살아가는 사회에서 오해와 비난, 배척을 경험하기도 했습니다. 베드로는 이러한 상황에 놓인 성도들에게 고난을 피할 방법을 알려 주기보다, 어려움 속에서도 그리스도인으로서 어떻게 살아가야 하는지를 가르쳐 줍니다.", "특별히 베드로전서 4장 7절은 \"만물의 마지막이 가까이 왔으니\"라는 선언으로 시작합니다. 이것은 단순히 세상의 끝을 두려워하라는 경고가 아닙니다. 예수 그리스도의 죽음과 부활로 하나님의 구원이 이미 시작되었으며, 그 완성을 기다리는 성도들이 지금 어떻게 살아야 하는지를 생각하게 하는 말씀입니다.", "베드로는 이러한 시대를 살아가는 그리스도인들에게 세 가지 중요한 삶의 태도를 권면합니다.", "첫째, <b>정신을 차리고 근신하여 기도하는 것</b>입니다. 고난과 어려움이 찾아올 때 우리는 두려움과 걱정에 사로잡히기 쉽습니다. 그러나 베드로는 상황에 압도되기보다 하나님을 바라보며 기도하라고 권면합니다. 기도는 단순히 어려움을 해결하기 위한 수단이 아니라, 어떤 상황에서도 하나님을 의지하며 믿음을 지켜 가는 삶의 태도입니다.", "둘째, <b>무엇보다 뜨겁게 서로 사랑하는 것</b>입니다. 베드로는 \"사랑은 허다한 죄를 덮느니라\"(8절)라고 말합니다. 공동체 안에서도 사람들은 서로 실수하고 상처를 주며 갈등을 경험합니다. 그럼에도 서로의 허물을 붙잡고 비난하기보다 용서와 사랑으로 관계를 지켜 가라는 것입니다. 이어서 원망 없이 서로 대접하라는 말씀은 사랑이 단순한 감정에 머무르지 않고 다른 사람을 기꺼이 받아들이고 돌보는 행동으로 나타나야 한다는 것을 보여 줍니다.", "셋째, <b>하나님께 받은 은사로 서로 봉사하는 것</b>입니다. 베드로는 성도들을 하나님의 여러 가지 은혜를 맡은 '선한 청지기'라고 부릅니다. 우리가 가진 능력과 재능, 다른 사람을 섬길 기회는 나 자신을 드러내기 위한 것이 아니라 하나님의 은혜를 나누기 위해 맡겨진 것입니다. 하나님께서는 우리가 받은 것을 다른 사람을 위해 사용할 수 있도록 힘도 공급하십니다.", "그리고 베드로는 이 모든 권면을 하나의 목적으로 연결합니다. \"이는 범사에 예수 그리스도로 말미암아 하나님이 영광을 받으시게 하려 함이니\"(11절). 우리가 기도하고 사랑하며 서로 섬기는 궁극적인 목적은 자신의 선함을 드러내는 것이 아니라 하나님께 영광을 돌리는 것입니다.", "아이들에게는 이 부분이 조금 추상적으로 느껴질 수 있습니다. 아이가 다른 사람을 친절하게 돕는 모습을 볼 때 부모가 기뻐하는 것처럼, 하나님께서도 우리가 서로 사랑하며 살아가는 것을 기뻐하신다고 설명해 줄 수 있습니다. 그러나 여기에서 한 걸음 더 나아가야 합니다.", "<b>우리가 착한 일을 하기 때문에 하나님께 사랑받는 것이 아니라, 하나님께서 먼저 우리를 사랑하셨기 때문에 우리도 다른 사람을 사랑하는 것입니다.</b> 그리고 하나님께 받은 사랑과 힘으로 다른 사람을 섬길 때, 우리의 행동은 하나님의 은혜를 드러내는 통로가 될 수 있습니다.", "이번 주에는 아이들이 선한 행동을 얼마나 많이 실천했는지를 평가하기보다, 하나님께 받은 사랑을 기억하고 그 은혜를 의지하며 다른 사람을 사랑하는 마음을 배워 가도록 도와주세요."]]], "verse": ["베드로전서 4:7–8", "만물의 마지막이 가까이 왔으니 그러므로 너희는 정신을 차리고 근신하여 기도하라 무엇보다도 뜨겁게 서로 사랑할지니 사랑은 허다한 죄를 덮느니라"], "closing": {"title": "부모님께 드리는 마지막 안내", "body": ["이번 주 말씀은 고난과 어려움 속에서도 그리스도인들이 어떤 삶을 살아야 하는지를 가르쳐 줍니다.", "베드로는 어려움을 겪는 성도들에게 자신만을 보호하며 살아가라고 말하지 않습니다. 오히려 정신을 차리고 기도하며, 무엇보다 서로 뜨겁게 사랑하고, 원망 없이 대접하며, 하나님께 받은 은사로 서로 섬기라고 권면합니다.", "그러나 이러한 삶은 우리의 의지와 노력만으로 이루어지는 것이 아닙니다. 하나님께서 먼저 은혜를 베푸시고, 사랑할 힘과 섬길 힘을 공급하시기 때문입니다.", "이번 주에는 부모님도 자녀와 함께 자신의 삶을 돌아보면 좋겠습니다. 우리 역시 바쁘고 지칠 때 다른 사람을 사랑하기 어려울 수 있습니다. 그럴 때 하나님의 은혜를 기억하고 도움을 구하며, 작은 사랑과 섬김을 실천하는 모습을 자녀에게 보여 주세요."], "keyTitle": "이번 주 핵심", "key": "우리를 먼저 사랑하신 하나님의 은혜가 기도와 사랑, 섬김을 통해 우리의 가정과 공동체 가운데 드러나기를 소망합니다."}}, "mon": {"day": "월요일", "name": "마음 열기", "sub": "말씀 속으로 들어가요!", "title": "베드로전서 4:7–9", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "월요일은 베드로의 편지를 듣던 그리스도인들의 상황을 상상하며 말씀 속으로 들어가는 날입니다.", "body": ["아이들은 예수님을 믿는다는 이유로 어려움을 겪던 사람들이 함께 모여 편지를 듣는 장면을 떠올립니다. 편지를 읽어 주는 목소리, 조용히 기도하는 소리, 서로 위로하는 목소리를 상상하면서 그곳에 있던 사람들의 마음을 느껴 보도록 합니다.", "특히 2번 질문에서는 베드로가 권면한 '원망 없는 대접'이 실제로 어떤 모습이었을지 생각합니다. 음식을 나누거나, 혼자 있는 사람을 반갑게 맞아 주거나, 쉴 곳이 필요한 사람에게 자리를 내어 주는 모습을 통해 사랑이 구체적인 행동으로 나타난다는 사실을 느낄 수 있습니다.", "여기에서 부모님이 기억해야 할 것은 <b>당시 그리스도인들도 자신의 삶이 힘들고 어려웠다는 사실</b>입니다. 다른 사람을 돕기에 충분히 여유로운 상황이 아니었을 수도 있습니다. 그럼에도 베드로는 서로 사랑하고 돌보라고 권면했습니다.", "3번에서는 자신이 슬프거나 걱정스러울 때 어떤 사랑을 받고 싶은지 생각합니다. 아이가 자신의 경험을 자연스럽게 이야기하도록 도와주세요. 누군가 곁에 있어 주거나, 이야기를 들어 주거나, 따뜻하게 안아 주었던 경험도 좋은 대화의 출발점이 될 수 있습니다.", "마지막 4번에서는 서로 사랑하는 사람들의 표정을 상상합니다. 기쁜 얼굴과 평안한 얼굴뿐 아니라 걱정하는 얼굴을 선택해도 괜찮습니다. 서로 사랑한다고 해서 어려움이 모두 사라지는 것은 아니기 때문입니다. 오히려 걱정과 두려움 속에서도 서로를 위로하고 돌볼 수 있다는 사실에 주목해 주세요.", "<b>월요일에는 정답을 찾기보다, 어려움 속에서 서로 사랑하는 사람들의 마음을 충분히 느끼는 것이 중요합니다.</b>", "부모님께: 본문은 베드로의 권면을 기록한 것이지 편지를 받은 사람들의 구체적인 반응을 기록한 것은 아닙니다. 아이들이 상상한 장면을 역사적 사실로 단정하지 않도록 안내해 주세요."]}, "tue": {"day": "화요일", "name": "말씀 찾기", "sub": "말씀에 있는 그대로 찾아요!", "title": "베드로전서 4:7–11", "color": "#E1DBF8", "ink": "#4F4290", "focus": "화요일은 본문을 자세히 읽으며 베드로가 그리스도인들에게 무엇을 권면했는지 직접 찾아보는 날입니다.", "body": ["1번에서는 '만물의 마지막이 가까이 왔다'는 말씀에 이어 베드로가 기도하라고 권면한 사실을 발견합니다. 여기서 '마지막'이라는 표현을 두려운 사건으로만 설명하지 않도록 주의해 주세요. 베드로는 마지막 때를 살아가는 성도들이 두려움에 빠지기보다 정신을 차리고 하나님께 기도해야 한다고 가르칩니다.", "2번에서는 \"무엇보다도\"라는 표현에 주목해 주세요. 베드로는 여러 가지 권면 가운데 특별히 서로 뜨겁게 사랑하는 일을 강조합니다. '뜨겁게 사랑한다'는 것은 단순히 좋은 감정을 느끼는 것이 아니라 어려움 속에서도 사랑을 지속하려는 진실하고 간절한 태도를 의미합니다.", "3번에서는 '원망 없이'라는 표현을 살펴봅니다. 다른 사람을 도와주는 행동뿐 아니라 그 행동에 담긴 마음도 중요하다는 사실을 발견하도록 도와주세요.", "4번에서는 말하는 사람과 봉사하는 사람이 각각 어떻게 해야 하는지 11절에서 찾아 연결합니다. 말하는 사람은 하나님의 말씀을 전하는 태도로 말하고, 봉사하는 사람은 하나님께서 공급하시는 힘을 의지하여 섬겨야 합니다.", "두 가지 역할은 다르지만 공통점이 있습니다. <b>우리가 하는 말과 행동이 모두 하나님께로부터 받은 은혜와 힘을 의지해야 한다는 것</b>입니다.", "화요일에는 각 질문의 답을 부모님이 먼저 설명하기보다, 아이가 해당 구절을 다시 읽고 정답이 기록된 부분을 직접 찾아보도록 도와주세요."]}, "wed": {"day": "수요일", "name": "숨은 이야기", "sub": "왜 그렇게 행동했을까요?", "title": "베드로전서 4:7–10", "color": "#DCE7C6", "ink": "#44572A", "focus": "수요일에는 베드로가 왜 기도와 사랑, 대접과 섬김을 권면했는지 그 이유를 생각합니다.", "body": ["1번에서는 기도하는 이유를 생각합니다. 기도는 모든 문제를 자신의 힘으로 해결하려는 행동이 아니라 하나님을 의지하는 믿음의 표현입니다. 아이가 어려운 일을 겪을 때 하나님께 자신의 마음을 말씀드릴 수 있다는 사실을 알려 주세요.", "2번은 이번 주 묵상에서 특별히 중요한 질문입니다. \"사랑은 허다한 죄를 덮느니라\"라는 말씀은 다른 사람의 잘못을 무조건 숨기거나 모른 척하라는 의미가 아닙니다. 사랑은 상대방의 허물을 계속 들추어 비난하기보다 용서하며 관계를 회복하려는 태도로 나타납니다.", "친구가 실수했을 때 계속 놀리는 모습과 용서하고 사랑하는 모습을 비교하면서, 베드로가 권면한 사랑이 무엇인지 생각하도록 도와주세요.", "다만 다른 사람의 폭력이나 괴롭힘, 위험한 행동까지 무조건 참아야 한다는 뜻은 아니라는 점을 분명히 알려 주어야 합니다. 잘못된 행동을 바로잡고 어른에게 도움을 요청하는 것은 사랑과 모순되지 않습니다.", "3번에서는 원망 없이 대접해야 하는 이유를 생각합니다. 사람을 돕는 일은 때로 수고와 불편함을 동반합니다. 베드로는 그러한 상황에서도 불평과 원망에 사로잡히기보다 사랑하는 마음으로 서로를 돌보라고 권면합니다.", "여기서 원망 없이 돕는다는 것이 언제나 즐거운 감정을 느껴야 한다는 뜻은 아닙니다. 힘들고 피곤할 수 있지만 다른 사람을 귀찮은 존재로 여기거나 탓하지 않는 태도에 더 가깝습니다.", "4번에서는 하나님께 받은 은사를 사용하는 목적을 생각합니다. 자신이 잘하는 것을 자랑하는 행동과 다른 사람을 돕고 나누는 행동을 비교하면서, 하나님께 받은 것은 자신만을 위한 것이 아니라는 사실을 발견하도록 합니다.", "<b>수요일의 핵심은 베드로의 권면을 단순한 행동 규칙으로 이해하지 않고, 그 행동에 담긴 사랑과 믿음의 태도를 발견하는 것입니다.</b>"]}, "thu": {"day": "목요일", "name": "하나님 마음", "sub": "하나님의 마음을 알아가요!", "title": "베드로전서 4:10–11", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "목요일은 우리가 무엇을 해야 하는지보다, <b>말씀을 통해 하나님이 어떤 분이시며 우리에게 무엇을 주시는지</b> 발견하는 날입니다.", "body": ["1번에서는 '하나님의 여러 가지 은혜'라는 표현에 주목합니다. 하나님께서는 다양한 방법으로 은혜를 베푸시는 분입니다. 우리가 가진 은사는 하나님의 은혜와 연결되어 있으며, 하나님께서 각 사람에게 맡기신 것은 모두 같지 않습니다.", "아이들이 자신이 잘하는 것과 다른 친구가 잘하는 것을 비교하며 우열을 가리지 않도록 도와주세요. 중요한 것은 누가 더 뛰어난가가 아니라 하나님께서 주신 것을 어떻게 받아들이고 사용하는가입니다.", "2번에서는 하나님께서 섬기는 사람에게 힘을 공급하신다는 사실을 발견합니다. 하나님께서는 우리에게 서로 섬기라고 명령만 하시는 분이 아닙니다. 그 말씀에 따라 살아갈 수 있도록 필요한 힘도 공급하시는 분입니다.", "이것은 아이들에게 중요한 위로가 될 수 있습니다. 우리는 언제나 다른 사람을 친절하게 대하거나 사랑할 만큼 충분한 마음을 가지고 있지는 않습니다. 그럴 때 하나님께 도움을 구할 수 있습니다.", "3번에서는 '선한 청지기'라는 표현을 살펴봅니다. 청지기는 주인이 맡긴 것을 책임 있게 관리하는 사람입니다. 베드로는 우리가 하나님의 은혜를 맡은 사람이라고 말합니다. 하나님께서는 우리가 받은 은혜를 혼자 간직하기보다 다른 사람을 섬기는 데 사용하도록 맡기셨습니다. 이것은 우리가 하나님의 은혜를 나누는 일에 참여하도록 부르심을 받았다는 의미입니다.", "4번에서는 하나님의 영광을 생각합니다. 베드로는 우리가 서로 섬기는 모든 일을 통해 예수 그리스도로 말미암아 하나님께 영광이 돌아가게 하라고 권면합니다. 아이들에게는 부모님이 자녀의 사랑과 배려를 보고 기뻐하는 모습을 예로 들 수 있습니다. 그러나 하나님께 영광을 돌리는 것은 단순히 하나님께 칭찬받을 행동을 하는 것보다 더 깊은 의미를 지닙니다. 우리가 받은 사랑과 힘이 하나님께로부터 왔음을 인정하고, 우리의 섬김을 통해 하나님의 사랑과 은혜가 나타나도록 하는 것입니다.", "<b>목요일에는 하나님이 우리에게 은혜를 주시고, 그 은혜를 맡기시며, 서로 섬길 힘까지 공급하시는 분이라는 사실을 발견하도록 안내해 주세요.</b>"]}, "fri": {"day": "금요일", "name": "내 삶으로", "sub": "나는 어떻게 살아야 할까요?", "title": "베드로전서 4:7–11", "color": "#D6ECF5", "ink": "#2F5A72", "focus": "금요일은 한 주 동안 묵상한 말씀을 자신의 삶에 연결하는 날입니다.", "body": ["1번에서는 기도, 용서, 원망 없는 섬김, 은사를 통한 봉사 가운데 지금 자신에게 가장 필요한 말씀을 선택합니다. 아이가 어떤 답을 선택하든 그 이유를 편안하게 이야기하도록 도와주세요.", "2번에서는 누군가를 사랑하거나 도와주기 어려웠던 경험을 돌아봅니다. 이 질문은 아이의 잘못을 찾아내거나 반성문을 쓰게 하기 위한 것이 아닙니다. 자신의 마음과 행동을 정직하게 살펴보는 것이 목적입니다. 아이가 불평했거나 도와주지 못했던 경험을 이야기하더라도 곧바로 꾸짖기보다 왜 그렇게 행동했는지 들어 주세요. 자신의 부족함을 발견하는 일이 하나님의 도움을 구하는 기도로 이어지도록 안내하는 것이 중요합니다.", "3번에서는 이번 주에 하나님의 사랑을 기억하며 실천하고 싶은 행동을 선택합니다. 여러 가지를 모두 실천해야 한다는 부담을 주기보다 한 가지라도 진심으로 실천해 보도록 격려해 주세요.", "마지막 믿음의 고백은 이번 주 묵상의 신학적 중심을 잘 담고 있습니다. \"하나님, 저를 먼저 사랑해 주셔서 감사해요.\" 아이들의 믿음은 자신이 얼마나 착한 일을 했는지에서 출발하지 않습니다. 우리를 먼저 사랑하신 하나님의 은혜에서 시작합니다. 그리고 그 사랑을 받은 아이들이 다른 사람을 사랑하고 섬길 수 있도록 하나님의 도움을 구하는 것으로 묵상을 마무리합니다.", "<b>금요일에는 아이들이 자신의 결심만을 의지하는 것이 아니라, 하나님의 사랑을 기억하고 그분께 섬길 힘을 구하도록 이끌어 주세요.</b>"]}};
var PG35_EN={"week": {"chip": "This Week at a Glance", "title": "Pray and Love Deeply", "sub": "1 Peter — Loving One Another Through Hard Times", "period": "Nov 16 – Nov 22, 2026 · Devotional Guide for Parents", "ref": "1 Peter 4:7–11", "desc": "This week’s main message and theme", "refs": [["Passage", "1 Peter 4:7–11"], ["Memory verse", "1 Peter 4:7–8"]], "parts": [["Understanding This Week's Bible Passage", ["The First Letter of Peter was written to Christians who were experiencing various hardships and suffering because of their faith in Jesus Christ. Many believers faced misunderstanding, criticism, and rejection from the society around them. Rather than simply telling them how to escape their difficulties, Peter taught them how to live faithfully as followers of Christ in the midst of suffering.", "In 1 Peter 4:7, Peter begins with the declaration, \"The end of all things is at hand.\" This is not simply a warning intended to make believers afraid of the end of the world. Through the death and resurrection of Jesus Christ, God's work of salvation has already begun, and believers now live in anticipation of its completion. Peter's words invite Christians to consider how they should live while waiting for Christ's return.", "Peter emphasizes three important attitudes for believers.", "First, <b>be self-controlled, sober-minded, and devoted to prayer.</b> When we face suffering or difficulties, it is easy to become overwhelmed by fear and worry. Yet Peter encourages believers to remain spiritually alert and turn to God in prayer. Prayer is not merely a way to ask God to solve our problems. It is an expression of faith through which we continue to trust and depend on Him in every circumstance.", "Second, <b>above all, love one another deeply.</b> Peter writes, \"Love covers a multitude of sins\" (v. 8). Even within a Christian community, people make mistakes, hurt one another, and experience conflict. Peter calls believers not to continually expose or hold on to one another's faults, but to practice forgiveness and preserve their relationships through love. His instruction to show hospitality without grumbling reminds us that genuine love is more than a feeling. It becomes visible through our willingness to welcome, care for, and serve others.", "Third, <b>use the gifts we have received from God to serve one another.</b> Peter describes believers as good stewards of God's varied grace. Our abilities, talents, and opportunities to serve are not given merely for personal recognition. They are entrusted to us so that God's grace may be shared with others. God also supplies the strength we need to serve faithfully.", "Peter connects all these instructions to one ultimate purpose:", "\"So that in everything God may be glorified through Jesus Christ\" (v. 11).", "The ultimate purpose of prayer, love, and service is not to display our own goodness but to bring glory to God.", "This idea may seem abstract to young children. Parents can explain that just as they feel joy when they see their children showing kindness and helping others, God is pleased when we love and care for one another. However, it is important to go one step further.", "<b>God does not love us because we do good things. Rather, we are able to love others because God has already loved us first.</b> When we serve others with the love and strength He has given us, our actions can become a reflection of His grace.", "This week, instead of focusing on how many good deeds your child completes, help your child remember God's love and learn to depend on His grace while loving others."]]], "verse": ["1 Peter 4:7–8", "The end of all things is at hand; therefore be self-controlled and sober-minded for the sake of your prayers. Above all, keep loving one another earnestly, since love covers a multitude of sins."], "closing": {"title": "A Final Encouragement for Parents", "body": ["This week's passage teaches us how Christians are called to live even in the midst of suffering and difficulties.", "Peter does not tell believers to focus only on protecting themselves. Instead, he encourages them to remain alert in prayer, love one another deeply, show hospitality without grumbling, and use God's gifts to serve one another.", "Yet this kind of life is not accomplished through human effort and determination alone. God is the One who first gives grace and supplies the strength we need to love and serve.", "As you guide your child this week, consider reflecting on these truths together. Parents also experience moments when they are tired, overwhelmed, or find it difficult to love others. In those moments, we too can remember God's grace, ask Him for help, and practice small acts of love and service."], "keyTitle": "Key message", "key": "May the grace of God, who loved us first, be revealed through prayer, love, and service in our families and communities."}, "color": "#F6D6D1", "ink": "#7A3A35"}, "mon": {"day": "Monday", "name": "Open Hearts", "sub": "Feel the Story!", "title": "1 Peter 4:7–9", "focus": "Monday invites children to enter the Bible story by imagining the circumstances of the Christians who received Peter's letter.", "body": ["Children are encouraged to imagine believers gathered together, listening to a letter from Peter while facing hardships because of their faith in Jesus. They may imagine the sound of someone reading the letter, people praying quietly, or believers comforting one another.", "Through these details, help your child consider what the people might have been feeling.", "Question 2 focuses on Peter's instruction to show hospitality without grumbling. Children imagine people sharing food, welcoming someone who is alone, or offering a place to rest to someone in need. These examples help them recognize how love can be expressed through practical actions.", "An important point for parents to remember is that <b>the early Christians were also facing difficulties of their own.</b> They may not always have had enough time, energy, or resources to care for others. Nevertheless, Peter encouraged them to continue loving and caring for one another.", "Question 3 asks children to consider how they would want someone to show them love if they felt sad or worried. Encourage your child to share personal experiences naturally. Perhaps someone stayed beside them, listened to their worries, or comforted them with a hug. These memories can help children understand the comfort that love brings.", "In Question 4, children imagine the facial expressions of people showing love to one another. It is perfectly acceptable for them to choose worried expressions as well as happy or peaceful ones. Loving one another does not mean that every problem or worry disappears. Rather, believers can continue to comfort and care for one another even while experiencing fear or difficulty.", "<b>The goal of Monday is not to find the correct answer, but to help children experience the emotions of people who were learning to love one another during difficult times.</b>", "Note for Parents: The passage records Peter's instructions, but it does not describe the exact reactions of those who received his letter. Help children understand that these scenes are imaginative reflections based on the passage, not recorded historical events."], "color": "#F6D6D1", "ink": "#7A3A35"}, "tue": {"day": "Tuesday", "name": "Find the Word", "sub": "Explore the Word!", "title": "1 Peter 4:7–11", "focus": "Tuesday focuses on carefully reading the passage and discovering what Peter actually instructed believers to do.", "body": ["Question 1 helps children identify Peter's command to pray because the end of all things is near. Be careful not to explain \"the end\" only as a frightening future event. Peter teaches believers to remain spiritually alert and pray rather than become overwhelmed by fear.", "In Question 2, draw attention to the phrase \"above all.\" Among his many instructions, Peter places special emphasis on loving one another deeply. Loving deeply is not simply having warm feelings toward someone. It includes a sincere and lasting commitment to love, even when circumstances are difficult.", "Question 3 highlights the words \"without grumbling.\" Help children recognize that both our actions and the attitudes behind them matter when we care for others.", "Question 4 asks children to match Peter's instructions for those who speak and those who serve. Those who speak should do so as people communicating God's words, while those who serve should depend on the strength God supplies.", "Although these responsibilities are different, they share an important truth: <b>both our words and actions should depend on the grace and strength God provides.</b>", "Rather than explaining each answer immediately, encourage your child to return to the corresponding verse and find the answer directly in Scripture."], "color": "#E1DBF8", "ink": "#4F4290"}, "wed": {"day": "Wednesday", "name": "Hidden Story", "sub": "Look for Why!", "title": "1 Peter 4:7–10", "focus": "Wednesday encourages children to think about why Peter instructed believers to pray, love, welcome others, and serve one another.", "body": ["Question 1 focuses on the purpose of prayer. Prayer is not an attempt to solve every problem through our own strength. It is an expression of faith and dependence on God. Remind your child that they can bring their worries and difficulties to Him.", "Question 2 is especially important this week.", "Peter writes, \"Love covers a multitude of sins.\" This does not mean that we should always hide wrongdoing or pretend that nothing wrong has happened. Rather, love seeks forgiveness and the restoration of relationships instead of continually bringing up someone's faults or using their mistakes against them.", "As children compare teasing a friend for making a mistake with forgiving and continuing to love that friend, help them consider what Peter meant by loving one another deeply.", "It is also important to explain that <b>forgiveness does not mean tolerating bullying, violence, or unsafe behavior.</b> Correcting harmful behavior and asking a trusted adult for help are not contrary to love.", "Question 3 explores why Peter instructed believers to show hospitality without grumbling. Caring for others sometimes requires extra effort and may even feel inconvenient. Peter encourages believers not to become consumed by complaints or resentment but to continue caring for one another with love.", "Serving without grumbling does not mean that we must always feel cheerful. We may still feel tired or overwhelmed. What matters is learning not to treat others as burdens or respond to them with resentment.", "Question 4 helps children consider the purpose of the gifts God has given them. By comparing actions that seek personal attention with actions that help and encourage others, children discover that their gifts are not meant only for themselves.", "<b>The goal of Wednesday is to move beyond seeing Peter's instructions as simple rules and to discover the faith and love that should shape our attitudes and actions.</b>"], "color": "#DCE7C6", "ink": "#44572A"}, "thu": {"day": "Thursday", "name": "God's Heart", "sub": "Getting to Know God's Heart!", "title": "1 Peter 4:10–11", "focus": "Thursday focuses not primarily on what we should do, but on <b>who God is and what the passage reveals about His heart toward us.</b>", "body": ["Question 1 draws attention to the phrase \"God's varied grace.\" God expresses His grace in many different ways. The gifts we receive are connected to His grace, and He does not entrust exactly the same gifts to every person.", "Help your child avoid comparing their abilities with those of others or deciding who is more talented. The important question is not who has the greatest ability, but how each person receives and uses what God has entrusted to them.", "Question 2 helps children discover that God supplies strength to those who serve. God does not simply command us to love and serve others and then leave us to accomplish everything on our own. He provides the strength we need to live according to His Word.", "This can be a meaningful encouragement for children. Sometimes we do not feel patient, kind, or loving enough to care for others. In those moments, we can ask God for His help.", "Question 3 introduces the idea of a \"good steward.\" A steward is someone who has been entrusted with something belonging to another person and is responsible for caring for it faithfully.", "Peter describes believers as stewards of God's grace. God has entrusted His grace to us, not so that we would keep it only for ourselves, but so that we would serve one another.", "This means that God invites us to participate in sharing His grace with others.", "Question 4 focuses on God's glory. Peter teaches that our service should ultimately bring glory to God through Jesus Christ.", "Parents may use the example of a parent feeling joyful when seeing a child show kindness and consideration toward others. However, bringing glory to God involves more than simply doing something that earns His approval.", "It means recognizing that our love and strength come from God and allowing our service to reflect His love and grace.", "<b>On Thursday, help your child discover that God is the One who gives grace, entrusts us with His gifts, and supplies the strength we need to serve others.</b>"], "color": "#FBE3D2", "ink": "#8A4A22"}, "fri": {"day": "Friday", "name": "Into My Life", "sub": "Into My Life!", "title": "1 Peter 4:7–11", "focus": "Friday helps children connect what they have learned throughout the week with their own lives.", "body": ["Question 1 invites children to choose which of Peter's instructions they need most right now: prayer, forgiveness, serving without complaining, or using God's gifts to serve others.", "Whatever your child chooses, encourage them to explain their choice in a comfortable and honest way.", "Question 2 asks children to remember a time when it was difficult to love or help someone. This question is not intended to find fault or make children feel guilty. Its purpose is to help them reflect honestly on their thoughts, feelings, and actions.", "If your child remembers complaining or refusing to help someone, avoid responding with immediate criticism. Instead, listen to what happened and help them understand their own feelings. The goal is to lead children from honest reflection toward asking God for help.", "Question 3 encourages children to choose ways they would like to remember and practice God's love during the coming week. Rather than making them feel responsible for completing every action, encourage them to sincerely practice even one small act of love.", "The final Faith Confession beautifully expresses the central message of this week's devotional:", "\"Thank You, God, for loving me first.\"", "Our faith does not begin with how many good things we accomplish. It begins with God's grace and the love He has already shown us.", "Children then conclude their devotional by asking God to help them love others with His love and serve with the strength He provides.", "<b>On Friday, guide your child to depend not merely on personal determination, but on God's love and strength as they seek to live out His Word.</b>"], "color": "#D6ECF5", "ink": "#2F5A72"}};
var BOOK35={id:'1pe-4-7-11',no:35,ch:4,book:['베드로전서','1 Peter'],title:'기도하고 뜨겁게 사랑해요',ref:'베드로전서 4:7-11',verses:VERSES35,art:'lovingPrayer'};
var MEM35={"id": "1pe-4-7-8", "vi": 0, "ko": ["만물의 마지막이 가까이 왔으니", "그러므로 너희는", "정신을 차리고 근신하여 기도하라", "무엇보다도", "뜨겁게 서로 사랑할지니", "사랑은", "허다한 죄를 덮느니라"], "en": ["The end of all things is at hand;", "therefore be self-controlled", "and sober-minded for the sake of your prayers.", "Above all, keep loving one another earnestly,", "since love covers a multitude of sins."]};
var PACK35={no:35,start:new Date(2026,10,16),code:'1pe',
 title:'기도하고 뜨겁게 사랑해요',titleEn:'Pray and Love Deeply',
 ref:'베드로전서 4:7-11',refEn:'1 Peter 4:7–11',
 memRef:'베드로전서 4:7-8',memRefEn:'1 Peter 4:7–8',
 mem:"만물의 마지막이 가까이 왔으니 그러므로 너희는 정신을 차리고 근신하여 기도하라 무엇보다도 뜨겁게 서로 사랑할지니 사랑은 허다한 죄를 덮느니라",memEn:"The end of all things is at hand; therefore be self-controlled and sober-minded for the sake of your prayers. Above all, keep loving one another earnestly, since love covers a multitude of sins.",
 verses:VERSES35,lessons:LESSONS35,lessonsEn:LESSONS35_EN,pg:PG35,pgEn:PG35_EN,book:BOOK35,memo:MEM35,bible:BIBLE35};

/* ---------- #36 · 베드로후서 3:8-13 · 다시 오실 예수님을 기다리며 거룩하게 살아요 (2026.11.23–11.29) ---------- */
var VERSES36=[[8, "사랑하는 자들아 주께는 하루가 천 년 같고 천 년이 하루 같다는 이 한 가지를 잊지 말라", "But do not overlook this one fact, beloved, that with the Lord one day is as a thousand years, and a thousand years as one day."], [9, "주의 약속은 어떤 이들이 더디다고 생각하는 것 같이 더딘 것이 아니라 오직 주께서는 너희를 대하여 오래 참으사 아무도 멸망하지 아니하고 다 회개하기에 이르기를 원하시느니라", "The Lord is not slow to fulfill his promise as some count slowness, but is patient toward you, not wishing that any should perish, but that all should reach repentance.", 1], [10, "그러나 주의 날이 도둑 같이 오리니 그 날에는 하늘이 큰 소리로 떠나가고 물질이 뜨거운 불에 풀어지고 땅과 그 중에 있는 모든 일이 드러나리로다", "But the day of the Lord will come like a thief, and then the heavens will pass away with a roar, and the heavenly bodies will be burned up and dissolved, and the earth and the works that are done on it will be exposed."], [11, "이 모든 것이 이렇게 풀어지리니 너희가 어떠한 사람이 되어야 마땅하냐 거룩한 행실과 경건함으로", "Since all these things are thus to be dissolved, what sort of people ought you to be in lives of holiness and godliness,"], [12, "하나님의 날이 임하기를 바라보고 간절히 사모하라 그 날에 하늘이 불에 타서 풀어지고 물질이 뜨거운 불에 녹아지려니와", "waiting for and hastening the coming of the day of God, because of which the heavens will be set on fire and dissolved, and the heavenly bodies will melt as they burn!"], [13, "우리는 그의 약속대로 의가 있는 곳인 새 하늘과 새 땅을 바라보도다", "But according to his promise we are waiting for new heavens and a new earth in which righteousness dwells."]];
var BIBLE36={"2pe": {"3": {"8": ["사랑하는 자들아 주께는 하루가 천 년 같고 천 년이 하루 같다는 이 한 가지를 잊지 말라", "But do not overlook this one fact, beloved, that with the Lord one day is as a thousand years, and a thousand years as one day."], "9": ["주의 약속은 어떤 이들이 더디다고 생각하는 것 같이 더딘 것이 아니라 오직 주께서는 너희를 대하여 오래 참으사 아무도 멸망하지 아니하고 다 회개하기에 이르기를 원하시느니라", "The Lord is not slow to fulfill his promise as some count slowness, but is patient toward you, not wishing that any should perish, but that all should reach repentance."], "10": ["그러나 주의 날이 도둑 같이 오리니 그 날에는 하늘이 큰 소리로 떠나가고 물질이 뜨거운 불에 풀어지고 땅과 그 중에 있는 모든 일이 드러나리로다", "But the day of the Lord will come like a thief, and then the heavens will pass away with a roar, and the heavenly bodies will be burned up and dissolved, and the earth and the works that are done on it will be exposed."], "11": ["이 모든 것이 이렇게 풀어지리니 너희가 어떠한 사람이 되어야 마땅하냐 거룩한 행실과 경건함으로", "Since all these things are thus to be dissolved, what sort of people ought you to be in lives of holiness and godliness,"], "12": ["하나님의 날이 임하기를 바라보고 간절히 사모하라 그 날에 하늘이 불에 타서 풀어지고 물질이 뜨거운 불에 녹아지려니와", "waiting for and hastening the coming of the day of God, because of which the heavens will be set on fire and dissolved, and the heavenly bodies will melt as they burn!"], "13": ["우리는 그의 약속대로 의가 있는 곳인 새 하늘과 새 땅을 바라보도다", "But according to his promise we are waiting for new heavens and a new earth in which righteousness dwells."]}}};
var LESSONS36={"mon": {"name": "마음 열기", "tag": "OPEN OUR HEARTS", "title": "말씀 속으로 들어가요!", "en": "Feel the Story!", "color": "#F6D6D1", "ink": "#7A3A35", "teaser": "기다리는 시간은 어떻게 느껴질까요?", "qs": [{"type": "pick", "label": "하나 고르기", "q": "기다리는 동안 시간이 어떻게 느껴졌나요?", "en": "How did time feel while you were waiting?", "opts": [["빨리 지나갔어요.", "Fast"], ["천천히 지나갔어요.", "Slow"], ["잘 모르겠어요.", "Not sure"]], "ok": "좋아요! 기다리는 시간을 느껴 봤어요."}, {"type": "multi", "free": true, "label": "모두 고르기", "q": "기다리는 동안 어떤 마음이 들었나요? 모두 골라 보세요.", "en": "How did you feel while waiting? Check all that apply.", "opts": [["기대되었어요.", "Excited"], ["지루했어요.", "Bored"], ["빨리 받고 싶었어요.", "Impatient"], ["정말 받을 수 있을지 궁금했어요.", "Unsure"]], "answer": [0, 1, 2, 3], "ok": "좋아요! 어떤 마음이든 괜찮아요."}, {"type": "text", "label": "써 보기 · 8절", "q": "8절에서는 하나님께 하루가 천 년 같고 천 년이 하루 같다고 말씀해요. 이 말씀을 읽으면 무엇이 궁금한가요?", "en": "Verse 8 says, “with the Lord one day is as a thousand years, and a thousand years as one day.” What does this make you wonder?", "ph": "내가 궁금한 것", "ok": "좋은 질문이에요!"}, {"type": "text", "label": "써 보기", "q": "예수님이 다시 오시기를 오랫동안 기다리던 사람들은 어떤 마음이었을까요?", "en": "Imagine people waiting a long time for Jesus to return. How might they have felt?", "ph": "기다리던 사람들의 마음", "ok": "잘했어요! 기다리던 사람들의 마음을 상상해 봤어요."}], "activity": {"title": "선택활동", "en": "Optional Activity", "ko": "좋아하는 간식을 먹기 전, 3분 동안 기다려 보세요. 활동을 하지 않는다면 무언가를 기다렸던 경험을 떠올려 보세요.", "enText": "Wait 3 minutes before eating your favorite snack. Or think about a time you waited for something."}}, "tue": {"name": "말씀 찾기", "tag": "VIEWING WHAT HAS BEEN GIVEN", "title": "말씀에 있는 그대로 찾아요", "en": "Explore the Word.", "color": "#E1DBF8", "ink": "#4F4290", "teaser": "하나님은 더디신 걸까요, 오래 참으시는 걸까요?", "qs": [{"type": "blanks", "label": "빈칸 채우기 · 9절", "q": "9절을 읽고 주어진 단어로 빈칸을 채워 보세요.", "en": "Read verse 9. Fill in the blanks using the words below.", "lines": [["주님은 약속을 지키시는 데 ", 0, " 것이 아니라, 우리를 ", 1, " 분이에요."]], "words": ["더디신", "오래 참으시는"], "answers": ["더디신", "오래 참으시는"], "ok": "맞아요! 하나님은 더디신 것이 아니라 오래 참으시는 분이에요."}, {"type": "single", "label": "고르기 · 9절", "q": "하나님은 모든 사람이 어떻게 하기를 원하시나요?", "en": "What does God want everyone to do?", "opts": [["부자가 되는 것", "Become rich"], ["회개하는 것", "Repent"], ["유명해지는 것", "Become famous"]], "answer": 1, "ok": "맞아요! 하나님은 모든 사람이 회개하기를 원하세요.", "no": "9절을 다시 읽어 볼까요?"}, {"type": "match", "label": "짝 맞추기 · 10–12절", "q": "각 말씀에서 알려주는 내용을 연결해 보세요. 왼쪽을 누르고 알맞은 것을 오른쪽에서 눌러요.", "en": "Match each verse with what it tells us. Tap the left, then tap the matching answer on the right.", "left": [["10절", "Verse 10"], ["11절", "Verse 11"], ["12절", "Verse 12"]], "right": [["거룩하고 경건하게 살아가요.", "Live holy and godly lives."], ["하나님의 날을 간절히 기다려요.", "Look forward to the day of God."], ["주의 날이 도둑같이 찾아와요.", "The day of the Lord will come like a thief."]], "answer": [2, 0, 1], "ok": "모두 맞았어요! 10절, 11절, 12절의 내용을 잘 찾았어요."}, {"type": "blanks", "label": "빈칸 채우기 · 13절", "q": "우리는 하나님의 약속을 따라 무엇을 기다리고 있나요?", "en": "What are we waiting for according to God's promise?", "lines": [["우리는 하나님의 약속대로 ", 0, "가 있는 곳인 ", 1, "과 ", 2, "을 바라보아요."]], "words": ["새 하늘", "새 땅", "의"], "answers": ["의", "새 하늘", "새 땅"], "ok": "맞아요! 의가 있는 새 하늘과 새 땅을 기다려요."}]}, "wed": {"name": "숨은 이야기", "tag": "FINDING HIDDEN STORIES", "title": "왜 그렇게 행동했을까요?", "en": "Why Did They Act That Way?", "color": "#DCE7C6", "ink": "#44572A", "teaser": "재림과 거룩한 삶은 어떤 관계일까요?", "qs": [{"type": "single", "label": "고르기 · 10절", "q": "베드로는 왜 주의 날이 ‘도둑같이’ 올 것이라고 말했을까요?", "en": "Why does Peter say the day of the Lord will come “like a thief”?", "opts": [["밤에만 일어나기 때문에", "Because it will only happen at night."], ["언제 그날이 올지 모르기 때문에", "Because we don't know when it will come."], ["예수님이 우리의 물건을 가져가시기 때문에", "Because Jesus will take our things."]], "answer": 1, "ok": "맞아요! 언제 그날이 올지 모르기 때문이에요.", "no": "10절을 다시 읽어 볼까요?"}, {"type": "text", "label": "써 보기 · 11절", "q": "어떤 사람이 “예수님이 아직 다시 오시지 않았으니까 내 마음대로 살아도 괜찮아!”라고 말한다면, 베드로는 그 사람에게 무엇이라고 말했을까요?", "en": "Imagine someone says, “Jesus hasn't returned yet, so I can live however I want!” What would Peter say to this person?", "ph": "베드로가 해 줄 말", "ok": "잘했어요! 거룩한 행실과 경건함으로 살라고 했을 거예요.", "helpbox": {"title": "도움말", "items": [["거룩한 행실", "하나님이 기뻐하시는 행동을 선택하는 것"], ["경건함", "매일 하나님을 사랑하고 공경하며 살아가는 것"]]}}, {"type": "single", "label": "고르기 · 13절", "q": "베드로는 왜 새 하늘과 새 땅에 대한 하나님의 약속을 다시 생각하게 했을까요?", "en": "Why does Peter remind us of God's promise of new heavens and a new earth?", "opts": [["소망을 가지고 기다리도록", "To help us wait with hope."], ["미래를 두려워하게 하려고", "To make us afraid of the future."], ["예수님이 다시 오실 날짜를 알려주려고", "To tell us exactly when Jesus will return."]], "answer": 0, "ok": "맞아요! 소망을 가지고 기다리도록 하려고 했어요.", "no": "13절을 다시 읽어 볼까요?"}]}, "thu": {"name": "하나님 마음", "tag": "ENCOUNTERING THE HEART OF GOD", "title": "하나님의 마음을 알아가요!", "en": "Getting to Know God's Heart!", "color": "#FBE3D2", "ink": "#8A4A22", "teaser": "하나님의 사랑과 의로우심", "qs": [{"type": "single", "label": "고르기 · 9절", "q": "하나님은 사람들이 회개하기를 오래 참고 기다리세요(9절). 이것은 하나님의 어떤 마음을 보여주나요?", "en": "God patiently waits for people to repent (v. 9). What does this tell us about God's heart?", "opts": [["하나님은 약속을 잊어버리셨어요.", "God has forgotten His promise."], ["하나님은 사람들이 하나님께 돌아오기를 원하세요.", "God wants people to turn back to Him."], ["하나님은 죄를 중요하지 않게 생각하세요.", "God thinks sin is not important."], ["하나님은 사람들에게 관심이 없으세요.", "God does not care about people."]], "answer": 1, "ok": "맞아요! 하나님은 사람들이 돌아오기를 원하세요.", "no": "9절을 다시 읽어 볼까요?"}, {"type": "blanks", "label": "고르기 · 13절", "q": "하나님은 의가 있는 새 하늘과 새 땅을 약속하셨어요(13절). 알맞은 단어를 골라 빈칸에 넣어요.", "en": "God promises new heavens and a new earth where righteousness dwells (v. 13). Choose the correct words.", "lines": [["하나님은 ", 0, " 가득한 세상을 원하세요."], ["하나님은 ", 1, " 분이에요."]], "words": ["의", "악", "의로우신", "불공평하신"], "answers": ["의", "의로우신"], "ok": "맞아요! 하나님은 의로우신 분이에요."}, {"type": "match", "label": "짝 맞추기", "q": "하나님께서 하시는 일을 통해 하나님의 어떤 마음을 알 수 있을까요? 왼쪽을 누르고 알맞은 것을 오른쪽에서 눌러요.", "en": "What do God's actions reveal about His heart? Tap the left, then tap the matching answer on the right.", "left": [["하나님은 사람들이 회개하기를 오래 참고 기다리세요. (9절)", "God patiently waits for people to repent. (v. 9)"], ["하나님은 의가 있는 새 하늘과 새 땅을 약속하세요. (13절)", "God promises new heavens and a new earth where righteousness dwells. (v. 13)"]], "right": [["하나님은 의로우시며 악을 영원히 그대로 두지 않으세요.", "God is righteous and will not allow evil to last forever."], ["하나님은 사람들을 사랑하시고 하나님께 돌아오기를 원하세요.", "God loves people and wants them to turn back to Him."]], "answer": [1, 0], "ok": "모두 맞았어요! 하나님은 사랑이 많으시고 의로우세요."}]}, "fri": {"name": "내 삶으로", "tag": "INTO MY LIFE", "title": "나는 어떻게 살아야 할까요?", "en": "How Should I Live?", "color": "#FBEBB8", "ink": "#6E5410", "teaser": "소망을 가지고 기다리며 살아요", "qs": [{"type": "multi", "free": true, "label": "모두 고르기 · 13절", "q": "예수님의 재림과 하나님의 약속을 생각하면 어떤 마음이 드나요? 해당하는 것을 모두 골라요.", "en": "How do you feel about Jesus' return and God's promise? Choose all that apply.", "opts": [["다시 오실 예수님을 기대하며 기다려요.", "I look forward to Jesus coming again."], ["예수님이 다시 오실 날은 어떤 날일지 궁금해요.", "I wonder what that day will be like."], ["그날 어떤 일이 일어날지 몰라 조금 걱정돼요.", "I feel a little worried because I don't know what will happen."]], "answer": [0, 1, 2], "ok": "좋아요! 어떤 마음이든 하나님께 말씀드릴 수 있어요."}, {"type": "multi", "free": true, "label": "모두 고르기", "q": "예수님이 다시 오시기를 기다리며 우리는 어떻게 살아갈 수 있을까요? 실천하고 싶은 것을 모두 골라요.", "en": "How can we live while waiting for Jesus to return? Check all the things you want to practice.", "opts": [["잘못된 행동을 돌이키고 하나님께 용서를 구해요.", "Turn away from wrong choices and ask God for forgiveness."], ["어려울 때에도 다른 사람을 사랑하고 도와요.", "Love and help others, even when it's hard."], ["하나님이 기뻐하시는 행동을 선택해요.", "Choose to do what pleases God."], ["기도하며 하나님의 약속을 믿어요.", "Pray and trust God's promises."]], "answer": [0, 1, 2, 3], "ok": "멋져요! 소망을 가지고 기다리며 살아가요."}, {"type": "fill", "label": "써 보기", "q": "2번에서 한 가지를 골라 보세요. 이번 주에 어떻게 실천할 수 있을까요?", "en": "Choose one thing from Question 2. How will you practice it this week?", "parts": ["이번 주에 나는 ", 0], "ok": "좋아요! 한 가지라도 진심으로 실천해 봐요."}], "confess": {"title": "기억해요!", "en": "Remember!", "ko": ["하나님은 약속을 반드시 지키세요.", "예수님은 다시 오실 거예요!", "나는 소망을 가지고 기다리며 하나님이 기뻐하시는 삶을 살겠어요."], "enLines": ["God keeps His promises.", "Jesus will come again!", "I will wait with hope and live in ways that please God."]}}};
var LESSONS36_EN={"mon": {"name": "Open Hearts", "title": "Feel the Story!", "teaser": "How does waiting feel?", "qs": [{"label": "Choose one", "ok": "Good! You felt the time of waiting.", "q": "How did time feel while you were waiting?"}, {"label": "Choose all", "ok": "Good! Any feeling is okay.", "q": "How did you feel while waiting? Check all that apply."}, {"label": "Write · v. 8", "ok": "Good question!", "ph": "What I wonder", "q": "Verse 8 says, “with the Lord one day is as a thousand years, and a thousand years as one day.” What does this make you wonder?"}, {"label": "Write", "ok": "Well done! You imagined how the waiting people felt.", "ph": "How the waiting people felt", "q": "Imagine people waiting a long time for Jesus to return. How might they have felt?"}]}, "tue": {"name": "Find the Word", "title": "Explore the Word.", "teaser": "Is God slow, or patient?", "qs": [{"label": "Fill in the blanks · v. 9", "ok": "That’s right! God is not slow, He is patient.", "lines": [["The Lord is not ", 0, " to fulfill His promise, but is ", 1, " toward you."]], "wordsEn": ["slow", "patient"], "q": "Read verse 9. Fill in the blanks using the words below."}, {"label": "Choose · v. 9", "ok": "That’s right! God wants everyone to repent.", "no": "Let’s read verse 9 again.", "q": "What does God want everyone to do?"}, {"label": "Match · vv. 10–12", "ok": "All correct! You found what verses 10, 11 and 12 say.", "q": "Match each verse with what it tells us. Tap the left, then tap the matching answer on the right."}, {"label": "Fill in the blanks · v. 13", "ok": "That’s right! We wait for new heavens and a new earth where righteousness dwells.", "lines": [["According to God's promise, we are waiting for ", 1, " and a ", 2, " in which ", 0, " dwells."]], "wordsEn": ["new heavens", "new earth", "righteousness"], "q": "What are we waiting for according to God's promise?"}]}, "wed": {"name": "Hidden Story", "title": "Why Did They Act That Way?", "teaser": "How are Jesus' return and holy living connected?", "qs": [{"label": "Choose · v. 10", "ok": "That’s right! We don’t know when it will come.", "no": "Let’s read verse 10 again.", "q": "Why does Peter say the day of the Lord will come “like a thief”?"}, {"label": "Write · v. 11", "ok": "Well done! Peter would say to live in holiness and godliness.", "ph": "What Peter would say", "q": "Imagine someone says, “Jesus hasn't returned yet, so I can live however I want!” What would Peter say to this person?", "helpbox": {"title": "Hint", "items": [["Holiness", "Choosing what pleases God."], ["Godliness", "Loving and honoring God each day."]]}}, {"label": "Choose · v. 13", "ok": "That’s right! To help us wait with hope.", "no": "Let’s read verse 13 again.", "q": "Why does Peter remind us of God's promise of new heavens and a new earth?"}]}, "thu": {"name": "God's Heart", "title": "Getting to Know God's Heart!", "teaser": "God's love and righteousness", "qs": [{"label": "Choose · v. 9", "ok": "That’s right! God wants people to turn back to Him.", "no": "Let’s read verse 9 again.", "q": "God patiently waits for people to repent (v. 9). What does this tell us about God's heart?"}, {"label": "Choose words · v. 13", "ok": "That’s right! God is righteous.", "lines": [["God wants a world filled with ", 0, "."], ["God is ", 1, "."]], "wordsEn": ["righteousness", "wickedness", "righteous", "unfair"], "q": "God promises new heavens and a new earth where righteousness dwells (v. 13). Choose the correct words."}, {"label": "Match", "ok": "All correct! God is loving and righteous.", "q": "What do God's actions reveal about His heart? Tap the left, then tap the matching answer on the right."}]}, "fri": {"name": "Into My Life", "title": "How Should I Live?", "teaser": "Waiting with hope", "qs": [{"label": "Choose all · v. 13", "ok": "Good! You can tell God how you feel, whatever it is.", "q": "How do you feel about Jesus' return and God's promise? Choose all that apply."}, {"label": "Choose all", "ok": "Wonderful! Let’s live while waiting with hope.", "q": "How can we live while waiting for Jesus to return? Check all the things you want to practice."}, {"label": "Write", "ok": "Good! Even one small act, done sincerely, matters.", "parts": ["This week, I will ", 0], "q": "Choose one thing from Question 2. How will you practice it this week?"}]}};
/* parent guide #36 (Korean and English text from the church's guide) */
var PG36={"week": {"chip": "이번 주 말씀 한눈에 보기", "title": "다시 오실 예수님을 기다리며 거룩하게 살아요", "sub": "베드로후서 — 약속하신 예수님을 기다리는 삶", "period": "2026.11.23–11.29 · 부모님을 위한 묵상 가이드", "color": "#E1DBF8", "ink": "#4F4290", "desc": "한 주의 핵심 메시지와 주제", "ref": "베드로후서 3:8-13", "refs": [["본문", "베드로후서 3:8–13"], ["암송 말씀", "베드로후서 3:9"]], "parts": [["이번 주 묵상의 중심", ["이번 주에는 예수님의 재림에 대한 하나님의 약속과 그 약속을 기다리는 성도의 삶을 묵상합니다. 베드로후서 3장은 예수님께서 다시 오시겠다는 약속이 아직 이루어지지 않았다는 이유로 그 약속을 의심하는 사람들에게 주어진 말씀입니다. 베드로는 하나님의 약속이 더디 이루어지는 것처럼 보이는 이유를 설명하면서, 그리스도인들이 어떤 소망을 가지고 어떻게 살아가야 하는지를 가르칩니다.", "특별히 이번 본문에서는 다음 네 가지 신학적 의미를 중요하게 살펴보아야 합니다.", "<b>① 하나님의 시간은 인간의 시간과 다릅니다. (8절)</b>", "“주께는 하루가 천 년 같고 천 년이 하루 같다”는 말씀은 하나님께 시간이 빠르거나 느리게 흐른다는 뜻이 아닙니다. 하나님은 인간처럼 시간의 흐름에 제한받지 않으시며, 하나님의 약속을 인간의 시간표로 판단할 수 없다는 의미입니다. 우리에게는 오랜 기다림처럼 느껴질지라도 하나님의 약속은 잊히거나 무효가 되지 않습니다.", "<b>② 하나님의 오래 참으심에는 구원을 향한 뜻이 있습니다. (9절)</b>", "하나님께서 오래 참고 기다리시는 이유는 약속을 잊으셨거나 이루실 능력이 부족하시기 때문이 아닙니다. 하나님은 아무도 멸망하지 않고 모두 회개하기에 이르기를 원하십니다. 여기서 회개란 단순히 잘못했다고 말하는 것이 아니라, 죄에서 돌이켜 하나님께 돌아가는 것을 의미합니다.", "다만 하나님께서 모든 사람의 회개를 원하신다는 말씀을 모든 사람이 자동으로 구원받는다는 의미로 설명하지 않도록 주의해야 합니다.", "<b>③ 하나님의 오래 참으심과 심판은 서로 모순되지 않습니다. (10–12절)</b>", "베드로는 하나님의 오래 참으심을 설명한 후, 주의 날이 반드시 임할 것이라고 선포합니다. 하나님은 죄인들이 돌아오기를 기다리시는 사랑의 하나님이시면서, 죄와 악을 영원히 그대로 두지 않으시는 의로우신 하나님이십니다.", "본문에 등장하는 불과 하늘이 사라지는 장면은 하나님의 최종적인 심판이 얼마나 엄중한지를 보여줍니다. 그러나 아이들에게 재림을 두려운 재앙으로만 설명하기보다 하나님께서 악을 심판하시고 자신의 약속을 이루실 것이라는 사실을 함께 알려주어야 합니다.", "<b>④ 재림을 기다리는 성도에게는 거룩한 삶과 새로운 창조의 소망이 있습니다. (11–13절)</b>", "베드로는 예수님께서 언제 오실지를 계산하도록 가르치지 않습니다. 오히려 그날이 반드시 올 것을 믿는 사람들이 지금 어떻게 살아야 하는지를 질문합니다.", "그리스도인의 거룩한 삶은 구원을 얻기 위한 조건이 아니라, 하나님의 은혜와 약속을 믿는 사람이 보이는 믿음의 응답입니다.", "또한 하나님께서 약속하신 새 하늘과 새 땅은 단순히 지금보다 더 아름답고 좋은 세상이 아닙니다. 하나님의 의로우심이 온전히 드러나고 죄와 불의가 더 이상 다스리지 못하는 새로운 창조를 의미합니다.", "이번 주 아이들이 기억해야 할 핵심은 <b>하나님은 약속을 반드시 지키시며, 우리는 다시 오실 예수님을 소망하며 오늘을 거룩하게 살아가야 한다는 것</b>입니다."]]], "verse": ["베드로후서 3:9", "주의 약속은 어떤 이들이 더디다고 생각하는 것 같이 더딘 것이 아니라 오직 주께서는 너희를 대하여 오래 참으사 아무도 멸망하지 아니하고 다 회개하기에 이르기를 원하시느니라"], "closing": {"title": "부모님께 드리는 마지막 안내", "body": ["이번 본문은 아이들에게 다소 어려운 종말론의 내용을 담고 있습니다. 그러나 모든 내용을 완벽하게 이해시키는 것이 이번 묵상의 목표는 아닙니다.", "아이들이 하나님의 오래 참으심을 통해 사랑을 발견하고, 하나님의 심판을 통해 의로우심을 배우며, 새 하늘과 새 땅의 약속을 통해 소망을 품도록 도와주세요.", "무엇보다 예수님의 재림을 막연히 두려워하거나 먼 미래의 사건으로만 생각하지 않고, 오늘 하나님을 사랑하며 그분의 말씀을 따라 살아가는 믿음으로 연결하는 것이 중요합니다.", "그 기다림 속에서 우리 아이들이 하나님을 더욱 알아가고, 하나님이 기뻐하시는 삶을 살아가는 믿음의 자녀로 성장하기를 소망합니다."], "keyTitle": "이번 주 핵심", "key": "하나님은 우리를 기다리시고, 우리는 하나님의 약속을 믿으며 예수님을 기다립니다."}}, "mon": {"day": "월요일", "name": "마음 열기", "sub": "말씀 속으로 들어가요!", "title": "베드로후서 3:8", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "월요일에는 간식을 기다리는 선택 활동을 통해 아이들이 기다림의 시간을 직접 경험하도록 합니다. 간식을 먹기 전 3분 동안 기다리게 하거나, 활동이 어렵다면 무언가를 기다렸던 경험을 떠올리게 해주세요.", "body": ["<b>기다림을 경험하며 말씀 속으로 들어가요.</b>", "<b>1–2번 질문</b>에서는 기다리는 동안 시간이 어떻게 느껴졌는지, 어떤 감정이 들었는지를 자유롭게 표현하도록 도와주세요. 기대되거나 지루하거나 약속이 정말 이루어질지 궁금할 수도 있습니다. 정해진 감정이나 정답은 없습니다.", "<b>3번 질문</b>은 이번 주 묵상의 중요한 출발점입니다. 하루가 천 년 같고 천 년이 하루 같다는 말씀을 아이들이 이해하기는 쉽지 않을 것입니다. 그러나 이 말씀을 단순히 재미있는 일을 할 때는 시간이 빨리 가고 기다릴 때는 느리게 간다는 경험으로 설명하지 않도록 주의해주세요.", "활동을 통해 우리가 시간을 어떻게 느끼는지 생각해 볼 수 있지만, <b>하나님께서 시간을 바라보시는 방식은 우리가 시간을 느끼는 것과 근본적으로 다르다</b>는 사실을 알려주어야 합니다. 하나님은 시간에 제한받지 않으시며 약속을 잊지 않으시는 분입니다.", "<b>4번 질문</b>에서는 예수님이 다시 오시기를 오랫동안 기다리던 사람들의 마음을 상상하도록 합니다. 기대하며 기다린 사람들도 있었겠지만, 약속이 정말 이루어질지 의심하는 사람들도 있었습니다.", "아이들이 이러한 여러 마음을 상상하면서 “예수님은 왜 아직 다시 오시지 않았을까?”라는 궁금증을 갖도록 이끌어주세요. 그 답은 화요일 말씀에서 찾아보게 될 것입니다."]}, "tue": {"day": "화요일", "name": "말씀 찾기", "sub": "말씀에 있는 그대로 찾아요", "title": "베드로후서 3:9–13", "color": "#E1DBF8", "ink": "#4F4290", "focus": "화요일에는 본문에 실제로 기록된 내용을 찾아보면서 하나님의 오래 참으심, 주의 날, 새 하늘과 새 땅의 약속을 발견합니다.", "body": ["<b>하나님의 오래 참으심과 약속을 발견해요.</b>", "<b>1–2번 질문</b>의 중심은 9절입니다. 하나님은 약속을 이루시는 데 더디신 분이 아니라 오래 참으시는 분입니다. 그 이유는 사람들이 회개하고 하나님께 돌아오기를 원하시기 때문입니다.", "아이들에게 회개의 의미를 설명할 때는 잘못된 행동을 후회하거나 사과하는 것에서 그치지 않고, 자신의 잘못을 인정하고 하나님께 돌아와 삶의 방향을 바꾸는 것임을 알려주세요.", "<b>3번 질문</b>에서는 10–12절을 연결하면서 예수님께서 다시 오실 날과 성도의 삶을 살펴봅니다.", "• 10절: 주의 날은 도둑같이 예상하지 못한 때에 찾아옵니다.", "• 11절: 성도는 거룩한 행실과 경건함으로 살아야 합니다.", "• 12절: 하나님의 날을 바라보고 간절히 사모해야 합니다.", "여기서 주의 날이 '도둑같이' 온다는 것은 예수님이 도둑과 같다는 뜻이 아니라, 그날이 언제 임할지 우리가 알지 못한다는 의미입니다. 아이들에게 재림의 날짜를 알아내는 것이 중요한 것이 아니라, 그날을 기다리며 준비된 믿음으로 살아가는 것이 중요하다는 점을 알려주세요.", "<b>4번 질문</b>에서는 새 하늘과 새 땅의 약속을 확인합니다. 특별히 '의가 있는 곳'이라는 표현을 주목해 주세요. 의란 단순히 사람들이 착하게 행동하는 것이 아니라, 하나님의 의로우심과 정의가 온전히 나타나는 것을 의미합니다.", "하나님께서는 죄와 불의가 영원히 지속되는 세상이 아니라 하나님의 의가 온전히 드러나는 새로운 창조를 약속하셨다는 사실을 알려주세요."]}, "wed": {"day": "수요일", "name": "숨은 이야기", "sub": "왜 그렇게 행동했을까요?", "title": "베드로후서 3:10–13", "color": "#DCE7C6", "ink": "#44572A", "focus": "수요일에는 베드로가 왜 이러한 말씀을 전했는지, 그 말씀을 듣는 사람들이 무엇을 깨닫기를 원했는지 생각합니다.", "body": ["<b>베드로가 재림과 거룩한 삶을 함께 가르친 이유를 생각해요.</b>", "<b>1번 질문</b>에서는 주의 날이 도둑같이 온다는 말씀의 의도를 발견합니다. 예수님께서 다시 오실 날짜를 아무도 알지 못하기 때문에, 우리는 그날을 가볍게 여기거나 하나님의 약속을 의심해서는 안 됩니다.", "<b>2번 질문</b>은 수요일의 핵심입니다. 예수님께서 아직 다시 오시지 않았다는 이유로 자기 마음대로 살아도 된다고 생각하는 사람에게 베드로는 무엇이라고 말했을까요?", "베드로는 11절에서 '거룩한 행실'과 '경건함'을 강조합니다.", "• <b>거룩한 행실:</b> 하나님께 속한 사람답게 하나님이 기뻐하시는 행동을 선택하는 것입니다.", "• <b>경건함:</b> 하나님을 사랑하고 공경하며, 하나님을 의식하면서 살아가는 삶의 태도입니다.", "거룩함과 경건함은 단순히 착한 어린이가 되는 것보다 깊은 의미를 가지고 있습니다. 하나님께 속한 사람으로서 하나님의 뜻을 중요하게 여기며 살아가는 것입니다.", "아이들에게 “예수님이 오늘 오신다면 혼나지 않으려면 어떻게 해야 할까?”라고 질문하기보다, “예수님이 다시 오실 것을 믿는다면 오늘 하나님을 어떻게 기쁘시게 할 수 있을까?”라고 질문해 주세요.", "거룩한 삶은 심판에 대한 두려움으로 억지로 행하는 것이 아니라 하나님을 사랑하고 그분의 약속을 믿는 마음에서 시작되어야 합니다.", "<b>3번 질문</b>에서는 베드로가 새 하늘과 새 땅의 약속을 다시 생각하게 한 이유를 발견합니다. 베드로는 심판의 엄중함을 이야기하면서도 그리스도인들이 바라볼 소망을 잊지 않도록 합니다.", "예수님의 재림은 단순히 세상이 끝나는 사건이 아니라 하나님의 약속이 완성되고 새로운 창조의 소망이 이루어지는 사건이라는 사실을 알려주세요."]}, "thu": {"day": "목요일", "name": "하나님 마음", "sub": "하나님의 마음을 알아가요!", "title": "베드로후서 3:9, 13", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "목요일에는 하나님께서 하시는 일을 통해 하나님의 성품과 마음을 발견합니다. 특별히 하나님의 오래 참으심과 의로운 새 세상에 대한 약속을 함께 살펴보는 것이 중요합니다.", "body": ["<b>하나님의 사랑과 의로우심을 함께 발견해요.</b>", "<b>1번 질문</b>에서는 하나님의 오래 참으심에 담긴 사랑을 발견합니다. 하나님은 사람들이 죄 가운데 멸망하는 것을 기뻐하지 않으시며 회개하고 하나님께 돌아오기를 원하십니다.", "이것은 하나님께서 죄를 중요하지 않게 여기신다는 뜻이 아닙니다. 오히려 죄가 얼마나 심각한 문제인지 아시기 때문에 사람들이 죄에서 돌이키기를 원하시는 것입니다.", "<b>2번 질문</b>에서는 하나님께서 약속하신 새 하늘과 새 땅을 통해 하나님의 의로우심을 생각합니다. 하나님은 의로우신 분이시며 악과 불의를 영원히 그대로 두지 않으십니다.", "아이들이 '의'를 이해하기 어려워한다면, 하나님은 언제나 옳으신 분이며 거짓과 악이 아닌 진리와 선을 기뻐하시는 분이라고 설명해 주세요.", "<b>3번 질문</b>은 앞의 두 질문에서 발견한 하나님의 성품을 연결하는 활동입니다.", "하나님께서 사람들이 회개하기를 오래 참고 기다리시는 모습에서는 사람들을 사랑하시고 하나님께 돌아오기를 원하시는 마음을 발견할 수 있습니다.", "하나님께서 의가 있는 새 하늘과 새 땅을 약속하시는 모습에서는 하나님의 의로우심과 악을 영원히 그대로 두지 않으시는 뜻을 발견할 수 있습니다.", "이 두 가지는 서로 모순되지 않습니다. <b>하나님은 사랑이 많으시기에 죄인들이 돌아오기를 기다리시며, 의로우시기에 죄와 악을 영원히 그대로 두지 않으시는 분입니다.</b>", "아이들이 하나님의 사랑과 의로우심을 서로 다른 성품으로 나누어 생각하지 않고, 하나님께서 어떤 분이신지를 함께 발견하도록 도와주세요."]}, "fri": {"day": "금요일", "name": "내 삶으로", "sub": "나는 어떻게 살아야 할까요?", "title": "베드로후서 3:11–13", "color": "#D6ECF5", "ink": "#2F5A72", "focus": "금요일에는 한 주 동안 묵상한 말씀을 자신의 믿음과 생활에 연결합니다. 하나님의 약속을 믿고 예수님의 재림을 기다리는 사람은 오늘을 어떻게 살아가야 할까요?", "body": ["<b>하나님의 약속을 소망하며 오늘을 살아가요.</b>", "<b>1번 질문</b>에서는 예수님의 재림과 새 하늘과 새 땅의 약속을 생각할 때 느끼는 자신의 마음을 돌아봅니다. 기대되는 마음, 궁금한 마음, 걱정되는 마음 모두 표현할 수 있도록 격려해 주세요.", "특히 심판의 장면이 두렵게 느껴지는 아이에게는 그 마음을 잘못된 것으로 여기지 않도록 해주세요. 무엇이 두려운지 함께 이야기하고, 하나님의 약속과 신실하심을 통해 그 두려움을 이해하고 다룰 수 있도록 도와주세요.", "우리는 예수님이 다시 오시는 날의 모든 모습을 알지 못합니다. 그러나 하나님께서 선하시고 의로우시며 약속을 반드시 지키시는 분이라는 사실은 믿을 수 있습니다.", "<b>2번 질문</b>에서는 거룩한 행실과 경건함을 구체적인 삶의 모습으로 연결합니다. 잘못을 돌이키고 하나님께 용서를 구하는 것, 어려운 사람을 사랑하고 돕는 것, 하나님이 기뻐하시는 행동을 선택하는 것, 기도하며 하나님의 약속을 믿는 것은 모두 믿음 안에서 실천할 수 있는 일들입니다.", "<b>3번 질문</b>에서는 자신이 선택한 행동을 실제 생활에서 어떻게 실천할 것인지 구체적으로 생각하도록 도와주세요.", "예를 들어 친구에게 먼저 친절하게 말하기, 잘못했을 때 솔직하게 인정하고 사과하기, 어려움을 겪는 친구를 도와주기, 걱정되는 일이 생겼을 때 하나님께 기도하기와 같은 작은 실천을 선택할 수 있습니다.", "중요한 것은 많은 일을 하겠다고 약속하는 것이 아니라 한 가지라도 자신의 삶에서 진실하게 실천해 보는 것입니다.", "한 주의 마지막 고백을 함께 읽으며 묵상을 마무리해 주세요.", "<b>God keeps His promises. Jesus will come again! I will wait with hope and live in ways that please God.</b>", "<b>하나님은 약속을 반드시 지키세요. 예수님은 다시 오실 거예요! 나는 소망을 가지고 기다리며 하나님이 기뻐하시는 삶을 살겠어요.</b>", "우리는 거룩하게 살아야 구원을 얻는 것이 아닙니다. 하나님의 은혜로 구원받고 그분의 약속을 믿기 때문에 거룩한 삶으로 응답하는 것입니다."]}};
var PG36_EN={"week": {"chip": "This Week at a Glance", "title": "We Wait for Jesus and Live to Please God", "sub": "2 Peter — Waiting for the Lord's Promise", "period": "Nov 23 – Nov 29, 2026 · Devotional Guide for Parents", "color": "#E1DBF8", "ink": "#4F4290", "desc": "This week’s main message and theme", "ref": "2 Peter 3:8–13", "refs": [["Passage", "2 Peter 3:8–13"], ["Memory verse", "2 Peter 3:9"]], "parts": [["Understanding This Week's Devotional", ["This week, children will reflect on God's promise of Jesus' return and how believers should live as they wait for that promise to be fulfilled.", "In 2 Peter 3, Peter addresses those who question the promise of Christ's return because it has not yet taken place. He explains why God's promise may seem delayed from a human perspective and teaches believers how they should live while looking forward to the day of the Lord.", "Although this passage introduces challenging ideas about time, judgment, and the end of the present world, it also reveals God's patience, righteousness, faithfulness, and the hope of a new creation.", "There are four important theological truths parents should understand as they guide their children through this week's devotional.", "<b>① God's Understanding of Time Is Different from Ours. (Verse 8)</b>", "Peter reminds believers that with the Lord, one day is as a thousand years, and a thousand years as one day.", "This does not mean that God experiences time as moving faster or slower depending on the situation. Rather, it teaches us that God is not limited by time in the way human beings are. His promises cannot be measured or judged according to our expectations or schedules.", "What seems like a very long delay to us does not mean that God has forgotten His promise or failed to fulfill it.", "God remains faithful, even when we do not understand His timing.", "<b>The key lesson for children is that God's promises remain trustworthy, regardless of how long we must wait.</b>", "<b>② God's Patience Reveals His Desire for People to Be Saved. (Verse 9)</b>", "Peter explains that the Lord is not slow to fulfill His promise. Instead, He is patient, not wishing that any should perish but that all should reach repentance.", "God's patience does not mean that He has forgotten His promise or lacks the power to accomplish it. His patience reveals His merciful desire for people to turn away from sin and return to Him.", "It is important to help children understand the meaning of repentance.", "Repentance is more than feeling sorry or simply apologizing for something wrong. It involves recognizing our sin, turning away from it, and turning toward God.", "God lovingly calls people to repentance and gives them the opportunity to respond to His grace.", "However, parents should be careful not to explain this verse as though everyone will automatically be saved. <b>God's desire for people to repent should not be confused with the claim that every person will ultimately receive salvation regardless of their response to Him.</b>", "<b>③ God's Patience and His Judgment Do Not Contradict Each Other. (Verses 10–12)</b>", "After explaining God's patience, Peter makes it clear that the day of the Lord will certainly come.", "God is loving and patient, but He is also righteous and just. His patience does not mean that sin and evil will continue forever without judgment.", "The descriptions of the heavens passing away and the elements being dissolved by fire emphasize the seriousness and certainty of God's final judgment.", "These images may be frightening to young children. Parents should avoid focusing excessively on dramatic pictures of destruction or using the coming judgment to frighten children into obedience.", "At the same time, judgment should not be ignored or removed from the passage.", "Help children understand that God takes sin and evil seriously. He will not allow evil to continue forever, and He will faithfully accomplish His promises.", "<b>God's love and righteousness are not opposing qualities.</b> The same God who patiently calls sinners to repentance is also the righteous God who will bring evil to judgment.", "<b>④ Waiting for Jesus Means Living in Holiness and Hope. (Verses 11–13)</b>", "Peter does not encourage believers to calculate the date of Jesus' return. Instead, he asks what kind of people they ought to be as they wait for that day.", "He calls believers to lives of holiness and godliness.", "A holy life is not something we live to earn salvation or make ourselves worthy of God's love. Rather, it is a response to God's grace and to the promises we trust.", "Because we belong to God and believe that Jesus will return, our daily choices should reflect our faith in Him.", "Peter also points believers toward the promise of new heavens and a new earth in which righteousness dwells.", "This promise means much more than a world that is simply prettier, happier, or more comfortable than the present one.", "It points to God's new creation, where His righteousness will be fully revealed and where sin and injustice will no longer reign.", "The central message children should remember this week is:", "<b>God always keeps His promises. Jesus will come again, and we are called to wait with hope while living in ways that please God.</b>"]]], "verse": ["2 Peter 3:9", "The Lord is not slow to fulfill his promise as some count slowness, but is patient toward you, not wishing that any should perish, but that all should reach repentance."], "closing": {"title": "A Final Encouragement for Parents", "body": ["This week's passage introduces important but challenging truths about the return of Christ, God's patience, final judgment, and the new heavens and new earth.", "The goal is not for young children to understand every detail of Christian teaching about the end times.", "Instead, help them discover the character of the God who makes and keeps His promises.", "Through God's patience, children can recognize His love and mercy.", "Through His coming judgment, they can begin to understand His righteousness and justice.", "Through His promise of new heavens and a new earth, they can learn to look toward the future with hope.", "And through Peter's call to holiness and godliness, they can discover that faith in Jesus shapes the way we live today.", "Parents should be especially careful not to present Jesus' return only as a frightening event or a distant future occurrence with little connection to everyday life.", "The promise of Christ's return should lead believers toward faithful living, not fear-driven obedience.", "Last week, children reflected on the importance of loving, serving, and praying for others in 1 Peter 4:7–11.", "This week builds on that message by helping them understand why such a life matters.", "We love and serve others not simply because we want to become better people, but because we belong to Jesus and trust His promise to return.", "As our children learn to live in that hope, may they grow in their understanding of God's love and righteousness, trust His promises more deeply, and develop a faith that shapes their everyday lives.", "May this week's devotional help our children discover that waiting for Jesus is not passive. It is a life of trusting God, loving others, and choosing to please Him each day."], "keyTitle": "Key message", "key": "God patiently calls us to return to Him, and we faithfully wait for Jesus to come again."}}, "mon": {"day": "Monday", "name": "Open Hearts", "sub": "Feel the Story!", "title": "2 Peter 3:8", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "Monday begins with an optional activity that allows children to experience waiting.", "body": ["<b>Experiencing What It Means to Wait</b>", "Parents may ask their children to wait three minutes before eating a favorite snack. If the activity is not possible, children can simply recall a time when they had to wait for something they wanted.", "<b>Questions 1–2: Recognizing Feelings While Waiting</b>", "Encourage children to describe how time felt while they were waiting and what emotions they experienced.", "Some children may feel excited or impatient. Others may feel bored or wonder whether they will actually receive what was promised.", "There are no right or wrong feelings to report.", "The purpose is to help children become aware of their own experience of waiting before approaching the biblical passage.", "<b>Question 3: Understanding God's Relationship to Time</b>", "This is an important starting point for the week's devotional.", "Peter's statement that one day is as a thousand years and a thousand years as one day may be difficult for young children to understand.", "The waiting activity can help children recognize that human beings sometimes experience the same amount of time differently. Waiting for a snack may feel slow, while doing something enjoyable may make time seem to pass quickly.", "However, <b>this human experience should not be presented as the meaning of verse 8.</b>", "Peter is not teaching that God experiences time as passing quickly or slowly, as we sometimes do.", "Rather, God is not limited by time as human beings are. His promises are not subject to our expectations about when they should be fulfilled.", "Parents can explain:", "\"We sometimes think a promise is taking too long. But God never forgets His promises. He knows what He is doing, and we can trust Him.\"", "Children do not need to fully understand the theological meaning of God's relationship to time. Allow them to express their questions and curiosity.", "<b>Question 4: Imagining the Feelings of Those Waiting for Jesus</b>", "Invite children to imagine how people might have felt while waiting for Jesus to return.", "Some may have waited with hope and expectation, while others questioned whether His promise would ever be fulfilled.", "These different responses help children enter the situation Peter was addressing.", "Rather than immediately explaining why Jesus has not yet returned, allow children to wonder:", "\"Why hasn't Jesus come back yet?\"", "This question will lead naturally into Tuesday's devotional, where they will discover the answer Peter gives in verse 9."]}, "tue": {"day": "Tuesday", "name": "Find the Word", "sub": "Explore the Word.", "title": "2 Peter 3:9–13", "color": "#E1DBF8", "ink": "#4F4290", "focus": "Tuesday focuses on observing what the biblical text actually says.", "body": ["<b>Discovering God's Patience and His Promises</b>", "Children will identify God's patience, the coming day of the Lord, and the promise of new heavens and a new earth.", "<b>Questions 1–2: Why Is God Patient?</b>", "The central verse is 2 Peter 3:9.", "God is not slow to fulfill His promise. He is patient because He desires people to reach repentance.", "Help children distinguish between being slow and being patient.", "Someone who is slow may be unable or unwilling to complete something on time. God's patience, however, is not a failure to act. His patience is purposeful and reveals His mercy toward sinners.", "When explaining repentance, remind children that it is more than saying, \"I'm sorry.\"", "Repentance means acknowledging that something is wrong, turning away from sin, and returning to God.", "For example, a child who has hurt a friend may apologize, but repentance also involves recognizing the wrong and choosing to treat that friend differently.", "The focus should remain on turning toward God, not simply improving behavior.", "<b>Question 3: What Does Peter Say About the Day of the Lord?</b>", "Children will connect the teachings of verses 10–12.", "• <b>Verse 10:</b> The day of the Lord will come like a thief.", "• <b>Verse 11:</b> Believers are called to live lives of holiness and godliness.", "• <b>Verse 12:</b> Believers are to wait for and eagerly look forward to the day of God.", "Explain that the phrase \"like a thief\" does not mean that Jesus is like a thief who steals things.", "It refers to the unexpected arrival of that day.", "We do not know when Jesus will return, and we are not called to predict the exact date.", "Instead, we are called to trust God's promise and live faithfully as we wait.", "<b>Question 4: What Are We Waiting For?</b>", "Verse 13 introduces God's promise of new heavens and a new earth in which righteousness dwells.", "The word righteousness may be unfamiliar to young children.", "Explain that righteousness refers to what is right and just according to God's perfect character.", "The new heavens and new earth are not simply places where people behave nicely. They represent God's new creation, where His righteousness will be fully established.", "God promises a future where sin, evil, and injustice will not continue to rule.", "Help children see that the Christian hope is not merely about the end of the present world, but about the fulfillment of God's good and righteous purposes."]}, "wed": {"day": "Wednesday", "name": "Hidden Story", "sub": "Why Did They Act That Way?", "title": "2 Peter 3:10–13", "color": "#DCE7C6", "ink": "#44572A", "focus": "Wednesday encourages children to think about Peter's purpose in teaching these truths.", "body": ["<b>Discovering Why Peter Connects Jesus' Return with Holy Living</b>", "Rather than only remembering what Peter said, children are invited to consider why he said it.", "<b>Question 1: Why Does Peter Say the Day of the Lord Will Come Like a Thief?</b>", "Peter uses this expression to emphasize that the day of the Lord will come unexpectedly.", "Because no one knows when that day will arrive, believers should not dismiss God's promise or assume that Jesus will never return.", "The purpose is not to create fear about an unknown date but to encourage faithful readiness.", "<b>Question 2: Why Should We Live Holy and Godly Lives?</b>", "This is the central question for Wednesday.", "Children are asked to imagine someone saying:", "\"Jesus hasn't returned yet, so I can live however I want!\"", "What would Peter say in response?", "Peter's teaching in verse 11 directs believers toward holiness and godliness.", "These terms are explained in the children's devotional, but parents can help them understand their deeper meaning.", "<b>Holiness:</b> Living as someone who belongs to God and choosing actions that reflect His character and please Him.", "<b>Godliness:</b> Living with love, reverence, and respect for God, allowing our relationship with Him to shape our attitudes and daily decisions.", "Although these terms emphasize different aspects of Christian living, they are closely connected.", "Holiness and godliness involve much more than simply being a \"good child.\"", "They describe a life shaped by belonging to God and responding to His grace.", "Parents should be careful not to use Jesus' return as a threat to force children into good behavior.", "Instead of asking:", "\"What would happen if Jesus came back today and caught you doing something wrong?\"", "Consider asking:", "\"Because we believe Jesus will return, how can we live in ways that show our love for Him today?\"", "<b>Holy living is not motivated primarily by fear of punishment. It grows from loving God, trusting His promises, and responding to His grace.</b>", "<b>Question 3: Why Does Peter Remind Us of the New Heavens and New Earth?</b>", "Peter speaks about the seriousness of God's judgment, but he does not leave believers without hope.", "He reminds them of the future God has promised.", "The return of Jesus is not simply the end of the world. It is connected to the fulfillment of God's promises and the hope of His new creation.", "Help children understand that their Christian hope rests in God's faithfulness.", "They may not know exactly what the future will look like, but they can trust the God who has promised it."]}, "thu": {"day": "Thursday", "name": "God's Heart", "sub": "Getting to Know God's Heart!", "title": "2 Peter 3:9 and 13", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "Thursday focuses on discovering God's character through His actions and promises.", "body": ["<b>Discovering God's Love and Righteousness Together</b>", "The central goal is to help children recognize both God's patient love and His righteousness.", "These two qualities must be understood together.", "<b>Question 1: What Does God's Patience Reveal About His Heart?</b>", "God patiently waits for people to repent because He desires them to turn back to Him.", "His patience reveals His love and mercy toward sinners.", "However, God's patience does not mean that He considers sin unimportant.", "In fact, God calls people to repentance precisely because sin is serious and separates people from the life He desires for them.", "He does not delight in people remaining in sin or facing destruction.", "Help children understand that God's patience is an expression of His loving desire for people to return to Him.", "<b>Question 2: What Does the Promise of a Righteous New Creation Reveal About God?</b>", "God promises new heavens and a new earth in which righteousness dwells.", "This promise reveals that God is righteous and just.", "He loves what is good, true, and right, and He will not allow evil and injustice to continue forever.", "If children struggle with the word righteousness, explain that God always does what is right and that His character is perfectly good and just.", "God's promised new creation will fully reflect His righteousness.", "Children should understand that this is more than a world in which everyone is simply nice to one another. It is a world where God's perfect righteousness is fully established.", "<b>Question 3: Bringing God's Love and Righteousness Together</b>", "This activity helps children connect God's actions with what those actions reveal about His heart.", "When God patiently waits for people to repent, we discover His love and His desire for people to return to Him.", "When God promises new heavens and a new earth in which righteousness dwells, we discover His righteousness and His determination not to leave evil unaddressed forever.", "These truths do not contradict one another.", "<b>God is loving, so He patiently calls sinners to repentance. God is righteous, so He will not allow sin and evil to continue forever.</b>", "His patience does not cancel His justice, and His justice does not mean that He lacks love.", "This is one of the most important theological lessons of the week.", "Help children understand that God's love and righteousness are not separate or competing parts of His character. Both belong to who God is."]}, "fri": {"day": "Friday", "name": "Into My Life", "sub": "How Should I Live?", "title": "2 Peter 3:11–13", "color": "#D6ECF5", "ink": "#2F5A72", "focus": "Friday brings the week's devotional into the child's personal faith and daily life.", "body": ["<b>Living with Hope While Waiting for Jesus</b>", "The central question is:", "<b>How should we live today as we wait for Jesus to return?</b>", "<b>Question 1: How Do I Feel About Jesus' Return?</b>", "Children are invited to recognize their feelings about Jesus' return and God's promise.", "They may feel excited, curious, or worried.", "Allow children to express these feelings honestly without suggesting that only excitement or happiness is an acceptable Christian response.", "Some children may feel uncertain or frightened by the descriptions of judgment in this passage.", "If a child expresses fear, listen carefully and ask what specifically concerns them.", "Do not dismiss their feelings or immediately pressure them to stop being afraid.", "Instead, gently direct their attention to what Scripture reveals about God.", "We do not know every detail of what the day of the Lord will look like.", "However, we do know that God is good, righteous, faithful, and trustworthy.", "His promises give believers a reason for hope.", "<b>Question 2: How Can We Live While Waiting for Jesus?</b>", "Children will consider practical ways to live in response to God's promises.", "The devotional suggests several examples:", "• Turning away from wrong choices and asking God for forgiveness.", "• Loving and helping others, even when it is difficult.", "• Choosing actions that please God.", "• Praying and trusting God's promises.", "These choices reflect the holiness and godliness described in verse 11.", "Help children understand that Christian obedience is not limited to outward behavior.", "It begins with a heart that trusts God and desires to follow Him.", "The goal is not to create a list of good deeds that children must accomplish to earn God's approval.", "Rather, these are ways children can respond to God's love and live out their faith.", "<b>Question 3: Choosing One Way to Practice God's Word</b>", "Encourage children to choose one action from Question 2 and consider how they can practice it during the week.", "Help them make their answer specific and realistic.", "For example, they might choose to speak kindly to a friend, admit a mistake and apologize, help someone who is struggling, or pray when they feel worried.", "The goal is not to make many promises or attempt several difficult changes at once.", "Instead, encourage children to take one meaningful step of obedience.", "A small action done sincerely can be an important expression of growing faith.", "<b>Remember! — Closing Confession</b>", "Read the week's closing statement together:", "<b>God keeps His promises. Jesus will come again! I will wait with hope and live in ways that please God.</b>", "Remind children that we do not live holy lives in order to earn salvation.", "We are saved by God's grace through faith in Jesus Christ, and our obedience is a response to His love and promises.", "Because God is faithful, we can wait with hope.", "Because Jesus will return, the way we live today matters."]}};
var BOOK36={id:'2pe-3-8-13',no:36,ch:3,book:['베드로후서','2 Peter'],title:'다시 오실 예수님을 기다리며 거룩하게 살아요',ref:'베드로후서 3:8-13',verses:VERSES36,art:'waitingHope'};
var MEM36={"id": "2pe-3-9", "vi": 1, "ko": ["주의 약속은", "어떤 이들이 더디다고 생각하는 것 같이", "더딘 것이 아니라", "오직 주께서는", "너희를 대하여 오래 참으사", "아무도 멸망하지 아니하고", "다 회개하기에 이르기를 원하시느니라"], "en": ["The Lord is not slow to fulfill his promise", "as some count slowness,", "but is patient toward you,", "not wishing that any should perish,", "but that all should reach repentance."]};
var PACK36={no:36,start:new Date(2026,10,23),code:'2pe',
 title:'다시 오실 예수님을 기다리며 거룩하게 살아요',titleEn:'We Wait for Jesus and Live to Please God',
 ref:'베드로후서 3:8-13',refEn:'2 Peter 3:8–13',
 memRef:'베드로후서 3:9',memRefEn:'2 Peter 3:9',
 mem:"주의 약속은 어떤 이들이 더디다고 생각하는 것 같이 더딘 것이 아니라 오직 주께서는 너희를 대하여 오래 참으사 아무도 멸망하지 아니하고 다 회개하기에 이르기를 원하시느니라",memEn:"The Lord is not slow to fulfill his promise as some count slowness, but is patient toward you, not wishing that any should perish, but that all should reach repentance.",
 verses:VERSES36,lessons:LESSONS36,lessonsEn:LESSONS36_EN,pg:PG36,pgEn:PG36_EN,book:BOOK36,memo:MEM36,bible:BIBLE36};

/* ---------- #37 · 요한복음 1:1-5 · 모든 것을 지으신 예수님 (대강절 첫째 주) ---------- */
var VERSES37=[[1, "태초에 말씀이 계시니라 이 말씀이 하나님과 함께 계셨으니 이 말씀은 곧 하나님이시니라", "In the beginning was the Word, and the Word was with God, and the Word was God."], [2, "그가 태초에 하나님과 함께 계셨고", "He was in the beginning with God."], [3, "만물이 그로 말미암아 지은 바 되었으니 지은 것이 하나도 그가 없이는 된 것이 없느니라", "All things were made through him, and without him was not any thing made that was made.", 1], [4, "그 안에 생명이 있었으니 이 생명은 사람들의 빛이라", "In him was life, and the life was the light of men."], [5, "빛이 어둠에 비치되 어둠이 깨닫지 못하더라", "The light shines in the darkness, and the darkness has not overcome it."]];
var BIBLE37={"jhn": {"1": {"1": ["태초에 말씀이 계시니라 이 말씀이 하나님과 함께 계셨으니 이 말씀은 곧 하나님이시니라", "In the beginning was the Word, and the Word was with God, and the Word was God."], "2": ["그가 태초에 하나님과 함께 계셨고", "He was in the beginning with God."], "3": ["만물이 그로 말미암아 지은 바 되었으니 지은 것이 하나도 그가 없이는 된 것이 없느니라", "All things were made through him, and without him was not any thing made that was made."], "4": ["그 안에 생명이 있었으니 이 생명은 사람들의 빛이라", "In him was life, and the life was the light of men."], "5": ["빛이 어둠에 비치되 어둠이 깨닫지 못하더라", "The light shines in the darkness, and the darkness has not overcome it."]}}};
var LESSONS37={"mon": {"name": "마음 열기", "tag": "OPEN OUR HEARTS", "title": "말씀 속으로 들어가요!", "en": "Feel the Story!", "color": "#F6D6D1", "ink": "#7A3A35", "teaser": "밤하늘을 보면 어떤 느낌이 들까요?", "qs": [{"type": "multi", "free": true, "label": "모두 고르기 · 밤하늘", "q": "밤하늘을 올려다보고 있다고 상상해 보세요. 무엇이 보이나요? 어떤 느낌이 드나요? (여러 개를 선택해도 좋아요.)", "en": "Imagine looking up at the night sky. What can you see? How do you feel? (Choose all that apply.)", "opts": [["놀라워요.", "I feel amazed."], ["마음이 평안해요.", "I feel peaceful."], ["내가 아주 작게 느껴져요.", "I feel very small."], ["궁금한 것이 생겨요.", "I feel curious."]], "answer": [0, 1, 2, 3], "ok": "좋아요! 어떤 마음이든 괜찮아요."}, {"type": "draw", "label": "그림 그리기", "q": "하나님께서 지으신 세상의 놀라운 것들을 생각해 보세요. 그중 가장 놀랍게 느껴지는 것을 그려 보세요.", "en": "Think about all the wonderful things God created. Draw something that amazes you the most.", "hint": "가장 놀라운 것을 그려 보세요", "ok": "멋진 그림이에요! 하나님이 지으신 놀라운 세상을 떠올려 봤어요."}, {"type": "pickmany", "xmark": true, "label": "X 표시하기", "q": "아무것도 만들어지기 전을 상상해 보세요. 아래 그림에서 아직 만들어지지 않았던 것들에 X 표시를 해 보세요.", "en": "Imagine a time before anything was created. Cross out everything below that had not been created yet.", "opts": [["해", "Sun", "sun"], ["달", "Moon", "moon"], ["별", "Stars", "stars"], ["지구", "Earth", "earth"], ["나무", "Trees", "tree"], ["동물", "Animals", "animal"]], "answer": [0, 1, 2, 3, 4, 5], "ok": "좋아요! 해도 달도 별도 지구도, 나무와 동물도 모두 아직 없었어요."}, {"type": "multi", "free": true, "label": "모두 고르기", "q": "이 모든 것이 존재하지 않았다고 상상해 보세요. 어떤 느낌일까요?", "en": "Now imagine that none of these things existed. What would that be like?", "opts": [["상상하기 어려워요.", "It is hard to imagine."], ["궁금한 마음이 들어요.", "It makes me curious."], ["신기해요.", "It feels amazing."]], "answer": [0, 1, 2], "ok": "좋아요! 상상하기 어려운 것도 괜찮아요."}, {"type": "text", "label": "써 보기", "q": "이 광대한 우주를 지으신 창조주께서 작은 구유에 아기의 모습으로 누워 계신 것을 상상해 보세요. 어떤 마음이 드나요?", "en": "Imagine the Creator of this vast universe lying in a tiny manger as a baby. How does that make you feel?", "ph": "내 마음", "ok": "잘했어요! 그 마음을 하나님께 말씀드려 봐요."}]}, "tue": {"name": "말씀 찾기", "tag": "VIEWING WHAT HAS BEEN GIVEN", "title": "말씀에 있는 그대로 찾아요", "en": "Explore the Word.", "color": "#E1DBF8", "ink": "#4F4290", "teaser": "‘말씀’은 누구일까요?", "qs": [{"type": "blanks", "label": "빈칸 채우기 · 1절", "q": "오늘 본문에서 ‘말씀’은 예수님을 가리켜요.<br>1절을 자세히 읽어 보세요. 요한은 ‘말씀’에 대해 무엇이라고 알려주나요? 단어 상자에서 알맞은 단어를 찾아 빈칸을 채워 보세요.", "en": "In today's passage, “the Word” refers to Jesus. Read verse 1 carefully. What does John tell us about the Word? Use the words in the box to fill in the blanks.", "lines": [["태초에 ", 0, "이 계시니라"], ["이 말씀이 ", 1, "과 함께 계셨으니"], ["이 말씀은 곧 ", 2, "이시니라."]], "words": ["하나님", "말씀", "하나님"], "answers": ["말씀", "하나님", "하나님"], "ok": "맞아요! 말씀은 태초에 계셨고, 하나님과 함께 계셨고, 하나님이세요."}, {"type": "single", "label": "정답 고르기 · 1–2절", "q": "1–2절을 다시 읽어 보세요. 예수님은 세상이 만들어지기 전부터 계셨나요? 아니면 아기로 태어나셨을 때 처음 존재하게 되셨나요? 알맞은 답을 골라 보세요.", "en": "Read verses 1–2 again. Was Jesus already there before the world was created, or did He first come into existence when He was born as a baby? Choose the correct answer.", "opts": [["예수님은 베들레헴에서 태어나셨을 때 처음 존재하셨어요.", "Jesus first existed when He was born in Bethlehem."], ["예수님은 세상이 만들어졌을 때 처음 존재하셨어요.", "Jesus first existed when the world was created."], ["예수님은 아무것도 만들어지기 전부터 계셨어요.", "Jesus was already there before anything was created."]], "answer": 2, "ok": "맞아요! 예수님은 아무것도 만들어지기 전부터 계셨어요.", "no": "1–2절을 다시 읽어 볼까요?"}, {"type": "pickmany", "label": "그림 고르기 · 3절", "q": "3절을 읽고 아래의 그림들을 살펴보세요. 이 중에서 예수님을 통해 지어진 것은 무엇인가요? 해당하는 그림을 모두 선택해 보세요.", "en": "Read verse 3. Look at the pictures below. Which of these things were made through Jesus? Select all that apply.", "opts": [["해", "Sun", "sun"], ["별", "Stars", "stars"], ["지구", "Earth", "earth"], ["바다", "Ocean", "ocean"], ["나무", "Trees", "tree"], ["꽃", "Flowers", "flower"], ["동물", "Animals", "animal"], ["사람", "People", "people"]], "answer": [0, 1, 2, 3, 4, 5, 6, 7], "ok": "맞아요! 모든 것이 예수님을 통해 지어졌어요. 우리 사람도 예수님이 지으셨어요!"}, {"type": "single", "label": "고르기 · 3절", "q": "이제 3절을 한 번 더 읽어 보세요. 온 우주에서 예수님 없이 지어진 것이 하나라도 있나요?", "en": "Now read verse 3 once more. Was anything in the whole universe made without Jesus?", "opts": [["있어요.", "Yes."], ["없어요.", "No."]], "answer": 1, "ok": "맞아요! 예수님 없이 지어진 것은 하나도 없어요.", "no": "3절을 다시 읽어 볼까요?"}, {"type": "ox", "label": "맞아요, 틀려요 · 4–5절", "q": "4–5절을 자세히 읽어 보세요. 이 말씀은 생명과 빛, 그리고 어둠에 대해 무엇을 알려주나요? 각각의 문장이 맞는지 틀리는지 선택해 보세요.", "en": "Read verses 4–5 carefully. What do these verses tell us about life, light, and darkness? Decide whether each statement is true or false.", "items": [["예수님 안에 생명이 있었어요.", "In Jesus was life.", "O"], ["빛이 어둠에 비쳐요.", "The light shines in the darkness.", "O"], ["어둠이 빛을 이겼어요.", "Darkness overcame the light.", "X"]], "ok": "잘했어요! 예수님 안에 생명이 있고, 빛은 어둠에 비치며, 어둠은 그 빛을 이기지 못했어요."}], "found": {"title": "오늘 우리가 발견한 말씀", "en": "What We Discovered Today", "ko": "예수님은 아무것도 만들어지기 전부터 계셨어요. 예수님은 하나님이시며, 모든 것이 예수님을 통해 지어졌어요. 예수님 안에 생명이 있고, 어둠은 그분의 빛을 이길 수 없었어요.", "enText": "Jesus was already there before anything was created. He is God, and all things were made through Him. In Him is life, and darkness cannot overcome His light."}}, "wed": {"name": "숨은 이야기", "tag": "FINDING HIDDEN STORIES", "title": "왜 그렇게 행동했을까요?", "en": "Why Did They Act That Way?", "color": "#DCE7C6", "ink": "#44572A", "teaser": "요한은 왜 ‘태초에’로 시작했을까요?", "qs": [{"type": "single", "label": "정답 고르기 · 1–2절", "q": "1–2절을 다시 읽어 보세요. 요한은 예수님의 탄생 이야기가 아닌 ‘태초에’라는 말로 복음서를 시작해요. 요한은 왜 이렇게 이야기를 시작했을까요?", "en": "Read verses 1–2 again. John begins his Gospel with the words “In the beginning” instead of telling the story of Jesus' birth. Why do you think John begins his Gospel this way?", "opts": [["예수님이 언제 태어나셨는지 알려주려고", "To tell us when Jesus was born."], ["예수님은 세상이 만들어지기 전부터 영원히 계셨던 분임을 알려주려고", "To tell us that Jesus has always existed, even before the world was created."], ["별이 어떻게 만들어졌는지 알려주려고", "To tell us how the stars were made."]], "answer": 1, "ok": "맞아요! 요한은 예수님이 영원히 계셨던 분임을 알려주려고 했어요.", "no": "1–2절을 다시 읽어 볼까요?"}, {"type": "blanks", "label": "의미 생각하기 · 3절", "q": "3절을 자세히 읽어 보세요. 요한은 모든 것이 예수님을 통해 지어졌다고 말해요. 이 말씀은 예수님이 어떤 분이심을 알려주나요? 알맞은 단어를 선택해 보세요.", "en": "Read verse 3 carefully. John tells us that all things were made through Jesus. What does this tell us about who Jesus is? Choose the correct word.", "lines": [["예수님은 ", 0, "이세요."]], "words": ["창조주", "창조물"], "answers": ["창조주"], "ok": "맞아요! 예수님은 모든 것을 지으신 창조주이세요."}, {"type": "text", "label": "써 보기 · 3절", "q": "요한은 왜 예수님이 모든 것을 지으신 창조주라는 사실을 우리에게 알려주는 것이 중요하다고 생각했을까요?", "en": "Why do you think it is important for John to tell us that Jesus is the Creator of all things?", "ph": "생각하고 써 보세요", "ok": "잘했어요! 예수님이 얼마나 위대하신지 생각해 봤어요.", "helpbox": {"title": "도움말", "items": [["만들어진 존재와 모든 것을 지으신 분의 차이를 생각해 보세요.", ""]]}, "more": {"title": "예상 답변", "ps": ["예수님이 하나님이심을 알려주기 위해서예요.", "예수님은 만들어진 분이 아니라 모든 것을 지으신 분이기 때문이에요."]}}, {"type": "single", "label": "의미 알아보기 · 4–5절", "q": "4–5절을 읽어 보세요. 요한은 예수님이 어떤 분이신지 알려주기 위해 ‘생명’, ‘빛’, ‘어둠’이라는 표현을 사용해요. 요한은 왜 예수님을 빛으로 표현했을까요?", "en": "Read verses 4–5. John uses the words “life,” “light,” and “darkness” to help us understand who Jesus is. Why do you think John describes Jesus as light?", "opts": [["예수님이 하늘의 별처럼 반짝이시기 때문에", "Because Jesus shines like a star in the sky."], ["예수님은 생명을 주시고 어둠을 비추시며, 어둠은 그분의 빛을 이길 수 없기 때문에", "Because Jesus brings life and shines in the darkness, and darkness cannot overcome His light."], ["예수님이 해를 더 밝게 만드시기 때문에", "Because Jesus makes the sun shine brighter."]], "answer": 1, "ok": "맞아요! 예수님은 생명을 주시고 어둠을 비추시는 분이에요.", "no": "4–5절을 다시 읽어 볼까요?"}, {"type": "fill", "label": "문장 완성 · 구유 너머", "q": "성탄절을 생각하면 우리는 구유에 누우신 아기 예수님의 모습을 떠올려요. 그런데 요한은 예수님을 아주 다른 모습으로 소개해요. 요한복음 1:1–5에서 발견한 말씀을 떠올려 보세요. 요한은 구유에 누우신 아기 예수님에 대해 우리가 무엇을 알기 원했을까요?<br><b>자신의 말로 문장을 완성해 보세요.</b>", "en": "When we think about Christmas, we often picture baby Jesus lying in a manger. But John introduces Jesus in a very different way. Think about what you have discovered in John 1:1–5. What does John want us to know about the baby in the manger? Complete the sentence in your own words.", "parts": ["구유에 누우신 아기 예수님은 ", 0, "."], "ok": "잘했어요! 요한이 알려준 예수님의 모습을 말해 봤어요.", "more": {"title": "예상 답변", "ps": ["온 우주를 지으신 창조주이세요.", "하나님이세요.", "영원히 계시는 분이세요.", "생명과 빛의 근원이세요."]}}], "found": {"title": "오늘 우리가 발견한 말씀", "en": "What We Discovered Today", "ko": "요한은 우리가 예수님이 어떤 분이신지 바르게 알기를 원해요. 예수님은 베들레헴에서 태어나셨을 때 처음 존재하신 분이 아니에요. 예수님은 영원히 계시는 분이에요. 작은 구유에 누우셨던 아기 예수님은 온 우주를 지으신 영원하신 하나님이세요.", "enText": "John wants us to know who Jesus truly is. Jesus did not begin to exist when He was born in Bethlehem. He has always existed. The baby who lay in a little manger is the eternal God who created the whole universe."}}, "thu": {"name": "하나님 마음", "tag": "ENCOUNTERING THE HEART OF GOD", "title": "하나님의 마음을 알아가요!", "en": "Getting to Know God's Heart!", "color": "#FBE3D2", "ink": "#8A4A22", "teaser": "빛은 어둠 속으로 찾아왔어요", "qs": [{"type": "blanks", "label": "빈칸 채우기 · 4절", "q": "4절을 자세히 읽어 보세요. 요한은 예수님에 대한 아주 특별한 사실을 알려주고 있어요. 예수님 안에는 무엇이 있으며, 그것은 사람들에게 무엇이 되나요? 4절에서 답을 찾아 단어 상자에 있는 단어로 빈칸을 채워 보세요.", "en": "Read verse 4 carefully. John tells us something very special about Jesus. What is in Jesus, and what does it become for people? Find the answers in verse 4 and use the words in the box to fill in the blanks.", "lines": [["그 안에 ", 0, "이 있었으니"], ["이 생명은 사람들의 ", 1, "이라."]], "words": ["빛", "생명"], "answers": ["생명", "빛"], "ok": "맞아요! 예수님 안에 생명이 있고, 그 생명은 사람들의 빛이에요."}, {"type": "single", "label": "어둠의 의미 · 5절", "q": "어두운 방에서 길을 찾아본 적이 있나요? 빛이 없으면 어디로 가야 할지 알기 어려워요.<br>5절에서도 요한은 어둠에 대해 이야기해요. 하지만 요한이 말하는 어둠은 단순히 빛이 없는 장소만을 의미하지 않아요. 본문에서 ‘어둠’은 무엇을 의미할까요?", "en": "Have you ever tried to find your way in a dark room? Without light, it can be difficult to see where you are going. In verse 5, John also talks about darkness. But he is talking about something more than a place without light. What does “darkness” mean in this passage?", "opts": [["불이 꺼진 방", "A room without lights."], ["죄로 어두워진 세상", "A world darkened by sin."], ["어두운 밤하늘", "The sky at night."]], "answer": 1, "ok": "맞아요! 본문의 어둠은 죄로 어두워진 세상을 뜻해요.", "no": "5절을 다시 읽어 볼까요?", "more": {"title": "조금 더 알아보아요!", "ps": ["우리가 하나님에게서 멀어져 죄 가운데 살아갈 때, 우리는 마치 어둠 속을 걷는 사람들과 같아요. 하나님을 알고 바른 길을 찾기 위해 우리에게는 참된 빛이신 예수님이 필요해요."]}}, {"type": "single", "label": "하나님의 마음 · 5절", "q": "5절을 다시 읽어 보세요. 빛이 무엇을 하는지 주목해 보세요. 빛은 어둠에서 멀리 떨어져 있나요? 아니면 어둠 속으로 비추고 있나요?<br>예수님은 죄로 어두워진 세상에 빛으로 오셨어요. 이를 통해 하나님께서 우리가 어떻게 되기를 원하시는지 생각해 보세요.", "en": "Read verse 5 again. Notice what the light does. Does the light stay far away from the darkness, or does it shine into the darkness? Jesus came as the light into a world darkened by sin. What does this tell us about what God wants for us?", "opts": [["어둠 속에 머물기를", "To remain in darkness."], ["예수님 안에서 생명과 빛을 얻기를", "To find life and light in Jesus."], ["예수님 없이 스스로 길을 찾기를", "To find our own way without Jesus."]], "answer": 1, "ok": "맞아요! 하나님은 우리가 예수님 안에서 생명과 빛을 얻기를 원하세요.", "no": "5절을 다시 읽어 볼까요?", "more": {"title": "조금 더 알아보아요!", "ps": ["어둠이 빛을 찾아간 것이 아니라 빛이 어둠 속에 비추었어요. 하나님은 우리를 죄 가운데 홀로 내버려 두지 않으셨어요. 우리에게 생명과 빛을 주시기 위해 예수님을 통해 찾아오셨어요."]}}, {"type": "text", "label": "써 보기 · 하나님의 마음", "q": "이번 주에 우리가 배운 말씀을 떠올려 보세요. 예수님은 해와 별과 지구, 그리고 온 우주의 모든 것을 지으신 분이에요. 예수님은 영원하신 하나님이신데도 작은 아기의 모습으로 우리에게 오셨어요.<br>예수님은 우리에게 생명과 빛을 주시기 위해 어두운 세상에 오셨어요. 그리고 어둠은 예수님의 빛을 이길 수 없어요!<br><b>이를 통해 우리를 향한 어떤 하나님의 마음을 발견할 수 있나요?</b><br>예시 중 하나를 사용해도 좋고, 자신이 발견한 하나님의 마음을 자신의 말로 표현해도 좋아요.", "en": "Think about what we have learned this week. Jesus created the sun, the stars, the earth, and everything in the universe. He is the eternal God, and yet He came to us as a little baby. He came into our dark world to bring us life and light. And the darkness cannot overcome His light! What does this show you about God's heart for us? You can use one of the examples or write what you discovered in your own words.", "ph": "하나님의 마음", "examples": ["하나님은 우리가 어둠 속에 머물기를 원하지 않으세요.", "하나님은 우리가 예수님 안에서 참된 생명을 얻기를 원하세요.", "하나님은 우리를 사랑하시고 어둠 속에 있는 우리에게도 찾아오세요."], "ok": "잘했어요! 하나님의 마음을 발견했어요."}], "found": {"title": "오늘 우리가 발견한 말씀", "en": "What We Discovered Today", "ko": "예수님은 온 우주를 지으신 창조주이세요. 그 위대하신 분께서 어두운 세상을 외면하지 않으시고 우리에게 오셨어요. 하나님은 우리를 죄 가운데 홀로 내버려 두지 않으셨어요. 우리를 사랑하시기에 참된 생명과 빛을 주시려고 찾아오셨어요. 그리고 어떤 어둠도 예수님의 빛을 이길 수 없었어요.", "enText": "Jesus is the Creator of the whole universe. He could have stayed far away from our dark world, but He came to us. God did not leave us alone in our sin. Because He loves us, He came to bring us true life and light. And nothing in the darkness can overcome His light."}}, "fri": {"name": "내 삶으로", "tag": "INTO MY LIFE", "title": "나는 어떻게 살아야 할까요?", "en": "How Should I Live?", "color": "#FBEBB8", "ink": "#6E5410", "teaser": "창조주께 감사와 예배로 응답해요", "qs": [{"type": "multi", "label": "모두 고르기 · 이번 주 발견", "q": "이번 주에는 요한복음 1:1–5을 묵상하며 예수님이 어떤 분이신지 알아보았어요. 놀라운 우주를 상상하고, 모든 것을 지으신 분이 누구인지 알아보았으며, 예수님이 왜 빛으로 우리에게 오셨는지도 생각해 보았어요.<br><b>이번 주 묵상을 통해 예수님이 어떤 분이심을 발견했나요? 맞는 내용을 모두 선택해 보세요.</b>", "en": "This week, we have been reading John 1:1–5 and discovering who Jesus truly is. What have you discovered about Jesus through this week's devotion? Select all the statements that are true.", "opts": [["예수님은 영원히 계시는 분이세요.", "Jesus has always existed."], ["예수님은 하나님이세요.", "Jesus is God."], ["예수님은 모든 것을 지으신 창조주세요.", "Jesus is the Creator of all things."], ["예수님은 아기로 태어나셨을 때 처음 존재하셨어요.", "Jesus began to exist when He was born."], ["예수님은 생명과 빛의 근원이세요.", "Jesus is the source of life and light."], ["예수님은 우리를 사랑하셔서 우리에게 오셨어요.", "Jesus came to us because He loves us."]], "answer": [0, 1, 2, 4, 5], "ok": "맞아요! 예수님은 영원하신 하나님, 모든 것을 지으신 창조주, 생명과 빛의 근원이세요. 우리를 사랑하셔서 오셨어요.", "no": "다시 생각해 볼까요? ‘아기로 태어나셨을 때 처음 존재하셨어요’는 맞지 않아요.", "more": {"title": "기억해 보아요!", "ps": ["예수님은 베들레헴에서 아기로 태어나셨을 때 처음 존재하신 분이 아니에요. 해와 달과 별, 그리고 지구가 만들어지기 전부터 예수님은 계셨어요. 작은 구유에 누우신 아기 예수님은 온 우주를 지으신 영원하신 하나님이세요!"]}}, {"type": "multi", "free": true, "label": "모두 고르기 · 마음으로 응답", "q": "예수님이 얼마나 위대하고 놀라운 분이신지 생각해 보세요. 예수님은 온 우주의 모든 것을 지으신 분이지만, 우리를 사랑하셔서 작은 아기의 모습으로 찾아오셨어요. 우리를 어둠 속에 내버려 두지 않으시고 생명과 빛을 주시기 위해 오셨어요.<br><b>이제 나는 어떤 마음으로 예수님께 응답하고 싶나요? 여러 개를 선택해도 좋아요.</b>", "en": "Now that you know who Jesus is and how much He loves you, how would you like to respond to Him? You may choose more than one answer.", "opts": [["온 마음으로 예수님을 예배하고 싶어요.", "Worship Jesus with all my heart."], ["우리에게 오신 예수님께 감사하고 싶어요.", "Thank Jesus for coming to us."], ["나의 빛이신 예수님을 믿고 의지하고 싶어요.", "Trust Jesus, who is my light."], ["예수님의 말씀을 듣고 따르고 싶어요.", "Listen to and follow His words."]], "answer": [0, 1, 2, 3], "ok": "멋져요! 사랑하시는 예수님께 마음으로 응답해요."}, {"type": "pick", "label": "하나 고르기 · 실천하기", "q": "대강절은 예수님의 탄생을 기뻐하며 성탄절을 기다리는 시간이에요. 우리는 크리스마스 장식과 선물, 찬양과 즐거운 행사들을 기대하기도 해요. 하지만 예수님이 어떤 분이시며 왜 우리에게 오셨는지를 기억하는 것도 중요해요.<br><b>성탄절을 기다리면서 예수님을 기억하고 높여 드리기 위해 무엇을 할 수 있을까요? 실천하고 싶은 것을 한 가지 선택하거나 자신의 생각을 적어 보세요.</b>", "en": "During Advent, we look forward to celebrating the birth of Jesus. We may enjoy Christmas decorations, gifts, songs, and special celebrations. But let us also remember who Jesus truly is and why He came to us. What is one thing you can do to remember and honor Jesus as you prepare for Christmas? Choose something you would like to practice, or write your own idea.", "opts": [["<b>아름다운 창조 세계를 볼 때 예수님께 감사해요.</b><span style=\"display:block;font-size:12px;font-weight:400;color:#6B5F57;margin-top:2px\">별이나 나무, 꽃을 볼 때 예수님께서 지으셨음을 기억하며 감사할 수 있어요.</span>", "<b>Thank Jesus when I see His beautiful creation.</b><span style=\"display:block;font-size:12px;font-weight:400;color:#6B5F57;margin-top:2px\">When I see the stars, trees, or flowers, I can remember that Jesus made them and thank Him.</span>"], ["<b>예수님의 말씀을 읽고 기도하는 시간을 가져요.</b><span style=\"display:block;font-size:12px;font-weight:400;color:#6B5F57;margin-top:2px\">매일 잠시라도 말씀을 읽고 기도하며 예수님을 더 깊이 알아갈 수 있어요.</span>", "<b>Spend time reading His Word and praying.</b><span style=\"display:block;font-size:12px;font-weight:400;color:#6B5F57;margin-top:2px\">I can spend a few minutes each day getting to know Jesus better through His Word and prayer.</span>"], ["<b>예수님이 어떤 분인지 다른 사람에게 알려줘요.</b><span style=\"display:block;font-size:12px;font-weight:400;color:#6B5F57;margin-top:2px\">가족이나 친구에게 구유에 누우신 아기 예수님이 온 우주를 지으신 창조주이심을 알려줄 수 있어요.</span>", "<b>Tell someone who Jesus truly is.</b><span style=\"display:block;font-size:12px;font-weight:400;color:#6B5F57;margin-top:2px\">I can tell my family or friends that the baby in the manger is the Creator of the whole universe.</span>"], ["<b>나의 생각</b>", "<b>My own idea</b>"]], "ok": "좋아요! 이번 대강절에 꼭 실천해 봐요."}, {"type": "text", "optional": true, "label": "나의 생각 · 선택", "q": "‘나의 생각’을 골랐다면 어떻게 실천할지 적어 보세요. (적지 않아도 괜찮아요.)", "en": "If you chose “My own idea,” write it here. (optional)", "ph": "나의 생각을 적어 보세요", "ok": "좋아요! 꼭 실천해 봐요."}], "confess": {"title": "기억해요!", "en": "Remember This!", "head": "구유 너머의 영광", "headEn": "More Than a Baby", "ko": ["구유에 누우신 아기 예수님을 바라볼 때, 그분이 어떤 분이신지 기억해요. 예수님은 영원하신 하나님이시며, 온 우주를 지으신 창조주이시고, 생명과 빛의 근원이세요. 이렇게 놀랍고 위대하신 창조주께서 우리를 사랑하셔서 찾아오셨어요. 감사하는 마음으로 예수님을 맞이하고 기쁨으로 예배해요!"], "enLines": ["When we look at the baby in the manger, let us remember who He truly is. He is the eternal God, the Creator of the whole universe, and the source of life and light. This wonderful and mighty Creator came to us because He loves us. Let us welcome Him with thankful hearts and worship Him with joy!"]}, "pray": {"title": "함께 기도해요!", "en": "Let's Pray", "ko": ["사랑하는 예수님,", "예수님은 온 우주를 지으신 창조주이세요.", "저를 사랑하시고 우리에게 찾아오셔서 감사해요.", "저의 생명과 빛이 되어 주셔서 감사해요.", "성탄절을 기다리며 예수님이 어떤 분이신지 기억하게 해 주세요.", "온 마음으로 예수님을 사랑하고 예배하고 싶어요.", "예수님의 이름으로 기도합니다. 아멘."], "enLines": ["Dear Jesus,", "You are the Creator of the whole universe.", "Thank You for loving me and coming to us.", "Thank You for being my life and my light.", "Help me remember who You truly are as I prepare for Christmas.", "I want to love You and worship You with all my heart.", "In Jesus' name, Amen."]}}};
var LESSONS37_EN={"mon": {"name": "Open Hearts", "title": "Feel the Story!", "teaser": "How does the night sky make you feel?", "qs": [{"label": "Choose all · the night sky", "ok": "Good! Any feeling is okay.", "q": "Imagine looking up at the night sky. What can you see? How do you feel? (Choose all that apply.)"}, {"label": "Draw", "ok": "Beautiful! You thought about the wonderful world God made.", "q": "Think about all the wonderful things God created. Draw something that amazes you the most."}, {"label": "Cross out", "ok": "Good! The sun, moon, stars, earth, trees and animals were not there yet.", "q": "Imagine a time before anything was created. Cross out everything below that had not been created yet."}, {"label": "Choose all", "ok": "Good! Even “It is hard to imagine” is okay.", "q": "Now imagine that none of these things existed. What would that be like?"}, {"label": "Write", "ok": "Well done! You can tell God how you feel.", "q": "Imagine the Creator of this vast universe lying in a tiny manger as a baby. How does that make you feel?", "ph": "My feelings"}]}, "tue": {"name": "Find the Word", "title": "Explore the Word.", "teaser": "Who is the Word?", "qs": [{"label": "Fill in the blanks · v. 1", "ok": "That’s right! The Word was in the beginning, was with God, and was God.", "q": "In today's passage, “the Word” refers to Jesus. Read verse 1 carefully. What does John tell us about the Word? Use the words in the box to fill in the blanks.", "lines": [["In the ", 0, " was the Word,"], ["and the Word was with ", 1, ","], ["and the Word was ", 2, "."]], "wordsEn": ["God", "beginning", "God"]}, {"label": "Choose · vv. 1–2", "ok": "That’s right! Jesus was already there before anything was created.", "q": "Read verses 1–2 again. Was Jesus already there before the world was created, or did He first come into existence when He was born as a baby? Choose the correct answer.", "no": "Let’s read verses 1–2 again."}, {"label": "Pictures · v. 3", "ok": "That’s right! All things were made through Jesus, and so were we!", "q": "Read verse 3. Look at the pictures below. Which of these things were made through Jesus? Select all that apply."}, {"label": "Choose · v. 3", "ok": "That’s right! Nothing was made without Jesus.", "q": "Now read verse 3 once more. Was anything in the whole universe made without Jesus?", "no": "Let’s read verse 3 again."}, {"label": "True or false · vv. 4–5", "ok": "Well done! In Jesus was life, the light shines in the darkness, and the darkness has not overcome it.", "q": "Read verses 4–5 carefully. What do these verses tell us about life, light, and darkness? Decide whether each statement is true or false."}]}, "wed": {"name": "Hidden Story", "title": "Why Did They Act That Way?", "teaser": "Why does John begin “In the beginning”?", "qs": [{"label": "Choose · vv. 1–2", "ok": "That’s right! John wants us to know that Jesus has always existed.", "q": "Read verses 1–2 again. John begins his Gospel with the words “In the beginning” instead of telling the story of Jesus' birth. Why do you think John begins his Gospel this way?", "no": "Let’s read verses 1–2 again."}, {"label": "Think · v. 3", "ok": "That’s right! Jesus is the Creator who made all things.", "q": "Read verse 3 carefully. John tells us that all things were made through Jesus. What does this tell us about who Jesus is? Choose the correct word.", "lines": [["Jesus is the ", 0, "."]], "wordsEn": ["Creator", "creation"]}, {"label": "Write · v. 3", "ok": "Well done! You thought about how great Jesus is.", "q": "Why do you think it is important for John to tell us that Jesus is the Creator of all things?", "ph": "Think and write", "helpbox": {"title": "Hint", "items": [["Think about the difference between someone who was created and the One who created everything.", ""]]}, "more": {"title": "Expected Answers", "ps": ["Because John wants us to know that Jesus is God.", "Because Jesus was not created but made all things."]}}, {"label": "Choose · vv. 4–5", "ok": "That’s right! Jesus brings life and shines in the darkness.", "q": "Read verses 4–5. John uses the words “life,” “light,” and “darkness” to help us understand who Jesus is. Why do you think John describes Jesus as light?", "no": "Let’s read verses 4–5 again."}, {"label": "Complete the sentence", "ok": "Well done! You said who the baby in the manger is.", "q": "When we think about Christmas, we often picture baby Jesus lying in a manger. But John introduces Jesus in a very different way. Think about what you have discovered in John 1:1–5. What does John want us to know about the baby in the manger? Complete the sentence in your own words.", "parts": ["The baby in the manger is ", 0, "."], "more": {"title": "Expected Answers", "ps": ["The Creator of the whole universe.", "God Himself.", "The One who has always existed.", "The source of life and light."]}}]}, "thu": {"name": "God's Heart", "title": "Getting to Know God's Heart!", "teaser": "The light shines into the darkness", "qs": [{"label": "Fill in the blanks · v. 4", "ok": "That’s right! In Jesus was life, and the life was the light of men.", "q": "Read verse 4 carefully. John tells us something very special about Jesus. What is in Jesus, and what does it become for people? Find the answers in verse 4 and use the words in the box to fill in the blanks.", "lines": [["In him was ", 0, ","], ["and the life was the ", 1, " of men."]], "wordsEn": ["light", "life"]}, {"label": "The meaning of darkness · v. 5", "ok": "That’s right! The darkness here means a world darkened by sin.", "q": "Have you ever tried to find your way in a dark room? Without light, it can be difficult to see where you are going. In verse 5, John also talks about darkness. But he is talking about something more than a place without light. What does “darkness” mean in this passage?", "no": "Let’s read verse 5 again.", "more": {"title": "Let's learn more!", "ps": ["When we turn away from God and live in sin, we are like people walking in darkness. We need Jesus, who is the true light, to help us know God and find the right way."]}}, {"label": "God's heart · v. 5", "ok": "That’s right! God wants us to find life and light in Jesus.", "q": "Read verse 5 again. Notice what the light does. Does the light stay far away from the darkness, or does it shine into the darkness? Jesus came as the light into a world darkened by sin. What does this tell us about what God wants for us?", "no": "Let’s read verse 5 again.", "more": {"title": "Let's learn more!", "ps": ["The darkness did not go looking for the light. The light shone into the darkness. God did not leave us alone in our sin. He came to us through Jesus to bring us life and light."]}}, {"label": "Write · God's heart", "ok": "Well done! You discovered God’s heart.", "q": "Think about what we have learned this week. Jesus created the sun, the stars, the earth, and everything in the universe. He is the eternal God, and yet He came to us as a little baby. He came into our dark world to bring us life and light. And the darkness cannot overcome His light! What does this show you about God's heart for us? You can use one of the examples or write what you discovered in your own words.", "ph": "God's heart", "examples": ["God does not want us to remain in darkness.", "God wants us to have true life in Jesus.", "God loves us and comes to us even in our darkness."]}]}, "fri": {"name": "Into My Life", "title": "How Should I Live?", "teaser": "Responding with thanks and worship", "qs": [{"label": "Choose all · what we discovered", "ok": "That’s right! Jesus is the eternal God, the Creator of all things, and the source of life and light. He came to us because He loves us.", "q": "This week, we have been reading John 1:1–5 and discovering who Jesus truly is. What have you discovered about Jesus through this week's devotion? Select all the statements that are true.", "no": "Let’s think again. “Jesus began to exist when He was born” is not true.", "more": {"title": "Let's remember!", "ps": ["Jesus did not begin to exist when He was born in Bethlehem. Before the sun, the moon, the stars, and even the earth were created, Jesus was already there. The little baby in the manger is the eternal God who created the whole universe!"]}}, {"label": "Choose all · respond with your heart", "ok": "Wonderful! Respond to Jesus who loves you.", "q": "Now that you know who Jesus is and how much He loves you, how would you like to respond to Him? You may choose more than one answer."}, {"label": "Choose one · live it out", "ok": "Good! Let’s practice it this Advent.", "q": "During Advent, we look forward to celebrating the birth of Jesus. We may enjoy Christmas decorations, gifts, songs, and special celebrations. But let us also remember who Jesus truly is and why He came to us. What is one thing you can do to remember and honor Jesus as you prepare for Christmas? Choose something you would like to practice, or write your own idea."}, {"label": "My own idea · optional", "ok": "Good! Let’s practice it.", "q": "If you chose “My own idea,” write it here. (optional)", "ph": "Write your idea here"}]}};
/* parent guide #37 (Korean and English text from the church's guide) */
var PG37={"week": {"chip": "이번 주 말씀 한눈에 보기", "title": "모든 것을 지으신 예수님", "sub": "요한복음 — 구유 너머의 영광 · 대강절 첫째 주", "period": "2026.11.29–12.5 · 부모님을 위한 묵상 가이드", "color": "#DDE3F6", "ink": "#3C4A8A", "desc": "한 주의 핵심 메시지와 주제", "ref": "요한복음 1:1-5", "refs": [["본문", "요한복음 1:1–5"], ["암송 말씀", "요한복음 1:3"]], "parts": [["이번 주 묵상에 대한 전체적인 이해", ["<b>구유 너머의 영광, 예수님을 발견해요.</b>", "이번 주부터 4주간의 대강절 묵상을 시작합니다. 이번 대강절에는 <b>‘구유 너머의 영광(More Than a Baby)’</b>이라는 주제로, 이 땅에 아기의 모습으로 오신 예수님이 본래 어떤 분이신지를 함께 알아가려고 합니다.", "우리는 성탄절이 되면 자연스럽게 베들레헴의 작은 구유에 누우신 아기 예수님의 모습을 떠올립니다. 그러나 요한복음은 예수님의 이야기를 베들레헴에서 시작하지 않습니다. 요한은 모든 것이 창조되기 이전인 ‘태초’로 우리를 이끌어 갑니다. 예수님의 탄생을 이해하기에 앞서 이 땅에 오신 예수님이 어떤 분이신지를 먼저 알려주는 것입니다.", "<b>이번 주 묵상에서 놓치지 말아야 할 신학적 중심</b>", "<b>① 예수님은 영원하신 하나님이십니다.</b>", "예수님은 베들레헴에서 태어나셨을 때 처음 존재하기 시작하신 분이 아닙니다. 태초부터 하나님과 함께 계셨으며, 말씀은 곧 하나님이셨습니다.", "요한복음 1:1은 말씀이 하나님과 함께 계셨다는 사실과 말씀이 하나님이시라는 사실을 함께 선언합니다. 이는 성부 하나님과 성자 예수님이 구별되시는 분이면서도 동일한 신성을 지니신다는 중요한 진리를 보여줍니다.", "아이들에게 예수님을 하나님께서 만드신 특별한 존재나 하나님보다 낮은 존재로 설명하지 않도록 주의해 주세요. 예수님은 영원하신 성자 하나님이십니다.", "<b>② 예수님은 창조물이 아니라 창조주이십니다.</b>", "요한복음 1:3은 모든 것이 예수님을 통해 지어졌으며, 그분 없이 지어진 것은 하나도 없다고 선언합니다.", "이번 주에는 창조 세계의 아름다움 자체보다 그 모든 것을 지으신 예수님께 시선을 집중하는 것이 중요합니다. 해와 달과 별뿐 아니라 우리가 살아가는 세상과 우리 자신도 그분을 통해 지어진 존재입니다.", "아이들이 자신을 지으신 창조주께서 바로 성탄절에 우리가 기억하고 기뻐하는 예수님이시라는 사실을 발견하도록 도와주세요.", "<b>③ 예수님은 생명과 빛의 근원이십니다.</b>", "요한복음 1:4은 예수님 안에 생명이 있으며 그 생명이 사람들의 빛이라고 말씀합니다.", "예수님은 단순히 생명과 빛을 전달해 주시는 분이 아니라 생명과 빛의 근원이 되시는 분입니다. 여기에서 말하는 생명은 육체적으로 살아 있다는 의미를 넘어, 하나님과의 관계 안에서 누리는 참된 생명으로 이어집니다.", "또한 빛은 물리적인 밝음만을 의미하지 않습니다. 예수님은 죄로 어두워진 세상 가운데 하나님을 알게 하시고 참된 생명의 길을 보여주시는 분입니다.", "<b>④ 하나님께서 먼저 우리의 어둠 가운데 찾아오셨습니다.</b>", "5절에서 빛은 어둠과 멀리 떨어져 있지 않습니다. 빛은 어둠 가운데 비추고 있습니다.", "이 말씀을 성육신의 사건과 연결해 보면, 죄 가운데 있는 인간을 외면하지 않으시고 먼저 찾아오시는 하나님의 사랑과 은혜를 묵상할 수 있습니다.", "우리가 먼저 하나님께 나아갈 자격을 갖추었기 때문에 예수님이 오신 것이 아닙니다. 하나님께서 우리를 사랑하시기에 먼저 찾아오셨습니다.", "<b>⑤ 온 우주를 지으신 창조주께서 우리에게 오셨습니다.</b>", "이번 주 본문에는 예수님의 탄생이나 구유의 장면이 직접 등장하지 않습니다. 그러나 이어지는 요한복음 1:14은 말씀이 육신이 되어 우리 가운데 거하셨음을 선언합니다.", "1–5절에서 소개된 영원하신 하나님, 온 우주를 지으신 창조주, 생명과 빛의 근원이신 바로 그분께서 인간의 몸을 입고 우리에게 오신 것입니다.", "예수님께서 사람이 되셨다는 것은 하나님이기를 그만두셨다는 뜻이 아닙니다. 예수님은 참 하나님이시며 동시에 참 사람이십니다.", "이것이 이번 대강절 첫째 주에 아이들과 함께 발견하고자 하는 구유 너머의 영광입니다.", "<b>이번 주 묵상의 목표</b>", "아이들이 예수님에 관한 새로운 지식을 얻는 것에만 머무르지 않고, 온 우주를 지으신 위대하신 분께서 자신을 사랑하셔서 찾아오셨다는 사실을 깨닫기 원합니다.", "그 바른 앎이 놀라움과 경외, 감사와 신뢰, 그리고 예배로 이어지도록 안내해 주세요."]]], "verse": ["요한복음 1:3", "만물이 그로 말미암아 지은 바 되었으니 지은 것이 하나도 그가 없이는 된 것이 없느니라"], "closing": {"title": "한 주간의 묵상을 마무리하며", "body": ["<b>월요일</b> · 창조주의 위대하심과 성육신의 놀라움을 느낍니다.", "<b>화요일</b> · 예수님이 어떤 분이신지 말씀에서 발견합니다.", "<b>수요일</b> · 요한이 예수님을 이렇게 소개한 의도를 생각합니다.", "<b>목요일</b> · 생명과 빛으로 찾아오신 하나님의 마음을 발견합니다.", "<b>금요일</b> · 창조주이신 예수님께 감사와 예배로 응답합니다.", "이번 대강절에는 아이들과 함께 성탄절을 기다리면서 구유에 누우신 아기 예수님의 모습 너머에 계신 그분의 영광을 바라보기 원합니다.", "아이들이 성탄절을 선물과 즐거운 행사를 기다리는 날로만 기억하지 않고, 우리에게 오신 창조주를 기뻐하고 예배하는 날로 알아갈 수 있도록 부모님도 함께 묵상해 주세요.", "구유는 예수님의 존재가 시작된 곳이 아니라, 영원하신 하나님께서 사람의 몸을 입고 우리에게 오셨음을 기억하게 하는 자리입니다."], "keyTitle": "이번 주 핵심", "key": "온 우주를 지으신 창조주께서 우리를 사랑하시기에 작은 아기의 모습으로 찾아오셨다는 사실은 성탄의 놀라운 신비입니다."}}, "mon": {"day": "월요일", "name": "마음 열기", "sub": "말씀 속으로 들어가요!", "title": "요한복음 1:1–5", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "묵상 초점: 창조주의 위대하심과 성육신의 놀라움을 느끼기", "body": ["월요일에는 아이들이 자신의 감각과 상상력을 사용하여 창조 세계의 광대함을 느껴보도록 합니다. 아직 본문에 대한 신학적인 정답을 설명하기보다 아이들 안에 놀라움과 호기심이 생기도록 도와주세요.", "<b>1–2번 질문</b> 밤하늘을 바라보았던 경험이나 자연 속에서 놀라움을 느꼈던 경험을 함께 이야기해 보세요. 아이가 별이나 우주뿐 아니라 작은 꽃, 곤충, 동물 등을 선택하더라도 그 선택을 존중해 주세요.", "창조주의 위대하심은 광대한 우주뿐 아니라 작고 섬세한 창조물에서도 발견할 수 있습니다.", "그림을 잘 그리는 것이 활동의 목적은 아닙니다. 아이가 무엇을 놀랍게 느꼈으며 왜 그것을 선택했는지 이야기할 수 있도록 격려해 주세요.", "<b>3번 질문</b> 아직 존재하지 않았던 것들에 X 표시를 하는 활동입니다. 아이들은 모든 그림에 X 표시를 하면서 자신이 알고 있는 모든 것이 존재하지 않았던 때를 상상하게 됩니다.", "다만 창조 이전을 단순히 아무것도 없는 캄캄한 공간으로 설명하지 않도록 주의해 주세요. 우리가 알고 있는 물질과 공간, 시간 역시 창조 세계에 속하기 때문입니다.", "아이들이 창조 이전의 상태를 정확하게 상상하는 것은 불가능합니다. 따라서 ‘상상하기 어려워요’라는 답변도 충분히 의미 있는 반응입니다.", "이 활동의 목적은 창조 이전의 모습을 알아내는 것이 아니라, 모든 것이 존재하기 전에도 계셨던 분에 대한 궁금증을 갖게 하는 것입니다.", "<b>4번 질문</b> 온 우주를 지으신 창조주께서 작은 구유에 아기의 모습으로 누워 계신 장면을 상상하도록 합니다.", "아이가 어떤 감정을 표현하더라도 먼저 충분히 들어주세요. 놀랍거나 신기할 수도 있고, 이해하기 어렵거나 궁금할 수도 있습니다.", "부모님이 먼저 성육신의 의미를 자세히 설명하기보다 다음과 같이 아이의 생각을 확장해 주세요.", "• “그렇게 많은 별을 지으신 분이 작은 아기로 오셨다는 것이 어떤 느낌이 들어?”", "• “온 우주를 지으신 분이 왜 우리에게 아기의 모습으로 오셨을까?”", "월요일에는 이 질문에 대한 답을 모두 찾아야 하는 것이 아닙니다. 아이들 안에 생긴 놀라움과 궁금증이 이번 주 묵상의 출발점이 되도록 해 주세요."]}, "tue": {"day": "화요일", "name": "말씀 찾기", "sub": "말씀에 있는 그대로 찾아요", "title": "요한복음 1:1–5", "color": "#E1DBF8", "ink": "#4F4290", "focus": "묵상 초점: 본문을 통해 예수님의 정체성을 발견하기", "body": ["화요일에는 아이들이 이미 알고 있는 성경 지식이나 부모님의 설명에 의존하기보다, 본문에 기록된 말씀을 직접 읽고 답을 발견하도록 안내합니다.", "<b>1번 질문</b> 요한복음 1:1의 빈칸을 채우면서 말씀에 대해 기록된 세 가지 사실에 주목하도록 해 주세요.", "• 말씀은 태초에 계셨습니다.", "• 말씀은 하나님과 함께 계셨습니다.", "• 말씀은 하나님이셨습니다.", "여기에서 ‘말씀(The Word)’은 단순히 성경에 기록된 글이나 하나님께서 하신 말씀만을 의미하는 것이 아니라 예수 그리스도를 가리킵니다. 이는 이어지는 요한복음 1:14에서 더욱 분명해집니다.", "아이들이 ‘하나님과 함께 계셨다’는 부분만 기억하여 예수님을 하나님과 별개의 신으로 생각하지 않도록, ‘말씀은 곧 하나님이시니라’는 마지막 부분도 함께 읽어 주세요.", "<b>2번 질문</b> 정답은 세상이 만들어지기 전부터 예수님이 계셨다는 것입니다.", "아이들에게 예수님의 인간으로서의 탄생과 예수님의 영원한 존재를 구분하여 설명해 주세요.", "예수님은 베들레헴에서 아기로 태어나셨지만, 그때 처음 존재하게 되신 것은 아닙니다.", "또한 예수님께서 아주 오래전에 만들어지셨다는 의미가 아니라, 처음부터 영원히 계시는 분이라는 사실을 이해하도록 도와주세요.", "<b>3번 질문</b> 모든 그림에 동그라미를 하는 것이 정답입니다.", "특별히 사람의 그림에도 동그라미를 했는지 확인해 주세요. 아이들이 창조 세계를 자신과 무관한 것으로 생각하지 않도록 자신 역시 예수님을 통해 지어진 존재임을 발견하게 해 주세요.", "이후 3절을 다시 읽으면서 예수님 없이 지어진 것이 하나라도 있는지 확인하도록 합니다.", "<b>4번 질문</b> 정답은 T, T, F입니다.", "4–5절을 다시 읽으며 예수님 안에 생명이 있고, 그 생명이 사람들의 빛이며, 어둠이 그 빛을 이기지 못한다는 사실을 발견하도록 합니다.", "한국어 개역개정과 영어 ESV의 5절 표현이 다르기 때문에 아이들이 마지막 문항에서 혼란을 느낄 수 있습니다. 이 번역의 차이는 목요일 묵상에서 더욱 자세히 설명하도록 합니다.", "화요일에는 예수님이 어떤 분이신지 본문을 통해 분명하게 확인하는 데 집중해 주세요."]}, "wed": {"day": "수요일", "name": "숨은 이야기", "sub": "왜 그렇게 행동했을까요?", "title": "요한복음 1:1–5", "color": "#DCE7C6", "ink": "#44572A", "focus": "묵상 초점: 요한은 왜 예수님을 이렇게 소개했을까요?", "body": ["수요일에는 본문에 기록된 사실을 확인하는 것에서 나아가, 요한이 왜 이러한 방식으로 예수님을 소개하는지 생각해 봅니다.", "요한복음의 기록 목적은 독자들이 예수님이 그리스도이시며 하나님의 아들이심을 믿고 그 이름을 힘입어 생명을 얻도록 하는 데 있습니다(요 20:31).", "따라서 이번 수요일 묵상에서는 요한이 예수님의 정체성을 어떻게 드러내고 있는지에 주목하도록 해 주세요.", "<b>1번 질문</b> 마태복음과 누가복음은 예수님의 탄생과 관련된 이야기를 기록하지만, 요한복음은 ‘태초에’라는 말씀으로 시작합니다.", "요한복음 1:1의 시작은 창세기 1:1을 떠올리게 합니다. 요한은 예수님의 이야기를 창조 이전으로 거슬러 올라가 소개함으로써, 이 땅에 오신 예수님이 영원하신 분임을 보여줍니다.", "아이들에게 요한이 예수님의 탄생 이야기를 중요하지 않게 생각한 것이 아니라, 탄생하신 그분이 어떤 분이신지를 먼저 알려주고 있다는 사실을 설명해 주세요.", "<b>2번 질문</b> 예수님은 창조물이 아니라 창조주이십니다.", "아이들이 ‘창조주’라는 단어의 의미를 어려워한다면, 모든 것을 지으신 분과 그분에 의해 만들어진 존재의 차이를 설명해 주세요.", "이후 요한이 왜 우리에게 이 사실을 알려주고 싶었는지 생각하도록 합니다.", "예상 답변:", "• 예수님이 하나님이심을 알려주기 위해서예요.", "• 예수님이 만들어진 분이 아니라 모든 것을 지으신 분이라는 것을 알려주기 위해서예요.", "• 예수님이 얼마나 위대하신 분인지 알게 하기 위해서예요.", "요한의 의도를 생각하는 질문이므로 단순히 ‘예수님이 모든 것을 지으셨어요’라는 사실 확인에서 멈추지 않고, 우리가 그 사실을 알아야 하는 이유까지 생각하도록 도와주세요.", "<b>3번 질문</b> 요한이 예수님을 빛으로 표현한 것은 예수님이 별이나 태양처럼 물리적으로 빛나는 분이라는 의미가 아닙니다.", "빛이 어둠 속에서 길을 보여주듯이, 예수님은 우리가 하나님을 알고 참된 생명을 얻도록 하시는 분입니다.", "다만 예수님을 단순히 바른 행동을 가르쳐 주시는 선생님 정도로 이해하지 않도록 주의해 주세요. 예수님 자신이 생명과 빛의 근원이시라는 것이 중요합니다.", "<b>4번 질문</b> 구유에 누우신 아기 예수님이 어떤 분이신지 아이들이 자신의 말로 문장을 완성하도록 합니다.", "예상 답변:", "• 온 우주를 지으신 창조주이세요.", "• 영원하신 하나님이세요.", "• 생명과 빛의 근원이세요.", "• 모든 것을 지으신 위대하신 분이에요.", "이 질문은 하나의 정답만을 요구하지 않습니다. 아이가 본문에서 발견한 예수님의 정체성을 표현하도록 격려해 주세요.", "수요일 묵상을 통해 아이들이 구유에 누우신 예수님을 바라보는 시선이 달라지기를 기대합니다."]}, "thu": {"day": "목요일", "name": "하나님 마음", "sub": "하나님의 마음을 알아가요!", "title": "요한복음 1:4–5", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "묵상 초점: 생명과 빛으로 우리에게 찾아오신 하나님의 마음 발견하기", "body": ["목요일에는 예수님이 얼마나 위대하신 분인지 알아가는 것에서 한 걸음 더 나아가, 그렇게 위대하신 분께서 우리에게 오셨다는 사실 속에서 하나님의 마음을 발견하도록 합니다.", "<b>1번 질문</b> 4절의 빈칸을 채우면서 생명과 빛의 관계에 주목해 주세요.", "말씀은 예수님께서 생명과 빛을 가지고 계신다는 사실뿐 아니라, 예수님 안에 있는 생명이 사람들의 빛이라고 말씀합니다.", "예수님을 떠나서는 우리가 참된 생명을 누릴 수 없으며, 그분을 통해 하나님을 알고 살아갈 수 있다는 의미를 아이들의 눈높이에 맞게 설명해 주세요.", "<b>2번 질문</b> 본문에서 말하는 어둠은 단순히 불이 꺼진 방이나 어두운 밤하늘을 의미하지 않습니다.", "요한복음에서 어둠은 하나님을 알지 못하고 죄 가운데 살아가며 하나님의 진리를 받아들이지 않는 영적인 상태와 연결됩니다.", "어두운 방에서 길을 찾기 어려웠던 경험을 예로 들어 설명해도 좋습니다. 그러나 어둠을 단순히 무서운 감정이나 슬픈 상황과 동일시하지 않도록 주의해 주세요.", "아이가 두렵거나 슬픈 감정을 느끼는 것 자체가 죄라는 의미는 아닙니다.", "<b>3번 질문</b> 5절에서 빛이 무엇을 하고 있는지 주목하도록 해 주세요.", "빛이 어둠을 피해 멀리 있는 것이 아니라, 어둠 가운데 비추고 있습니다.", "이 모습을 성탄의 사건과 연결하여 하나님께서 죄 가운데 있는 우리를 외면하지 않으시고 먼저 찾아오셨다는 사실을 설명해 주세요.", "하나님은 우리가 스스로 죄의 문제를 해결한 후에 그분께 나아오기를 기다리신 것이 아닙니다. 예수님을 통해 우리에게 생명과 빛을 주시기 위해 먼저 찾아오셨습니다.", "이것은 하나님의 은혜를 발견할 수 있는 중요한 부분입니다.", "<b>4번 질문</b> 앞선 질문에서 발견한 내용을 바탕으로, 우리를 향한 하나님의 마음을 아이들이 표현하도록 합니다.", "묵상노트에 제공된 예문을 참고해도 좋지만, 반드시 예문과 동일한 답을 해야 하는 것은 아닙니다.", "아이가 ‘하나님은 우리를 사랑하세요’라고 답한다면, 그 사랑이 이번 본문에서 어떻게 나타나는지를 한 번 더 질문해 주세요.", "“하나님께서 우리를 사랑하신다는 것을 오늘 말씀의 어떤 부분에서 발견했니?”", "아이들이 하나님의 사랑을 막연하게 이해하는 것이 아니라, 어둠 가운데 비추는 빛과 우리에게 오신 예수님을 통해 구체적으로 발견하도록 도와주세요."], "insight": ["영어와 한국어 성경의 표현에는 차이가 있습니다.", "<b>John 1:5 (ESV)</b>", "The light shines in the darkness, and the darkness has not overcome it.", "<b>요한복음 1:5 (개역개정)</b>", "빛이 어둠에 비치되 어둠이 깨닫지 못하더라.", "여기에서 사용된 헬라어 동사 <i>καταλαμβάνω(katalambanō)</i>는 문맥에 따라 붙잡다, 이해하다, 이기다 등의 의미를 가질 수 있습니다.", "ESV는 어둠이 빛을 이기지 못했다는 의미를 강조하고, 개역개정은 어둠이 빛을 깨닫지 못했다는 의미로 번역합니다.", "두 번역은 요한복음 전체의 메시지와 연결하여 이해할 수 있습니다. 죄로 어두워진 세상은 예수님을 바르게 알아보지 못하고 거부하지만, 그 어둠이 예수님의 빛을 이길 수는 없습니다.", "아이들에게는 번역의 차이를 복잡하게 설명하기보다 두 가지 사실을 함께 전달해 주세요.", "• 어두운 세상은 참된 빛이신 예수님을 알아보지 못했습니다.", "• 그러나 어떤 어둠도 예수님의 빛을 이길 수 없습니다.", "이것이 우리가 예수님 안에서 소망을 가질 수 있는 이유입니다."]}, "fri": {"day": "금요일", "name": "내 삶으로", "sub": "나는 어떻게 살아야 할까요?", "title": "요한복음 1:1–5", "color": "#FBEBB8", "ink": "#6E5410", "focus": "묵상 초점: 창조주이신 예수님께 감사와 예배로 응답하기", "body": ["금요일에는 이번 주 동안 발견한 말씀을 돌아보고, 예수님이 어떤 분이신지에 대한 바른 이해가 우리의 마음과 삶에 어떤 변화를 가져올 수 있는지 생각합니다.", "이번 주 적용은 단순히 착한 행동을 실천하는 것이 아니라, 우리에게 오신 창조주를 기억하며 그분을 사랑하고 예배하는 삶으로 이어지는 데 목적이 있습니다.", "<b>1번 질문</b> 이번 주 동안 발견한 예수님의 정체성을 정리하는 복수 선택형 질문입니다.", "네 번째 선택지인 ‘예수님은 아기로 태어나셨을 때 처음 존재하셨어요’를 제외한 모든 문장이 맞습니다.", "아이가 선택을 마친 후에는 왜 네 번째 문장이 맞지 않는지 자신의 말로 설명할 수 있도록 해 주세요.", "이를 통해 단순히 정답을 기억하고 있는지 확인하는 것을 넘어, 예수님의 영원성과 성육신의 의미를 어떻게 이해하고 있는지 살펴볼 수 있습니다.", "<b>2번 질문</b> 이 질문에는 정해진 정답이 없습니다.", "아이들이 창조주이신 예수님께 어떤 마음으로 응답하고 싶은지 생각하도록 합니다.", "예배하고 싶은 마음, 감사하고 싶은 마음, 믿고 의지하고 싶은 마음, 말씀을 따르고 싶은 마음은 모두 하나님의 사랑에 대한 응답입니다.", "특별히 복음의 순서가 바뀌지 않도록 주의해 주세요.", "우리가 하나님을 사랑하고 말씀에 순종하기 때문에 예수님께서 우리에게 오신 것이 아닙니다. 예수님께서 먼저 우리를 사랑하시고 찾아오셨기 때문에 우리가 감사와 사랑으로 응답하는 것입니다.", "<b>3번 질문</b> 성탄절을 기다리는 시간 동안 이번 주에 배운 말씀을 구체적으로 실천하도록 안내해 주세요.", "아이가 선택한 실천이 실제 생활 속에서 이루어질 수 있도록 함께 방법을 생각해 보면 좋습니다.", "예를 들어, 창조 세계를 바라보며 감사하기로 했다면 함께 산책하거나 밤하늘을 바라보며 감사 기도를 드릴 수 있습니다.", "말씀을 읽고 기도하기로 했다면 부모님과 함께 하루 중 짧은 시간을 정해 실천할 수 있습니다.", "예수님이 어떤 분이신지 다른 사람에게 알려주기로 했다면 이번 주에 발견한 내용을 가족에게 자신의 말로 이야기해 보도록 격려해 주세요.", "실천 여부를 점검하는 것보다 아이가 예수님을 기억하며 기쁨으로 응답하는 과정에 관심을 가져 주세요."]}};
var PG37_EN={"week": {"chip": "This Week at a Glance", "title": "Jesus Made All Things", "sub": "John — More Than a Baby · Advent Week 1", "period": "Nov 29 – Dec 5, 2026 · Devotional Guide for Parents", "color": "#DDE3F6", "ink": "#3C4A8A", "desc": "This week’s main message and theme", "ref": "John 1:1–5", "refs": [["Passage", "John 1:1–5"], ["Memory verse", "John 1:3"]], "parts": [["Understanding This Week’s Devotion", ["<b>Discovering the Glory Beyond the Manger</b>", "This week, we begin our four-week Advent devotional series, “More Than a Baby.” Throughout this season, we will look beyond the manger and discover the true identity and glory of Jesus, who came into our world as a little baby.", "When we think about Christmas, we often picture baby Jesus lying in a manger in Bethlehem. However, the Gospel of John does not begin with the birth of Jesus in Bethlehem. Instead, John takes us back to the beginning, before anything was created.", "Before we consider the birth of Jesus, John invites us to discover who Jesus truly is.", "<b>Key Theological Truths for This Week</b>", "<b>① Jesus is the eternal God.</b>", "Jesus did not begin to exist when He was born in Bethlehem. He was already with God in the beginning, and the Word was God.", "John 1:1 reveals both the distinction between God the Father and God the Son and their shared divine nature. The Word was with God, and the Word was God.", "Help children understand that Jesus is not a special being created by God or someone less divine than God. Jesus is the eternal Son of God.", "<b>② Jesus is the Creator, not a created being.</b>", "John 1:3 declares that all things were made through Jesus and that nothing was made without Him.", "This week's devotion is not simply about appreciating the beauty of creation. Its primary purpose is to direct children's attention toward Jesus, the One through whom all things were created.", "The sun, moon, stars, earth, and everything around us were made through Him. We, too, are part of His creation.", "Help children discover that the Creator who made them is the very same Jesus whose birth we celebrate at Christmas.", "<b>③ Jesus is the source of life and light.</b>", "John 1:4 teaches that in Jesus was life, and that life was the light of men.", "Jesus does not simply give us life and light. He is their very source. The life described in John's Gospel goes beyond physical existence and points toward the true life we receive through our relationship with God.", "Similarly, light is more than physical brightness. Jesus shines into a world darkened by sin, revealing God to us and bringing us into true life.", "<b>④ God came into our darkness first.</b>", "In verse 5, the light does not remain far away from the darkness. Instead, it shines into the darkness.", "When we connect this image with the incarnation of Jesus, we discover God's gracious initiative. God did not abandon humanity in sin but came to us.", "Jesus did not come because we had first made ourselves worthy of Him. He came because God loves us.", "<b>⑤ The Creator of the whole universe came to us.</b>", "Although John 1:1–5 does not directly describe the birth of Jesus or the manger, John 1:14 goes on to declare that the Word became flesh and dwelt among us.", "The eternal God, the Creator of the universe, and the source of life and light came into our world as a human being.", "Jesus did not stop being God when He became human. He is fully God and fully human.", "This is the glory beyond the manger that we want our children to discover during this first week of Advent.", "<b>Our Devotional Goal</b>", "Our goal is not simply for children to gain more knowledge about Jesus.", "We want them to discover that the wonderful and mighty Creator of the entire universe loves them and came to them.", "May this understanding lead them to wonder, reverence, gratitude, trust, and worship."]]], "verse": ["John 1:3", "All things were made through him, and without him was not any thing made that was made."], "closing": {"title": "Bringing This Week’s Devotion Together", "body": ["<b>Monday</b> · Experience the greatness of the Creator and the wonder of His incarnation.", "<b>Tuesday</b> · Discover who Jesus is through Scripture.", "<b>Wednesday</b> · Understand why John introduces Jesus in this way.", "<b>Thursday</b> · Discover God's heart as He comes to us with life and light.", "<b>Friday</b> · Respond to our Creator with gratitude and worship.", "During this Advent season, we invite our children to look beyond the familiar image of the baby in the manger and discover the glory of Jesus.", "As we prepare for Christmas together, may our children discover that Christmas is more than a time for gifts, decorations, and joyful celebrations. It is a time to remember, rejoice in, and worship our Creator who came to us.", "The manger does not mark the beginning of Jesus' existence. It reminds us that the eternal Son of God became human and came to dwell among us."], "keyTitle": "Key message", "key": "The Creator of the whole universe came into our world as a little baby because He loves us. This is the wonderful mystery of Christmas."}}, "mon": {"day": "Monday", "name": "Open Hearts", "sub": "Feel the Story!", "title": "John 1:1–5", "color": "#F6D6D1", "ink": "#7A3A35", "focus": "Focus: Experiencing the wonder of creation and the incarnation", "body": ["Monday invites children to use their senses and imagination to experience the greatness and beauty of creation.", "Rather than immediately explaining all the theological truths of the passage, allow children to experience wonder and develop their own curiosity.", "<b>Questions 1–2</b> Invite your child to remember looking at the night sky or experiencing something wonderful in nature.", "Your child may choose to draw stars, planets, animals, flowers, insects, or something very small. Respect their choices. The greatness of the Creator can be seen in both the vastness of the universe and the delicate details of creation.", "The purpose of the drawing activity is not to create a beautiful picture. Encourage your child to explain what amazes them and why they chose to draw it.", "<b>Question 3</b> Children are asked to cross out everything that did not exist before creation.", "As they cross out every picture, encourage them to imagine a time when none of these familiar things existed.", "Be careful not to describe the time before creation simply as an empty, dark space. Matter, space, and time as we know them belong to the created order.", "It is impossible for us to fully imagine what existed before creation. Therefore, a response such as “It's hard to imagine” is perfectly appropriate.", "The purpose of this activity is not to discover exactly what the universe was like before creation. It is to awaken curiosity about the One who existed before all things.", "<b>Question 4</b> Invite your child to imagine the Creator of the whole universe lying in a small manger as a baby.", "Listen carefully to their feelings. They may feel amazed, curious, confused, or surprised.", "Instead of immediately explaining the entire meaning of the incarnation, encourage them to think further.", "You might ask:", "• “How does it make you feel to know that the One who made all the stars came as a little baby?”", "• “Why do you think the Creator of the whole universe came to us as a baby?”", "Children do not need to discover every answer on Monday. Let their wonder and curiosity become the starting point for this week's devotion."]}, "tue": {"day": "Tuesday", "name": "Find the Word", "sub": "Explore the Word.", "title": "John 1:1–5", "color": "#E1DBF8", "ink": "#4F4290", "focus": "Focus: Discovering the identity of Jesus through Scripture", "body": ["On Tuesday, encourage children to return to the Bible passage and discover its truths for themselves rather than relying only on what they already know or what their parents tell them.", "<b>Question 1</b> As children fill in the blanks from John 1:1, help them notice three important truths:", "• The Word existed in the beginning.", "• The Word was with God.", "• The Word was God.", "Explain that “the Word” in this passage refers to Jesus Christ. It does not simply refer to written words or something spoken by God. This becomes clearer in John 1:14.", "Make sure children notice both that the Word was with God and that the Word was God. Jesus is not a separate god or a lesser divine being.", "<b>Question 2</b> The correct answer is that Jesus was already there before creation.", "Help children distinguish between Jesus' human birth and His eternal existence.", "Jesus was born as a baby in Bethlehem, but that was not the beginning of His existence.", "Jesus was not created a very long time ago. He has always existed.", "<b>Question 3</b> Children should circle every picture.", "Pay special attention to the picture of people. Help your child understand that creation is not something separate from them. They, too, were made through Jesus.", "Return to verse 3 and encourage your child to discover whether anything was made without Him.", "<b>Question 4</b> The correct answers are True, True, and False.", "Read verses 4–5 again and help your child discover that life is found in Jesus, that this life is the light of people, and that darkness has not overcome the light.", "Children reading both the Korean and English translations may notice different wording in verse 5. Further guidance on this translation difference is provided in Thursday's parent guide.", "Tuesday's main purpose is to establish a clear understanding of who Jesus is through the words of Scripture."]}, "wed": {"day": "Wednesday", "name": "Hidden Story", "sub": "Why Did They Act That Way?", "title": "John 1:1–5", "color": "#DCE7C6", "ink": "#44572A", "focus": "Focus: Understanding why John introduces Jesus in this way", "body": ["On Wednesday, children move beyond identifying facts in the passage and begin considering why John presents Jesus in this particular way.", "John explains the purpose of his Gospel in John 20:31: that readers may believe that Jesus is the Christ, the Son of God, and have life in His name.", "With this purpose in mind, help children discover what John wants us to understand about Jesus.", "<b>Question 1</b> Matthew and Luke include accounts connected to the birth of Jesus. John, however, begins his Gospel with the words “In the beginning.”", "The opening words of John also remind us of Genesis 1:1.", "By taking us back to the beginning, John reveals that Jesus existed before creation.", "Explain that John is not suggesting that the birth of Jesus is unimportant. Rather, he wants us to understand the identity of the One who was born.", "<b>Question 2</b> Jesus is the Creator, not a created being.", "If your child has difficulty understanding the word “Creator,” explain the difference between the One who makes everything and the things that are made.", "Then encourage your child to consider why John wants us to know this truth.", "Possible answers include:", "• John wants us to know that Jesus is God.", "• John wants us to know that Jesus was not created but made all things.", "• John wants us to understand how great and wonderful Jesus is.", "Since Wednesday focuses on the purpose behind the passage, encourage children to think beyond the factual statement that Jesus made everything. Help them consider why knowing this truth matters.", "<b>Question 3</b> John describes Jesus as light, not because Jesus physically shines like the sun or stars.", "Just as light allows us to see in the darkness, Jesus reveals God to us and brings us into true life.", "However, avoid presenting Jesus merely as a teacher who shows us how to behave properly. Jesus Himself is the source of life and light.", "<b>Question 4</b> Encourage your child to complete the sentence about the baby in the manger using their own words.", "Possible answers include:", "• The Creator of the whole universe.", "• The eternal God.", "• The source of life and light.", "• The mighty One who made all things.", "There is more than one appropriate answer. Encourage children to express what they have discovered about Jesus through Scripture.", "Our hope is that, through Wednesday's devotion, children will begin to see the baby in the manger in a new and deeper way."]}, "thu": {"day": "Thursday", "name": "God's Heart", "sub": "Getting to Know God's Heart!", "title": "John 1:4–5", "color": "#FBE3D2", "ink": "#8A4A22", "focus": "Focus: Discovering God's heart as He comes to us with life and light", "body": ["On Thursday, we move from discovering the greatness of Jesus to considering what His coming reveals about God's heart toward us.", "<b>Question 1</b> As children complete the blanks in verse 4, help them notice the relationship between life and light.", "Scripture teaches not only that life is found in Jesus but also that this life is the light of men.", "Help children understand that true life is found in Jesus and that through Him we can know God and live in relationship with Him.", "<b>Question 2</b> The darkness described in this passage is more than a room without lights or a dark night sky.", "In John's Gospel, darkness is associated with sin, separation from God, and the rejection of God's truth.", "You may use the experience of trying to find one's way through a dark room as an illustration. However, be careful not to equate spiritual darkness simply with fear, sadness, or difficult circumstances.", "Feeling afraid or sad does not mean that a child has sinned.", "<b>Question 3</b> Invite your child to notice what the light does in verse 5.", "The light does not stay away from the darkness. It shines into the darkness.", "Connect this image with the coming of Jesus. God did not abandon us in our sin or wait until we had solved the problem of sin ourselves.", "Instead, He came to us through Jesus to bring us life and light.", "This is an important opportunity for children to discover God's grace and His initiative in coming to us.", "<b>Question 4</b> Encourage children to express what they have discovered about God's heart through the previous questions.", "They may use the examples provided in their devotional notebook or express their thoughts in their own words.", "If your child responds, “God loves us,” encourage them to think more specifically about how God's love is revealed in this passage.", "You might ask:", "“Where did you discover God's love in today's Bible passage?”", "Help children connect God's love with the light shining into the darkness and the Creator coming into our world."], "insight": ["The English ESV and Korean Revised Version express the final part of John 1:5 differently.", "<b>John 1:5 (ESV)</b>", "The light shines in the darkness, and the darkness has not overcome it.", "<b>John 1:5 (Korean Revised Version)</b>", "빛이 어둠에 비치되 어둠이 깨닫지 못하더라.", "The Greek verb katalambanō can carry meanings such as grasping, understanding, or overcoming, depending on its context.", "The ESV emphasizes that darkness has not overcome the light, while the Korean Revised Version emphasizes that darkness has not understood or recognized it.", "Both ideas can be understood within the broader message of John's Gospel. Although the world darkened by sin fails to recognize and receive Jesus, darkness cannot overcome His light.", "Rather than giving children a complicated explanation of the Greek vocabulary, help them understand these two truths:", "• The darkened world failed to recognize Jesus as the true light.", "• No darkness can overcome the light of Jesus.", "This is one of the reasons we can have hope in Jesus."]}, "fri": {"day": "Friday", "name": "Into My Life", "sub": "How Should I Live?", "title": "John 1:1–5", "color": "#FBEBB8", "ink": "#6E5410", "focus": "Focus: Responding to our Creator with gratitude and worship", "body": ["On Friday, encourage children to remember what they have discovered throughout the week and consider how their understanding of Jesus can shape their hearts and daily lives.", "The purpose of application is not simply to encourage good behavior. It is to help children remember, love, trust, and worship the Creator who came to us.", "<b>Question 1</b> This multiple-selection question reviews the truths children have discovered throughout the week.", "All statements are correct except the fourth statement:", "“Jesus began to exist when He was born.”", "After your child completes the activity, encourage them to explain in their own words why this statement is incorrect.", "This provides an opportunity to discover how well your child understands the eternal existence of Jesus and the meaning of His human birth.", "<b>Question 2</b> There is no single correct answer to this question.", "Encourage your child to consider how they would like to respond to Jesus.", "Worshiping Jesus, thanking Him, trusting Him, and following His words are all meaningful responses to His love.", "Be careful to preserve the order of the Gospel.", "Jesus did not come because we first loved Him or obeyed His words. We respond with love, gratitude, and obedience because Jesus loved us and came to us first.", "Our response flows from His grace.", "<b>Question 3</b> Help your child choose a practical way to remember Jesus during Advent.", "Discuss how their chosen activity can become part of everyday life.", "For example, if your child chooses to thank Jesus for His beautiful creation, you might take a walk together or look at the night sky and offer a prayer of thanksgiving.", "If your child chooses to read Scripture and pray, consider setting aside a few minutes each day to do this together.", "If your child chooses to tell someone who Jesus truly is, invite them to share what they have discovered this week with another family member.", "Rather than focusing only on whether your child completes the activity, pay attention to the process of remembering Jesus and responding to Him with joy."]}};
var BOOK37={id:'jhn-1-1-5',no:37,ch:1,book:['요한복음','John'],title:'모든 것을 지으신 예수님',ref:'요한복음 1:1-5',verses:VERSES37,art:'madeAll'};
var MEM37={"id": "jhn-1-3", "vi": 2, "ko": ["만물이 그로 말미암아 지은 바 되었으니", "지은 것이 하나도", "그가 없이는", "된 것이 없느니라"], "en": ["All things were made through him,", "and without him", "was not any thing made", "that was made."]};
var PACK37={no:37,start:new Date(2026,10,30),code:'jhn',lab:['12월 1주','Dec Week 1'],
 title:'모든 것을 지으신 예수님',titleEn:'Jesus Made All Things',
 ref:'요한복음 1:1-5',refEn:'John 1:1–5',
 memRef:'요한복음 1:3',memRefEn:'John 1:3',
 mem:"만물이 그로 말미암아 지은 바 되었으니 지은 것이 하나도 그가 없이는 된 것이 없느니라",memEn:"All things were made through him, and without him was not any thing made that was made.",
 verses:VERSES37,lessons:LESSONS37,lessonsEn:LESSONS37_EN,pg:PG37,pgEn:PG37_EN,book:BOOK37,memo:MEM37,bible:BIBLE37};
var WEEKS=[PACK31,PACK32,PACK33,PACK34,PACK35,PACK36,PACK37];
var CUR=PACK31;
function packFor(d){var m=mondayOf(d).getTime(),p=WEEKS[0];WEEKS.forEach(function(x){if(x.start.getTime()<=m)p=x;});return p;}
function packAt(d){var k=dkey(mondayOf(d));for(var i=0;i<WEEKS.length;i++)if(dkey(WEEKS[i].start)===k)return WEEKS[i];return null;}
function usePack(P){CUR=P;VERSES=P.verses;LESSONS=P.lessons;LESSONS_EN=P.lessonsEn;PG=P.pg;PG_EN=P.pgEn;BOOK=P.book;MEM=P.memo;}
function pk(k){return isEn()?CUR[k+'En']:CUR[k];}

/* ---------- looking at another week (Home: ‹ 지난 주 · 다음 주 ›) ----------
   ui.wkOff = 0 this week, -1 last week, +1 next week (preview). Everything week-based (day cards, storybook, thank-you
   notes, memory practice, parent guide) follows it; it goes back to this week whenever the app is opened again. */
function viewDate(){var d=today();if(ui&&ui.wkOff)d.setDate(d.getDate()+7*ui.wkOff);return d;}
/* ---- days open on their own date ----
   A day's QT, memory practice and thank-you note open on that day (past days stay open any time).
   Admin accounts (node server/admin.js make-admin <name>) can turn on a preview of days that haven't come yet and of
   next week's lesson. In the claude.ai demo there are no accounts, so anyone can switch the preview on in Profile. */
var ADMIN_PV_KEY='iamkids.adminPreview',ADMIN_PV=null;
function lockI(n,c){return ico('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',n||14,c||'#8C7F75',2.6);}
function isAdminUser(){return typeof Cloud==='undefined'?true:!!(Cloud.user()&&Cloud.user().admin);}
function adminPreview(){if(!isAdminUser())return false;if(ADMIN_PV===null){var v=null;try{v=localStorage.getItem(ADMIN_PV_KEY);}catch(e){}ADMIN_PV=v==='1'?true:v==='0'?false:typeof Cloud!=='undefined';}return ADMIN_PV;}
function dayOpen(d){return d.getTime()<=today().getTime()||adminPreview();}
function memDayOpen(c,d){return adminPreview()||keyDate(memKey(c,d))<=today();}
function adminCard(){
 if(!isAdminUser())return '';var on=adminPreview(),demo=typeof Cloud==='undefined';
 return '<div class="card stack" id="admincard" style="gap:10px"><div class="between" style="align-items:center"><div class="disp" style="font-size:19px">'+t('관리자 미리 보기')+'</div><span class="chip" style="background:'+(on?'#DCE7C6':'#F3F0EA')+';color:'+(on?'#44572A':'#75685F')+'">'+(on?t('켜짐'):t('꺼짐'))+'</span></div>'+
 '<div style="font-size:13px;line-height:1.6;color:#5E514A">'+(demo?t('시연판에서는 누구나 켤 수 있어요. 켜면 관리자처럼 아직 오지 않은 날과 다음 주 교재를 미리 볼 수 있어요.'):t('관리자 계정이에요. 켜면 아직 오지 않은 날과 다음 주 교재를 미리 볼 수 있어요.'))+' '+t('아이들 화면에서는 그날이 되어야 열려요.')+'</div>'+
 '<button type="button" class="btn '+(on?'ghostbtn':'dark')+'" data-a="adminPv" aria-pressed="'+on+'" style="height:48px;font-size:16px">'+(on?t('미리 보기 끄기 (아이 화면으로 보기)'):t('미리 보기 켜기'))+'</button></div>';
}
Object.assign(EN,{'암송 연습 완료! 이제 ‘오늘 묵상 완료!’를 눌러요':'Memory practice done! Now tap “Finish today’s QT!”','암송 연습 완료! 남은 문제를 풀고 묵상을 마쳐요':'Memory practice done! Finish the other questions to complete today.'});
Object.assign(EN,{'아직 오늘의 암송 연습을 안 했어요':"You haven't done today's memory practice yet",'암송까지 마치고 묵상을 완료해 볼까요?':"Shall we practise the memory verse, then finish today's QT?",'암송 연습하러 가기':'Go to memory practice','오늘은 암송 없이 완료할게요':'Finish without it today',
 '다 풀었어요! 이제 ‘오늘 묵상 완료!’를 눌러요':'All done! Now tap “Finish today’s QT!”','다 풀었어요! 이제 오늘의 암송 연습을 해요':"All done! Now do today's memory practice",'마지막 단계':'Last step'});
var LOCK_ACTIONS={
 adminPv:function(){if(!isAdminUser())return;ADMIN_PV=!adminPreview();try{localStorage.setItem(ADMIN_PV_KEY,ADMIN_PV?'1':'0');}catch(e){}if(!ADMIN_PV&&ui.wkOff>0)ui.wkOff=0;keepRender();toast(ADMIN_PV?t('미리 보기를 켰어요'):t('미리 보기를 껐어요'));}
};
Object.assign(EN,{'관리자 미리 보기':'Admin preview','켜짐':'On','꺼짐':'Off',
 '시연판에서는 누구나 켤 수 있어요. 켜면 관리자처럼 아직 오지 않은 날과 다음 주 교재를 미리 볼 수 있어요.':"In the demo anyone can turn this on. Like an admin, you can then preview days that haven't come yet and next week's lesson.",
 '관리자 계정이에요. 켜면 아직 오지 않은 날과 다음 주 교재를 미리 볼 수 있어요.':"This is an admin account. Turn this on to preview days that haven't come yet and next week's lesson.",
 '아이들 화면에서는 그날이 되어야 열려요.':"For children, each day opens on that day.",
 '미리 보기 끄기 (아이 화면으로 보기)':"Turn preview off (see the child's view)",'미리 보기 켜기':'Turn preview on',
 '미리 보기를 켰어요':'Preview is on','미리 보기를 껐어요':'Preview is off',
 '관리자 미리 보기 · 이번 주 다른 요일의 큐티 열어 보기':"Admin preview · open another day's QT from this week",
 '아직 오지 않은 날이에요 · 그날 쓸 수 있어요':"This day hasn't come yet · you can write it that day",
 '{d}, 그날 열려요':'{d}, opens that day'});

function wkOk(o){if(o>1)return false;if(o===0)return true;if(o>0&&!adminPreview())return false;var d=today();d.setDate(d.getDate()+7*o);return !!packAt(d);}
var MON_AB=['Jan.','Feb.','Mar.','Apr.','May','June','July','Aug.','Sept.','Oct.','Nov.','Dec.'];
function wkLabel(P){P=P||CUR;if(P.lab)return isEn()?P.lab[1]:P.lab[0];var d=P.start,n=Math.ceil(d.getDate()/7);return isEn()?MON_AB[d.getMonth()]+' Week '+n:(d.getMonth()+1)+'월 '+n+'주';}
function wkWord(o){o=o===undefined?(ui.wkOff||0):o;return isEn()?(o<0?'Last Week':o>0?'Next Week':'This Week'):(o<0?'지난 주':o>0?'다음 주':'이번 주');}
function wkTxt(k){var w=wkWord();if(isEn())return {bible:w+"'s Bible Reading",word:w+"'s Bible",mem:w+"'s Memory Verse",memShort:'Memory Verse',go:'Read '+w.toLowerCase()+"'s Bible"}[k];return {bible:w+' 성경 읽기',word:w+' 말씀',mem:w+' 암송 구절',memShort:w+' 암송',go:w+' 말씀 읽으러 가기'}[k];}
function wkLab(o){var d=today();d.setDate(d.getDate()+7*o);return wkLabel(packFor(d));}
function wkLabFull(o){return wkLab(o)+' · '+wkWord(o);}
function wkSwitch(){
 var o=ui.wkOff||0,pv=wkOk(o-1),nx=wkOk(o+1);if(!pv&&!nx&&!o)return '';
 return '<div class="wksw'+(o?' away':'')+'" role="group" aria-label="'+t('주간 선택')+'">'+
  (pv?'<button type="button" class="wkb" data-a="wkGo" data-v="-1" aria-label="'+t('{w} 묵상 보기',{w:wkLabFull(o-1)})+'">'+back()+'<span>'+wkLab(o-1)+'</span></button>':'<span></span>')+
  '<b class="wkcur" aria-label="'+wkLabFull(o)+'">'+wkLab(o)+'</b>'+
  (nx?'<button type="button" class="wkb nx" data-a="wkGo" data-v="1" aria-label="'+(o+1>0?t('{w} 미리 보기',{w:wkLabFull(o+1)}):t('{w} 묵상 보기',{w:wkLabFull(o+1)}))+'"><span>'+wkLab(o+1)+'</span>'+fwd()+'</button>':'<span></span>')+
 '</div>';
}
function wkBackChip(){return ui.wkOff?'<button type="button" class="chip wkback" data-a="wkGo" data-v="0">'+t('이번 주로 돌아가기')+fwd()+'</button>':'';}
function wkThanksBar(){return ui.wkOff?'<div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip" style="background:#FFFFFF;color:#75685F">'+wkLabel()+' · '+wkWord()+' · '+weekRange(week())+'</span>'+wkBackChip()+'</div>':'';}
function bkQuizDate(){var d=viewDate(),w=d.getDay();if(w===0)d.setDate(d.getDate()-2);else if(w===6)d.setDate(d.getDate()-1);return d;}
var WK_ACTIONS={
 wkGo:function(v){var o=v==='0'?0:(ui.wkOff||0)+(+v);if(!wkOk(o))return;ui.wkOff=o;stopTTS();ui.bk={open:false,p:1};ui.mem=null;var sw=document.querySelector('.wksw'),y0=sw?sw.getBoundingClientRect().top:null;render();var sw2=document.querySelector('.wksw');if(y0!==null&&sw2)window.scrollBy(0,sw2.getBoundingClientRect().top-y0);},
 bkQuiz:function(){if(!ui.wkOff){go('quiz');return;}A.lesson(dkey(bkQuizDate()));},
 qhand:function(v){/*the question stays on screen while writing*/
  var i=+v,k=ansKey(i),d=qDay(),L=lessonL(lessonCode()),q=L.qs[i];if(!q)return;if(!S.qink)S.qink={};
  Ink.open('q-'+k,{label:t('손글씨로 쓰기'),closeLabel:t('닫고 묵상으로 돌아가기'),hint:q.q,ask:qAskHtml(q),
   chip:'<span class="chip" style="background:'+L.color+';color:'+L.ink+'">'+dayFull(d.getDay())+' · '+md(d)+'</span><span class="disp ink-title">'+t('손글씨로 쓰기')+'</span>',
   get:function(){return S.qink[k];},
   set:function(s){if(s.length)S.qink[k]=s;else delete S.qink[k];},
   onSave:function(){toast(t('손글씨 답을 저장했어요'));afterQuiz();}});
 },
 qdraw:function(v){
  var i=+v,k=ansKey(i),d=qDay(),L=lessonL(lessonCode()),q=L.qs[i];if(!q)return;if(!S.qink)S.qink={};
  Ink.open('q-'+k,{plain:true,label:t('그림 그리기'),closeLabel:t('닫고 묵상으로 돌아가기'),hint:q.hint||t('여기에 그림을 그려 보세요'),ask:qAskHtml(q),
   chip:'<span class="chip" style="background:'+L.color+';color:'+L.ink+'">'+dayFull(d.getDay())+' · '+md(d)+'</span><span class="disp ink-title">'+t('그림 그리기')+'</span>',
   get:function(){return S.qink[k];},
   set:function(s){if(s.length)S.qink[k]=s;else delete S.qink[k];ui.q.v[i]=s.length;},
   onSave:function(){toast(t('그림을 저장했어요'));afterQuiz();}});
 }
};
Object.assign(EN,{
 '선물을 하나만 골라요!':'Pick just one gift!','{c} 중에서 마음에 드는 하나를 골라요. 고르면 바꿀 수 없어요':'Pick the one you like best from the {c}. You can’t change it after you choose.','먼저 하나를 골라요':'Pick one first','이걸로 받을래요!':'I want this one!','선물 고르기':'Choose my gift','{c} 중에서 하나를 골랐어요. 옷장에서 입어 보세요':'You picked one of the {c}. Try it on in your wardrobe!',
 '손글씨 답을 저장했어요':'Your handwritten answer is saved!','내 손글씨 열어서 고치기':'Open my handwriting to change it',
 '주간 선택':'Choose a week','{w} 묵상 보기':'Open {w}','{w} 미리 보기':'Preview {w}','이번 주로 돌아가기':'Back to this week',
 '가정에서 함께하는 묵상':'Devotions to share at home','리틀원스묵상':'Little ones QT','Little ones QT':'Little ones QT','IAM Church 주일학교':'IAM Church Sunday School',
 '그림 그리기':'Draw','닫고 묵상으로 돌아가기':'Close and go back to the QT','여기에 그림을 그려 보세요':'Draw your picture here',
 '바울이 편지를 쓰는 모습을 그려 보세요':'Draw Paul writing his letter','그림을 저장했어요':'Picture saved!','그린 그림을 저장할까요?':'Save your picture?',
 '눌러서 그림을 그려 보세요':'Tap to draw your picture','손가락, 애플펜슬, 마우스로 그릴 수 있어요':'Draw with your finger, Apple Pencil or a mouse',
 '내 그림 열어서 고치기':'Open my picture to change it','그림 그리기 시작':'Start drawing',
 '부모님을 위한 신학적 통찰':'Theological Insight for Parents','부모님의 대화 안내':'Parent Conversation Tip','믿음으로 살아가요!':'Live by Faith!','히브리서 11:1-6':'Hebrews 11:1–6','바람에 날아가는 웃는 연과 하트 리본, 나뭇잎 그림':'A smiling kite flying in the wind with heart ribbons and leaves','이번 주 핵심':'Key message',
 '사랑받는 형제':'A Beloved Brother','빌레몬서 1:10-18':'Philemon 1:10–18',
 '하트 도장이 찍힌 웃는 편지와 하트 친구들 그림':'A smiling letter with a heart seal and two little heart friends'
});

/* parent guide extras used by newer weeks: a theological insight per day, and the closing of the week */
function pgTip(g){return '<div class="pinsight" style="background:#E8F2E4"><div class="row" style="gap:8px">'+star4(16,'#6F9A47')+'<span style="font-size:13px;font-weight:700;color:#2F5A2A">'+t('부모님의 대화 안내')+'</span></div><p class="disp" style="font-size:17px;line-height:1.6">'+g.tip+'</p></div>';}
function pgInsight(g){return '<div class="pinsight"><div class="row" style="gap:8px">'+star4(16,'#E0A82E')+'<span style="font-size:13px;font-weight:700;color:#6E5410">'+t('부모님을 위한 신학적 통찰')+'</span></div>'+g.insight.map(function(p){return '<p>'+p+'</p>';}).join('')+'</div>';}
function pgClosing(c){return '<div class="pclose"><div class="disp" style="font-size:19px;line-height:1.4">'+c.title+'</div>'+c.body.map(function(p){return '<p>'+p+'</p>';}).join('')+
 (c.ask?'<div class="pask">'+c.ask+'</div>':'')+(c.after||[]).map(function(p){return '<p>'+p+'</p>';}).join('')+
 (c.key?'<div class="pkey"><div style="font-size:12px;font-weight:700;color:#4F4290">'+c.keyTitle+'</div><div class="disp" style="font-size:18px;line-height:1.55;margin-top:6px">'+c.key+'</div></div>':'')+(c.end?'<p>'+c.end+'</p>':'')+'</div>';}
var NAVV={pguide:'parent',home:'home',bible:'bible',thanks:'thanks',parent:'parent',calendar:'home',profile:'profile',quiz:'home',closet:'profile',stickers:'profile',acct:'profile',memory:'home'};
function render(){
 var app=document.getElementById('app'),nav=document.getElementById('nav');
 usePack(packFor(view==='quiz'?qDay():(view==='memory'&&ui.mem&&ui.mem.date)?ui.mem.date:viewDate()));
 app.innerHTML=V[view]();
 var hasNav=['home','bible','thanks','parent','pguide','calendar','profile','stickers'].indexOf(view)>=0;
 nav.hidden=!hasNav;app.classList.toggle('nonav',!hasNav);app.classList.toggle('bookwide',view==='bible');
 [].forEach.call(nav.querySelectorAll('button'),function(b){var on=b.getAttribute('data-v')===NAVV[view];b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 renderLayer();
 placeBack();
 document.documentElement.lang=isEn()?'en':'ko';document.title=t('리틀원스묵상')+' · '+wkLabel();nav.setAttribute('aria-label',t('주요 메뉴'));
 [].forEach.call(nav.querySelectorAll('.nl'),function(n){var k=n.getAttribute('data-k');n.textContent=isEn()&&NAV_EN[k]?NAV_EN[k]:t(k);});
 if(view==='home'){var r=document.getElementById('lessonrow'),tb=r&&r.querySelector('[style*="inset 0 0 0 3px"]');if(r&&tb)r.scrollLeft=Math.max(0,tb.offsetLeft-r.offsetLeft-16);}
}
/* re-render the wardrobe without moving the page or the category row */
function keepRender(){var y=window.scrollY,c=document.querySelector('.wcats'),x=c?c.scrollLeft:0;render();window.scrollTo(0,y);var c2=document.querySelector('.wcats');if(c2)c2.scrollLeft=x;}
function go(v){if(view==='memory'&&v!=='memory')memStopAll();ui.verse=null;stopTTS();if(v!=='quiz')ui.qDate=null;view=v;if(v==='bible'){ui.read=false;ui.bk={open:false,p:1};}if(v==='closet')v='profile';if(v!=='profile'){ui.giftOpen=false;ui.preview=null;}if(v==='quiz')ui.q=freshQ();window.scrollTo(0,0);render();}

var ttsToken=0;
/* ---- read the question aloud (children who can't read yet) ---- */
var qSpeak={i:-1};
/* the question shown above the writing page, so it is never forgotten while writing by hand */
function qAskHtml(q){
 var h='<div class="ink-qt">'+(q.q||'')+'</div>';
 if(!isEn()&&q.en)h+='<div class="ink-qe">'+q.en+'</div>';
 if(q.type==='fill'&&q.parts)h+='<div class="ink-qf">'+q.parts.map(function(p){return typeof p==='number'?'<span class="ink-bl" aria-label="'+t('빈칸 {n}',{n:p+1})+'"></span>':p;}).join('')+'</div>';
 return h;
}
function qStrip(s){return String(s==null?'':s).replace(/<[^>]*>/g,'').replace(/&nbsp;|&#12288;/g,' ');}
function qSegs(q){
 var en=isEn(),P=function(o){return qStrip(en?o[1]:o[0]);},N=function(n){return en?String(n+1):(n+1)+'번';},segs=[qStrip(q.q)];
 if(q.helpbox){segs.push(q.helpbox.title);q.helpbox.items.forEach(function(h){segs.push(h[1]?h[0]+'. '+h[1]:h[0]);});}
 switch(q.type){
  case 'single':case 'pick':case 'multi':case 'pickmany':q.opts.forEach(function(o,j){segs.push(N(j)+'. '+P(o));});break;
  case 'single2':q.groups.forEach(function(g,gi){segs.push(qStrip(q.groupLabels?q.groupLabels[gi]:g.label));g.opts.forEach(function(o,j){segs.push(N(j)+'. '+P(o));});});break;
  case 'ox':q.items.forEach(function(it,k){segs.push(N(k)+'. '+P(it));});segs.push(en?'Press O if it is true, X if it is not.':'맞으면 오, 틀리면 엑스를 눌러요.');break;
  case 'blanks':q.lines.forEach(function(ln){segs.push(qStrip(ln.map(function(p){return typeof p==='number'?(en?'blank':'빈칸'):p;}).join('')));});segs.push((en?'Words: ':'고를 말: ')+q.words.map(function(w,j){return en&&q.wordsEn?q.wordsEn[j]:w;}).join(', '));break;
  case 'match':q.left.forEach(function(o,l){segs.push(N(l)+'. '+P(o));});q.right.forEach(function(o,r){segs.push(['A','B','C','D'][r]+'. '+P(o));});break;
  case 'fill':segs.push(qStrip(q.parts.map(function(p){return typeof p==='number'?(en?'blank':'빈칸'):p;}).join('')));break;
 }
 return segs.filter(function(x){return x&&x.trim();});
}
function updQListen(){var bs=document.querySelectorAll('.qlisten');for(var k=0;k<bs.length;k++){var b=bs[k],on=+b.getAttribute('data-v')===qSpeak.i,l=b.querySelector('b');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');if(l)l.textContent=on?t('멈추기'):t('읽어 주기');}}
function qStopSpeak(){if(qSpeak.i<0)return;qSpeak.i=-1;stopTTS();updQListen();}
function qSpeakRun(segs,k,tok){
 if(tok!==ttsToken)return;
 if(k>=segs.length){qSpeak.i=-1;updQListen();return;}
 var u=new SpeechSynthesisUtterance(segs[k]);u.lang=isEn()?'en-US':'ko-KR';u.rate=.9;
 try{var vs=window.speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0;});if(vs[0])u.voice=vs[0];}catch(e){}
 u.onend=function(){qSpeakRun(segs,k+1,tok);};
 u.onerror=function(){if(tok===ttsToken){qSpeak.i=-1;updQListen();}};
 window.speechSynthesis.speak(u);
}
(function(add){for(var k in add)if(!Object.prototype.hasOwnProperty.call(EN,k))EN[k]=add[k];})({"읽어 주기":"Read aloud","멈추기":"Stop","질문 소리로 듣기":"Listen to this question"});
/* read-along: verse text is split into words so the spoken word can be marked (where the device reports word positions) */
function vWords(x){var h='',i=0;String(x).split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p))h+=p;else h+='<span class="w" data-s="'+i+'">'+esc(p)+'</span>';i+=p.length;});return h;}
function vMark(root,idx){if(!root)return;var ws=root.querySelectorAll('.w'),hit=null,k;for(k=0;k<ws.length;k++){if(+ws[k].getAttribute('data-s')<=idx)hit=ws[k];else break;}for(k=0;k<ws.length;k++)ws[k].classList.toggle('on',ws[k]===hit);}
function vBound(sel,pfx,tok){return function(e){if(tok!==ttsToken)return;if(e.name&&e.name!=='word')return;var i=(e.charIndex||0)-pfx;if(i<0)return;vMark(document.querySelector(sel),i);};}
function vClear(){var a=document.querySelectorAll('#bkpages .now,.w.on');for(var k=0;k<a.length;k++){a[k].classList.remove('now');a[k].classList.remove('on');}}
function vScroll(){var el=document.querySelector('.verse.now');if(!el)return;var r=el.getBoundingClientRect();if(r.top<90||r.bottom>window.innerHeight-120){var red=false;try{red=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}el.scrollIntoView({block:'center',behavior:red?'auto':'smooth'});}}
function stopTTS(){ttsToken++;try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}ui.playing=0;}
function speakFrom(i,tok){
 if(tok!==ttsToken)return;
 if(i>=VERSES.length){ui.playing=0;if(view==='bible')render();return;}
 var v=VERSES[i],en=ui.tr==='en'||(ui.tr==='both'&&isEn());
 var u=new SpeechSynthesisUtterance((en?'Verse '+v[0]+'. ':v[0]+'절. ')+(en?v[2]:v[1]));
 u.lang=en?'en-US':'ko-KR';u.rate=.85;
 try{var vs=window.speechSynthesis.getVoices().filter(function(x){return x.lang&&x.lang.replace('_','-').indexOf(u.lang.slice(0,2))===0;});if(vs[0])u.voice=vs[0];}catch(e){}
 u.onboundary=vBound('.verse.now .vt',(en?'Verse '+v[0]+'. ':v[0]+'절. ').length,tok);
 u.onend=function(){speakFrom(i+1,tok);};
 u.onerror=function(){if(tok===ttsToken){ui.playing=0;if(view==='bible')render();}};
 ui.playing=v[0];if(view==='bible'){render();vScroll();}
 window.speechSynthesis.speak(u);
}

function markToday(){var t=qDay();if(isWeekday(t)){S.days[dkey(t)]=true;ui.lastDone=dkey(t);save();}else ui.lastDone='';}
function celDay(){return lessonCode();}
function afterQuiz(){persistQ();var st=qState();render();if(st.n===st.total&&!ui.q.allSeen&&!ui.q.shown){ui.q.allSeen=true;quizAllDone(true);}}
var A={
 go:function(v){qStopSpeak();go(v);},
 lang:function(v){S.lang=v;ui.tr=v==='en'?'en':'ko';rememberLang();save();render();},
 verse:function(v,el){var m=/^([a-z0-9]+):(\d+):(\d+)-(\d+)$/.exec(v||'');if(!m)return;ui.verse={bk:m[1],ch:+m[2],a:+m[3],b:+m[4]};ui.verseFrom=el||null;renderLayer();var c=document.querySelector('#vpop .vclose');if(c)c.focus({preventScroll:true});},
 verseClose:function(){if(!ui.verse)return;ui.verse=null;renderLayer();var f=ui.verseFrom;ui.verseFrom=null;if(f&&document.body.contains(f))f.focus({preventScroll:true});},
 noop:function(){},
 setLang:function(v){if(v!=='ko'&&v!=='en')return;if(ui.playing)stopTTS();S.lang=v;ui.tr=v==='en'?'en':'ko';rememberLang();save();keepRender();placeBack();},
 obNext:function(){ui.ob=2;render();},
 obBack:function(){ui.ob=Math.max(1,ui.ob-1);render();},
 obPick:function(v){var p=String(v).split(':');if(p.length!==2)return;ensureStarter();if(starterOpts()[p[0]]&&starterOpts()[p[0]].indexOf(p[1])>=0){ui.starter[p[0]]=p[1];render();}},
 gender:function(v){S.gender=v;S.avatar=1;ui.starter=null;save();render();},
 pickAv:function(v){S.avatar=+v;save();render();},
 start:function(){
  if(ui.ob===2&&!ui.obRe){ui.ob=3;render();return;}
  if(ui.ob===3&&!ui.obRe){ensureStarter();var sp=ui.starter;[sp.shirt,sp.bottom].forEach(function(id){if(S.unlocked.indexOf(id)<0)S.unlocked.push(id);});S.equipped=sp.shirt;S.outfit.shirt=sp.shirt;S.outfit.bottom=sp.bottom;}
  ui.obRe=false;ui.starter=null;ui.ob=1;S.onboarded=true;save();go('home');},
 tr:function(v){if(ui.playing)stopTTS();ui.tr=v;render();},
 big:function(){ui.big=!ui.big;render();},
 read:function(){ui.read=true;render();},
 tts:function(){
  if(view==='bible'&&ui.bk&&ui.bk.open){if(ui.playing){stopTTS();bkChrome();vClear();return;}if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){toast(t('이 기기에서는 소리로 읽기를 지원하지 않아요'));return;}bkSpeak();return;}
  if(ui.playing){stopTTS();render();return;}
  if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){toast(t('이 기기에서는 소리로 읽기를 지원하지 않아요'));return;}
  stopTTS();speakFrom(0,ttsToken);
 },
 qs:function(v){var p=v.split(':');ui.q.v[+p[0]]=+p[1];afterQuiz();},
 qg:function(v){var p=v.split(':');ui.q.v[+p[0]][+p[1]]=+p[2];afterQuiz();},
 qm:function(v){var p=v.split(':'),a=ui.q.v[+p[0]],j=+p[1],k=a.indexOf(j);if(k>=0)a.splice(k,1);else a.push(j);afterQuiz();},
 qox:function(v){var p=v.split(':');ui.q.v[+p[0]][+p[1]]=p[2];afterQuiz();},
 qw:function(v){var p=v.split(':'),a=ui.q.v[+p[0]],k=a.indexOf('');if(k>=0)a[k]=LESSONS[lessonCode()].qs[+p[0]].words[+p[1]];afterQuiz();},
 qspeak:function(v){var i=+v;if(qSpeak.i===i){qStopSpeak();return;}if(!('speechSynthesis' in window)){toast(t('이 기기에서는 소리로 읽기를 지원하지 않아요'));return;}stopTTS();var q=lessonL(lessonCode()).qs[i];if(!q)return;qSpeak.i=i;updQListen();qSpeakRun(qSegs(q),0,ttsToken);},
 qc:function(v){var p=v.split(':');ui.q.v[+p[0]][+p[1]]='';persistQ();render();},
 ql:function(v){var p=v.split(':'),m=ui.q.v[+p[0]];m.sel=m.sel===+p[1]?null:+p[1];render();},
 qr:function(v){var p=v.split(':'),m=ui.q.v[+p[0]];if(m.sel===null){toast(t('왼쪽 문장을 먼저 눌러요'));return;}var r=+p[1];Object.keys(m.pairs).forEach(function(l){if(m.pairs[l]===r)delete m.pairs[l];});m.pairs[m.sel]=r;m.sel=null;afterQuiz();},
 qx:function(v){var i=v.indexOf(':'),qi=+v.slice(0,i);ui.q.v[qi]=v.slice(i+1);S.answers[ansKey(qi)]=ui.q.v[qi];save();render();},
 finish:function(v){var st=qState();if(st.n!==st.total)return;
  if(v!=='force'&&!ui.q.shown&&!memDone(lessonCode(),qDay())){ui.q.finAsk=true;quizChrome();var qb=document.getElementById('qbtn');if(qb)qb.scrollIntoView({block:'center',behavior:'smooth'});return;}
  ui.q.finAsk=false;ui.q.shown=true;markToday();ui.cel=celDay();render();},
 celDay:function(v){ui.cel=v;renderLayer();},
 celClose:function(){ui.cel=null;render();},
 celCal:function(){ui.cel=null;var k=ui.lastDone||'';ui.qDate=null;go('calendar');ui.justDone=k;ui.calOff=0;if(k){var p=k.split('-'),n=new Date(),dd=new Date(+p[0],+p[1]-1,+p[2]);ui.calOff=(dd.getFullYear()-n.getFullYear())*12+dd.getMonth()-n.getMonth();}render();requestAnimationFrame(function(){var e=document.querySelector('.smile-new');if(e){var r=e.getBoundingClientRect(),nav=document.getElementById('nav'),nb=nav?nav.getBoundingClientRect().top:innerHeight;if(r.bottom>nb-16||r.top<0)e.scrollIntoView({block:'center',behavior:'smooth'});}});setTimeout(function(){ui.justDone='';},2600);},
 gift:function(wk){claimGift(wk);},giftSel:function(id){giftSel(id);},giftConfirm:function(){giftConfirm();},
 thMode:function(v){var i=v.lastIndexOf('|'),k=v.slice(0,i),m=v.slice(i+1);S.noteMode[k]=m;save();render();if(m==='hand'&&!(S.ink[k]&&S.ink[k].length))Ink.open(k);},
 inkOpen:function(k){Ink.open(k);},
 celThank:function(k){var ta=document.getElementById('celta');if(ta)ta.blur();awardSticker(k,true);if(!S.stickers[k])return;var box=document.getElementById('celth');if(box&&!box.classList.contains('done')){box.classList.add('done');box.innerHTML=celThInner(k,'grow');ui._ov=ovKey(layerOv());}},
 noteDone:function(k){var ta=document.querySelector('[data-note="'+k+'"]');if(ta&&document.activeElement===ta)ta.blur();awardSticker(k);},
 pg:function(k){ui.pg=k;go('pguide');},
 lesson:function(k){var p=k.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);if(!dayOpen(d)){toast(t('아직 열리지 않았어요. 그날 만나요!'));return;}ui.qDate=d.getTime()===today().getTime()?null:d;ui.q=freshQ();view='quiz';stopTTS();window.scrollTo(0,0);render();},
 demoDay:function(k){var p=k.split('-');if(!dayOpen(new Date(+p[0],+p[1]-1,+p[2]))){toast(t('아직 열리지 않았어요. 그날 만나요!'));return;}ui.qDate=new Date(+p[0],+p[1]-1,+p[2]);ui.q=freshQ();view='quiz';stopTTS();window.scrollTo(0,0);render();},
 calM:function(v){ui.calOff+=+v;render();},
 closet:function(){if(view!=='profile')go('profile');var w=document.getElementById('wardrobe');if(w)w.scrollIntoView({block:'start',behavior:'smooth'});},
 setCat:function(v){ui.cat=v;ui.preview=null;if(view!=='profile'){go('profile');var w=document.getElementById('wardrobe');if(w)w.scrollIntoView({block:'start',behavior:'smooth'});}else keepRender();},
 pickItem:function(id){var sl=slotOfItem(id);if(!sl)return;if(!owns(sl,id)){var rw=rewardWeekOf(id);toast(rw?(rw.i===0?t('이번 주 큐티를 5일 모두 마치면 열려요!'):t('{d} 주의 선물로 열려요!',{d:md(rw.date)})):t('5일 큐티를 마치면 열려요!'));return;}ui.cat=sl;ui.preview=id;keepRender();},
 wearItem:function(){var sl=ui.cat||'shirt',pv=ui.preview;if(!pv||slotOfItem(pv)!==sl||!owns(sl,pv)||outfit()[sl]===pv)return;S.outfit[sl]=pv;if(sl==='shirt')S.equipped=pv;ui.preview=null;ui.giftOpen=false;save();keepRender();toast(t('새 옷을 입었어요!'));},
 reprofile:function(){ui.ob=2;ui.obRe=true;go('onboard');}
};
Object.assign(A,AUTH_ACTIONS,MEM_ACTIONS);
Object.assign(A,LOCK_ACTIONS);
Object.assign(A,BK_ACTIONS,WK_ACTIONS,{stkTab:function(v){ui.stkTab=v;keepRender();}});
document.addEventListener('click',function(e){var t=e.target.closest('[data-a]');if(!t||t.disabled)return;var f=A[t.getAttribute('data-a')];if(f){e.preventDefault();f(t.getAttribute('data-v'),t);}});
document.addEventListener('input',function(e){var t=e.target;if(!t.getAttribute)return;var k=t.getAttribute('data-note');if(k){S.notes[k]=t.value;save();var nw=t.parentNode;if(nw&&nw.classList&&nw.classList.contains('ntxt')){var can=noteCanDone(k);nw.classList.toggle('can',can);var nb=nw.querySelector('.ndone');if(nb)nb.hidden=!can;}return;}var qt=t.getAttribute('data-qt');if(qt!==null){ui.q.v[+qt]=t.value;S.answers[ansKey(+qt)]=t.value;save();quizChrome();return;}var qf=t.getAttribute('data-qf');if(qf){var p=qf.split(':');ui.q.v[+p[0]][+p[1]]=t.value;S.answers[ansKey(+p[0])]=ui.q.v[+p[0]];save();quizChrome();}});
/* a typed note earns its day's sticker when the child finishes writing (leaves the box) */
document.addEventListener('change',function(e){var k=e.target&&e.target.getAttribute&&e.target.getAttribute('data-note');if(k){if(e.target.id==='celta')A.celThank(k);else awardSticker(k);}});
document.addEventListener('keydown',function(e){if(ui.verse){if(e.key==='Escape'){e.preventDefault();A.verseClose();return;}if(e.key==='Tab'){var d=document.querySelector('#vpop .vdlg');if(d){var f=d.querySelectorAll('button'),first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}}if(e.key==='Escape'&&(ui.cel||ui.reward)){ui.cel=null;ui.reward=false;render();}});
boot();
})();
