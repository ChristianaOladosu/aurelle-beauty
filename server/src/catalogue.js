// All prices are sample figures. Ingredients, fragrance notes and shade matches are unverified.
const LIP=[['Caramel Nude','#B9745C'],['Dusty Rose','#B8626A'],['Terracotta','#A84E3A'],['Berry','#8E2438'],['Plum','#5C1F33']];
const DEPTHS=['#F6DFC9','#EFD0B1','#E5BC96','#D6A57B','#C38E63','#AC754C','#93603C','#794A2E','#5E3822','#45281A'];
const UNDER={C:'Cool',N:'Neutral',W:'Warm',O:'Olive'};
const SHADES=DEPTHS.map((c,i)=>[`${String(i+1).padStart(2,'0')} (concept)`,c]);
const P=[];
function add(id,name,col,type,sizes,desc,benefit,use,extra){P.push(Object.assign({id,name,col,type,sizes,desc,benefit,use,order:P.length,gallery:[id,id+'-1',id+'-2']},extra||{}))}
const ml=(a,pa,b,pb)=>[[a,pa],[b,pb]];
add('facial-cleanser','Facial Cleanser','skin','Cleansing',ml('100ml',9500,'200ml',15000),'A gentle daily cleanser to start and end the day.','Lifts away the day without fuss.','Massage onto damp skin, then rinse with lukewarm water.');
add('hydrating-toner','Hydrating Toner','skin','Hydration',ml('100ml',10500,'200ml',17000),'A light layer of hydration after cleansing.','Prepares skin for serum and moisturiser.','Pat onto clean skin with your hands or a pad.');
add('hydrating-serum','Hydrating Serum','skin','Treatment',ml('30ml',16000,'50ml',23000),'A silky serum for skin that wants more water.','Layers comfortably under moisturiser.','Smooth a few drops over face and neck.');
add('brightening-serum','Brightening Serum','skin','Treatment',ml('30ml',18500,'50ml',26000),'A daily serum for a fresher, more even-looking complexion.','Made for skin that looks tired or uneven.','Apply after toner. Use sunscreen during the day.');
add('daily-moisturiser','Daily Moisturiser','skin','Moisturising',ml('50ml',13000,'100ml',20000),'Everyday comfort that sits well under makeup.','Softens and keeps skin comfortable.','Apply morning and evening to face and neck.');
add('night-cream','Night Cream','skin','Moisturising',ml('50ml',17000,'100ml',27000),'A richer cream for the evening ritual.','Cushions skin while you rest.','Apply as the last step at night.');
add('sunscreen','Sunscreen','skin','Sun protection',ml('Small',12000,'Large',19000),'The daily step that goes on before you go out. SPF rating to be confirmed by testing.','Protection is the last morning step.','Apply generously as your final morning step and reapply through the day.');
add('face-mask','Hydrating Face Mask','skin','Treatment',ml('50ml',14000,'100ml',22000),'A creamy mask for a slower evening.','A quiet moment of extra hydration.','Spread on clean skin, leave briefly, then rinse or wipe off.');
add('eye-cream','Eye Cream','skin','Treatment',ml('Small',14500,'Large',21000),'A delicate cream for the skin around the eyes.','Smooths on lightly.','Tap a little around the orbital bone.');
add('hand-cream','Hand Cream','skin','Body',ml('Small',5500,'Large',9000),'Soft hands, wherever the day takes you. Shown in two packaging ideas.','Easy to carry and reapply.','Massage into hands and cuticles.',{gallery:['hand-cream','hand-cream-1','hand-cream-alt','hand-cream-alt-1']});
add('body-wash','Body Wash','skin','Body',ml('Small',8500,'Large',14000),'An everyday wash that makes the shower feel considered.','Cleanses from neck to toe.','Lather on wet skin, then rinse.');
add('body-scrub','Body Scrub','skin','Body',ml('Small',11000,'Large',17500),'A polishing scrub for smoother-feeling skin.','Buffs away dullness.','Massage gently on damp skin once or twice a week, then rinse.');
add('face-scrub','Face Scrub','skin','Cleansing',ml('Small',8000,'Large',12500),'A gentle polish for the face.','Refreshes skin that feels rough.','Use lightly once or twice a week. Avoid the eye area.');
add('body-cream','Body Cream','skin','Body',[['One size',12500]],'A rich, soft cream for your whole body.','Keeps skin soft and comfortable.','Smooth over your body after bathing.');
add('body-oil','Body Oil','skin','Body',[['One size',14000]],'A light oil that leaves your skin with a soft glow.','Adds shine and helps skin feel smooth.','Rub a few drops into slightly damp skin.');
const c=(id,name,type,sizes,desc,use,shades)=>add(id,name,'colour',type,sizes,desc,'',use,{shades});
c('foundation','Foundation','Complexion',ml('30ml',16500,'50ml',24000),'Complexion colour to wear your way.','Blend from the centre of the face outward.',SHADES);
c('concealer','Concealer','Complexion',[['One size',11000]],'Cover what you choose and leave the rest.','Tap where wanted and blend the edges.',SHADES);
c('primer','Primer','Complexion',[['One size',12000]],'A first layer that helps makeup go on smoothly.','After your moisturiser and sunscreen, spread a little over your face.');
c('setting-spray','Setting Spray','Complexion',[['One size',10500]],'A fine mist to help your makeup stay in place.','Close your eyes and mist your face after makeup.');
c('setting-powder','Setting Powder','Complexion',[['One size',13500]],'A loose powder to help makeup stay put.','Press on lightly with a puff or brush.');
c('lipstick','Lipstick','Lips',[['One size',9500]],'Colour that speaks first.','Apply from the centre of the lips outward.',LIP);
c('lip-gloss','Lip Gloss','Lips',[['One size',8000]],'Shine on its own or over lipstick.','Swipe across the lips.',LIP);
c('lip-liner','Lip Liner','Lips',[['One size',6000]],'Definition for the shape you want.','Line, then fill in as much as you like.',LIP);
c('blush','Blush','Cheeks',[['One size',11500]],'A rosy flush, as soft or as bold as you like.','Build on the cheeks in light layers.',[['Rose','#C46A68']]);
c('bronzer','Bronzer','Cheeks',[['One size',12000]],'Warmth where the sun would land.','Sweep along cheekbones and forehead.',[['Warm Bronze','#A9704A']]);
c('highlighter','Highlighter','Cheeks',[['One size',12500]],'Light, exactly where you want it.','Tap onto the high points of the face.',[['Champagne','#E6CBA8']]);
c('eyeshadow','Eyeshadow Palette','Eyes',[['12 pans',22000]],'Twelve shades from soft ivory to deep plum.','Layer light to deep, then blend.');
[['citrus','Citrus','Bright and open, like the first hour of the day.'],['floral','Floral','Soft and expressive, like something worn close.'],['green','Green','Crisp and calm, like leaves after rain.'],['woody','Woody','Grounded and warm, with quiet confidence.'],['amber','Amber','Golden and enveloping, made for evenings.'],['musk','Musk','Skin-close and understated.']].forEach(([id,f,d])=>add(id,f+' Eau de Parfum','fragrance','Eau de Parfum',ml('Small',28000,'Large',45000),d,'','Spray on pulse points.',{family:f}));
const FEATURED=['hydrating-serum','lipstick','amber','daily-moisturiser','eyeshadow','citrus','brightening-serum','lip-gloss'];

// photos supplied for these four products, shown whole
Object.assign(P.find(p=>p.id==='facial-cleanser'),{card:'facial-cleanser-card',bg:'#e9d9cb',gallery:['facial-cleanser-full','facial-cleanser-card','facial-cleanser-1','facial-cleanser-2']});
Object.assign(P.find(p=>p.id==='lip-liner'),{card:'lip-liner-card',bg:'#fdf0e2',gallery:['lip-liner-full','lip-liner-card','lip-liner-1','lip-liner-2']});
Object.assign(P.find(p=>p.id==='lipstick'),{card:'lipstick-card',bg:'#feeedd',gallery:['lipstick-full','lipstick-card','lipstick-1','lipstick-2']});
Object.assign(P.find(p=>p.id==='lip-gloss'),{card:'lip-gloss-card',bg:'#faeadb',gallery:['lip-gloss-full','lip-gloss-card','lip-gloss-1','lip-gloss-2']});

// cut out from one group photo; each has its own card, a close-up and the group shot
for(const id of ['body-cream','body-oil','primer','setting-spray'])Object.assign(P.find(p=>p.id===id),{card:id+'-card',bg:'#e8d2bc',gallery:[id+'-card',id+'-1','body-range']});

export { P as PRODUCTS, FEATURED, LIP, DEPTHS };
