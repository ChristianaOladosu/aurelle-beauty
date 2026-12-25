// Quiz questions, advice text and matching rules. Pure logic, no UI.
const DEPTHS=['#F6DFC9','#EFD0B1','#E5BC96','#D6A57B','#C38E63','#AC754C','#93603C','#794A2E','#5E3822','#45281A'];
const SQ=[
 {k:'goal',s:'Your goal',t:'What do you want most?',o:[['glow','Glowing, brighter skin','I have no big skin problem'],['problem','Help with a skin problem'],['healthy','Keep my skin healthy'],['unsure','I am not sure yet']]},
 {k:'conditions',s:'Your skin',t:'Do you have any of these now?',help:'Choose all that apply.',multi:9,o:[['acne','Acne or pimples'],['itchy','Itchy skin'],['sensitive','Sensitive skin','It stings or turns red easily'],['dry','Dry skin','It feels tight or peels'],['rash','Eczema or a rash'],['none','None of these']]},
 {k:'acne',s:'Your skin',t:'How often do you get pimples?',when:a=>a.conditions?.includes('acne'),o:[['monthly','Sometimes'],['weekly','Most weeks'],['deep','Very often, or they are big and painful']]},
 {k:'type',s:'Your skin',t:'What is your skin usually like?',o:[['dry','Dry','It often feels tight'],['oily','Oily','My whole face gets shiny'],['combination','Mixed','Oily forehead and nose, dry cheeks'],['balanced','Normal, or I don’t know']]},
 {k:'wash',s:'Your skin',t:'One hour after washing your face, how does it feel?',help:'Think of a time when you put nothing on it.',o:[['tight','Tight or uncomfortable'],['fine','Comfortable'],['tzone','Shiny on the forehead and nose'],['shiny','Shiny all over']]},
 {k:'midday',s:'Your skin',t:'How does your face look in the afternoon?',o:[['tight','Dull or peeling'],['fine','About the same as the morning'],['mixed','Shiny in some places'],['shiny','Very shiny']]},
 {k:'pores',s:'Your skin',t:'Can you see your pores?',help:'Pores are the tiny openings on your skin.',o:[['low','Not really'],['some','Yes, around my nose'],['high','Yes, on my cheeks and forehead']]},
 {k:'react',s:'Your skin',t:'When you try a new product, what happens?',o:[['rare','Usually nothing bad'],['some','Sometimes it stings or turns red'],['often','My skin reacts easily']]},
 {k:'concerns',s:'What you want',t:'What would you like your products to help with?',help:'Choose up to three.',multi:3,o:[['glow','Glow and brightness'],['tone','Uneven skin colour'],['marks','Dark spots left by pimples'],['hydration','Dryness'],['oil','Too much shine'],['texture','Rough or bumpy feel'],['breakouts','Pimples'],['eyes','Tired-looking eyes'],['body','Dry hands or body']]},
 {k:'climate',s:'Your day',t:'What is the weather around you like now?',o:[['humid','Hot and sticky'],['harmattan','Dry and dusty (harmattan)'],['ac','I am in air-conditioning most of the day'],['mixed','A mix of these']]},
 {k:'outdoor',s:'Your day',t:'How long are you outside on a normal day?',o:[['low','Less than 30 minutes'],['mid','30 minutes to 2 hours'],['high','More than 2 hours']]},
 {k:'spf',s:'Your day',t:'How often do you use sunscreen?',o:[['daily','Every day'],['some','Some days'],['never','Almost never']]},
 {k:'makeup',s:'Your day',t:'How often do you wear makeup?',o:[['daily','Most days'],['some','A few times a week'],['rare','Rarely or never']]},
 {k:'sleep',s:'Your day',t:'How many hours do you usually sleep?',o:[['low','Less than 6'],['mid','6 to 7'],['high','More than 7']]},
 {k:'have',s:'Your routine',t:'What do you use on your skin now?',help:'Choose all that apply.',multi:9,o:[['cleanser','Face wash (cleanser)'],['toner','Toner'],['serum','Serum'],['moisturiser','Face cream (moisturiser)'],['spf','Sunscreen'],['scrub','Face scrub'],['none','None of these']]},
 {k:'time',s:'Your routine',t:'How much time do you want to spend each time?',o:[['short','About 2 minutes'],['medium','About 5 minutes'],['long','10 minutes or more']]},
 {k:'texture',s:'Your routine',t:'What kind of cream do you like?',o:[['light','Light, soaks in fast'],['rich','Thick and soft'],['any','I like both']]},
 {k:'budget',s:'Your routine',t:'How much do you want to spend to start?',help:'These are example prices for now.',o:[['40000','Up to ₦40,000'],['70000','Up to ₦70,000'],['110000','Up to ₦110,000'],['999999','No fixed limit']]},
 {k:'scent',s:'Just for fun',t:'Which smell do you like most?',o:[['citrus','Fresh, like lemon and orange'],['floral','Like flowers'],['green','Like fresh leaves'],['woody','Warm, like wood'],['amber','Sweet and warm'],['musk','Soft and clean']]}];

const unsure=a=>a.under==='?';
const CQ=[
 {k:'depth',s:'Your skin colour',t:'How light or deep is your skin?',help:'1 is the lightest and 10 is the deepest. Pick the closest one.'},
 {k:'under',s:'Your skin colour',t:'Do you know your undertone?',help:'Undertone is the soft colour under your skin. It stays the same, even after sun.',o:[['?','I don’t know. Help me','We will ask 3 easy questions'],['W','Golden or yellow'],['C','Pink or red'],['N','In between'],['O','Olive or greenish']]},
 {k:'vein',s:'Easy check 1 of 3',t:'Look inside your wrist in daylight. What colour are your veins?',when:unsure,o:[['C','Blue or purple'],['W','Green'],['N','A bit of both'],['O','I can’t really tell']]},
 {k:'jewel',s:'Easy check 2 of 3',t:'Which looks nicer on you?',when:unsure,o:[['W','Gold'],['C','Silver'],['N','Both look good'],['O','I don’t know']]},
 {k:'sun',s:'Easy check 3 of 3',t:'After a long day in the sun, what happens to your skin?',when:unsure,o:[['C','It turns red'],['N','Red first, then darker'],['W','It gets darker quickly'],['O','Not much changes']]},
 {k:'type',s:'Your skin',t:'What happens to makeup on your face?',help:'If you don’t wear makeup, pick what your skin is like.',o:[['dry','It sticks to dry patches'],['oily','It gets shiny and moves'],['combination','Both, in different places'],['balanced','It stays well, or I don’t know']]},
 {k:'coverage',s:'What you like',t:'How much do you want to cover?',o:[['sheer','A little. My skin should show'],['medium','Some. Make it look even'],['full','A lot. A smooth, finished look']]},
 {k:'finish',s:'What you like',t:'How should your skin look?',o:[['matte','Not shiny'],['natural','Like real skin'],['glow','Glowing']]},
 {k:'look',s:'What you like',t:'Which look is most like you?',o:[['soft','Simple, for every day'],['glow','Warm and glowing'],['bold','Bold, to stand out']]},
 {k:'lip',s:'What you like',t:'Which lip colour do you like most?',o:[['?','I don’t know. Choose for me'],['Caramel Nude','Caramel Nude','Light brown'],['Dusty Rose','Dusty Rose','Soft pink'],['Terracotta','Terracotta','Orange brown'],['Berry','Berry','Red purple'],['Plum','Plum','Deep purple']]}];

const vis=(Q,a)=>Q.filter(q=>!q.when||q.when(a));
const lab=(q,a)=>a==null?'':q.k==='depth'?'Depth '+(+a+1):[].concat(a).map(v=>q.o.find(o=>o[0]===v)?.[1]).join(', ');
const answered=(q,a)=>q.multi?a?.length>0:a!=null;
const TYPES={dry:['Dry','Your skin does not make much oil, so it loses water easily. It can feel tight or look dull. Wash gently, add water with a serum, then lock it in with cream.'],
 oily:['Oily','Your skin makes more oil, so it looks shiny. It still needs water and cream. Washing too hard only makes it uncomfortable.'],
 combination:['Mixed','Your forehead, nose and chin are oily, but your cheeks are drier. Use a little less cream in the middle and a little more on your cheeks.'],
 balanced:['Normal','Your skin is not very oily or very dry. A short routine you do every day is usually enough.']};
const CARE={
 glow:['Glow and brightness','brightening-serum','Skin looks bright when it is clean, has enough water and is protected from the sun. You do not need a problem to care for it.',['Wash your face gently morning and night.','Use a serum and then a cream.','Use sunscreen every morning.'],['Bleaching or "lightening" creams','Scrubbing hard to get a shine','Expecting change in a few days']],
 hydration:['Dryness','hydrating-serum','Your skin needs more water, and help to keep it.',['Put serum on skin that is still a little damp.','Add cream right after.','Wash with water that is warm, not hot.'],['Very hot water','Scrubbing dry patches','Skipping cream on hot days']],
 oil:['Too much shine','hydrating-toner','Shine is oil. Washing too much does not stop it.',['Wash morning and night, not more.','Use a thin layer of cream.','Press your face with tissue during the day.'],['Washing many times a day','Products that leave your skin squeaky','Thick creams on sweaty skin']],
 tone:['Uneven skin colour','brightening-serum','Sun and old spots can make some areas darker. It changes slowly, so give it weeks.',['Use your serum every day.','Use sunscreen every morning.','Take a photo every two weeks in the same light.'],['Bleaching or "lightening" creams','Using many strong products together','Expecting change in a few days']],
 marks:['Dark spots','brightening-serum','A dark spot can stay after a pimple heals. Sun can make it last longer.',['Let pimples heal on their own.','Use sunscreen every day.','Try one product for at least eight weeks.'],['Squeezing pimples','Putting lemon juice on your face','Steroid creams without a doctor']],
 texture:['Rough or bumpy feel','face-scrub','Dry skin can sit on top and feel rough. A gentle scrub now and then helps.',['Scrub very lightly.','Put on cream after.','Stop for a week if it stings.'],['Scrubbing every day','Scrubbing over pimples','Rough sponges or towels']],
 breakouts:['Pimples','facial-cleanser','Pimples have many causes. A simple, gentle routine avoids making them angry. Our products are not acne medicine.',['Wash after you sweat.','Change your pillowcase often and clean your phone.','Remove all makeup before bed.'],['Squeezing or scrubbing pimples','Trying many new products at once','Sleeping in makeup']],
 eyes:['Tired-looking eyes','eye-cream','The skin around your eyes is thin. Use only a little.',['Tap gently with your ring finger.','Stay just below the lashes.','Remove eye makeup softly.'],['Pulling the skin','Scrub near the eyes','Using so much that it gets into your eyes']],
 body:['Dry hands and body','body-wash','Frequent washing and dry air can make skin rough.',['Put cream on while your skin is a little damp.','Use hand cream after washing.','Scrub your body no more than twice a week.'],['Long, very hot baths','Scrubbing cuts or sores','Waiting until skin is fully dry']]};
const COND={acne:['Acne or pimples','Keep your routine simple and gentle. Do not squeeze. If pimples are big, painful or leave marks, see a skin doctor or ask a pharmacist.'],
 itchy:['Itchy skin','Itching can have many causes, and some need medicine. Please see a skin doctor or pharmacist. Do not use scrubs on itchy skin, and stop anything that makes it worse.'],
 sensitive:['Sensitive skin','Add only one new product each week. First put a little on your inner arm and wait three days. We have left out scrubs.'],
 dry:['Dry skin','Wash gently with warm water. Put on cream while your skin is still a little damp. If it cracks or bleeds, see a doctor.'],
 rash:['Eczema or a rash','Please see a doctor before you try new products. Do not put them on broken or sore skin.']};

function analyse(o,by){
 const cond=o.conditions.filter(x=>x!=='none'),more=[...(cond.includes('acne')?['breakouts']:[]),...(cond.includes('dry')?['hydration']:[])];
 const cc=[...new Set([...more,...o.concerns])].slice(0,4);
 const a={...o,concerns:cc,react:cond.some(x=>['sensitive','itchy','rash'].includes(x))?'often':o.react,breakouts:cond.includes('acne')?o.acne:'never'};
 const c=cc,has=v=>c.includes(v),cl=x=>Math.max(1,Math.min(5,x));
 const meters=[
  ['How much water your skin needs',cl(2+(a.type==='dry')*2+(a.wash==='tight')+(a.midday==='tight')+has('hydration')+(a.climate==='harmattan'||a.climate==='ac')-(a.type==='oily')),'From your skin type, how it feels after washing and the weather.'],
  ['How oily your skin is',cl(2+(a.type==='oily')*2+(a.type==='combination')+(a.midday==='shiny')+(a.wash==='shiny')+has('oil')-(a.type==='dry')),'From your skin type and how shiny it gets.'],
  ['How sensitive your skin is',cl({rare:1,some:3,often:5}[a.react]),'A high score means try new things slowly.'],
  ['How much sun care you need',cl(3+(a.outdoor==='high')+(a.spf!=='daily')+(has('marks')||has('tone')||has('glow'))),'Everyone needs sunscreen. This goes up if you are outside a lot or often skip it.'],
  ['What is missing from your routine',cl(5-a.have.filter(x=>x!=='none').length),'A low score means you already have the basics.']];
 const am=[],pm=[],add=(l,id,amt,how,why,core)=>l.push({id,amt,how,why,core});
 const long=a.time==='long',short=a.time==='short';
 const gentle=a.react==='often';
 const cleanWhy=a.wash==='tight'?'Your face feels tight after washing, so be quick and gentle.':'Removes sweat, oil and dust.';
 add(am,'facial-cleanser','A coin-sized amount','Massage onto damp skin for 30 seconds, then rinse.',cleanWhy,1);
 add(pm,'facial-cleanser','A coin-sized amount',a.makeup==='rare'?'Massage for a full minute and rinse.':'Remove makeup first, then massage for a full minute and rinse.','Removes sunscreen and dirt from the day.',1);
 if(!short&&(long||has('oil')||has('hydration'))){add(am,'hydrating-toner','A few drops in your palms','Press gently into skin.','A light drink of water for your skin.');if(long)add(pm,'hydrating-toner','A few drops in your palms','Press gently into skin.','Gets your skin ready for serum.')}
 const bright=has('tone')||has('marks')||has('glow');
 if(bright)add(am,'brightening-serum','2 to 3 drops','Smooth over face and neck. Let it settle for a minute.',has('glow')?'You want a brighter, glowing look.':'You want help with uneven colour or dark spots.',1);
 if(has('hydration')||a.type==='dry'||meters[0][1]>=4)add(bright?pm:am,'hydrating-serum','2 to 3 drops','Apply to slightly damp skin.','Your answers show your skin needs more water.',1);
 else if(bright)add(pm,'hydrating-serum','2 drops','Apply before moisturiser.','Keeps your skin soft at night.');
 if(has('eyes')){add(am,'eye-cream','A rice-grain amount for both eyes','Tap gently on the bone around your eyes.',a.sleep==='low'?'You picked the eye area and sleep under six hours.':'You picked the eye area.');add(pm,'eye-cream','A rice-grain amount for both eyes','Tap gently on the bone around your eyes.','Evening care for the same area.')}
 add(am,'daily-moisturiser',a.type==='oily'?'A pea-sized amount':'Two pea-sized amounts','Smooth upwards over face and neck.',a.type==='oily'?'Oily skin still needs cream. Use a thin layer.':'Keeps water in and makes skin soft.',1);
 const night=a.type==='dry'||a.texture==='rich'||a.climate==='harmattan';
 add(pm,night?'night-cream':'daily-moisturiser','Two pea-sized amounts','Make this your last step.',night?'A thicker cream is good for dry skin, dry weather or if you like thick creams.':'Your moisturiser works at night too, which keeps things simple.',1);
 add(am,'sunscreen','Two finger lengths for face and neck','Apply last and let it set before makeup. Reapply every two to three hours outdoors.',a.spf==='daily'?'You already wear it daily. Keep going.':'This is the most useful habit you can start.',1);
 const weekly=[];
 if(!gentle&&!has('breakouts')&&(has('texture')||has('tone')||has('glow')||long))add(weekly,'face-scrub','A small coin',`${a.type==='oily'?'Twice':'Once'} a week in the evening, very light pressure.`,'Removes rough, dry skin.');
 if(!short&&(has('hydration')||a.type==='dry'||long))add(weekly,'face-mask','A thin, even layer','Once a week. Leave briefly, then remove.','Extra water for dry or tired skin.');
 if(has('body')){add(weekly,'body-wash','A palmful','Use in the shower, then moisturise.','You asked for body care.',1);add(weekly,'hand-cream','A pea-sized amount','Reapply after washing your hands.','Keeps hands comfortable.');if(!gentle)add(weekly,'body-scrub','A small handful','Once or twice a week on damp skin.','Smooths rough areas.')}
 const all=[];[...am,...pm,...weekly].forEach(s=>{const x=all.find(y=>y.id===s.id);if(x)x.core=x.core||s.core;else all.push({...s})});
 const prio=['facial-cleanser','sunscreen','daily-moisturiser',CARE[c[0]]?.[1]];
 all.sort((x,y)=>((prio.indexOf(x.id)+1)||99)-((prio.indexOf(y.id)+1)||99)||(y.core||0)-(x.core||0));
 let spent=0;const now=[],later=[];all.forEach(x=>{const pr=by(x.id).sizes[0][1];if(spent+pr<=+a.budget){spent+=pr;now.push(x)}else later.push(x)});
 return {a,cond,meters,am,pm,weekly,now,later,spent,gentle}}

const undertone=a=>{if(a.under!=='?')return a.under;const v={};[a.vein,a.jewel,a.sun].forEach(x=>v[x]=(v[x]||0)+1);return Object.keys(v).sort((x,y)=>v[y]-v[x])[0]};
const code=(d,u)=>`AU-${String(d+1).padStart(2,'0')}${u}`;
const PANS=['Ivory','Sand','Taupe','Cocoa','Rose','Mauve shimmer','Wine','Plum','Bronze','Pink champagne','Espresso','Terracotta'];

export { DEPTHS, SQ, CQ, TYPES, CARE, COND, PANS, vis, lab, answered, analyse, undertone, code };
