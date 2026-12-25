// Customer care wording. Links are written as <a href="/path">text</a>.
export const MAIL = 'christianaolaadosu@gmail.com';
export const TEL = '08067192830';
const mail = MAIL, tel = TEL;
const care = (title, lead, sections) => ({ title, lead, sections });
const DRAFT='AURELLE is not taking real orders yet. This page shows how we plan to work and may change before we open. Last updated 25 December 2026.';
export const contact=care('Contact Us','We are happy to help with products, orders, delivery, returns or your personal information.',[
 ['Email us',mail,'Best for photos, order problems and returns.'],
 ['Call us',tel,'From outside Nigeria, dial +234 806 719 2830.'],
 ['What to tell us',['Your name','Your order number, if you have one','What happened, in your own words','A clear photo, if something arrived damaged or wrong']],
 ['Skin reactions','If a product stings, burns or causes a rash, stop using it and wash it off. If you have swelling of the face, lips or throat, or trouble breathing, get emergency medical help at once. Do not wait for our reply.']]);
export const faqs=care('FAQs','Quick answers to common questions.',[
 ['Orders and payment',[['Can I order now?','You can try it. Orders are saved, but no payment is taken and nothing is delivered yet.'],['Do I need an account?','No. You can check out without one.'],['Can I change or cancel an order?','Call or email us as soon as you can. We can change or cancel it if it has not been sent out.']]],
 ['Delivery and returns',[['How much is delivery?','Standard delivery is ₦3,000 and express delivery is ₦6,000. These are sample fees.'],['How long will it take?','See <a href="/shipping">Shipping and Delivery</a>.'],['Can I return a product?','Yes, in many cases. See <a href="/returns">Returns and Refunds</a>.']]],
 ['Products',[['How do I choose for my skin?','Take the <a href="/skin-analysis">Skin Analysis</a>. It asks easy questions and suggests a routine.'],['I do not know my shade. What do I do?','Use the <a href="/shade-finder">Shade Finder</a>. It helps even if you do not know your undertone.'],['Are the shades final?','No. They still need testing on real samples.'],['Where are the ingredients?','The lists are not final yet. Please do not buy for an allergy or sensitive skin until you can read the full list.'],['Is the Skin Analysis medical advice?','No. It helps you shop. See a skin doctor or pharmacist about skin problems.']]],
 ['Your information',[['Is my photo uploaded in the Shade Finder?','No. It stays on your device and is not saved.'],['How do I delete my information?','Delete saved addresses and beauty choices in your account. To delete your account or orders, email us. See our <a href="/privacy">Privacy Policy</a>.']]]]);
export const shipping=care('Shipping and Delivery',DRAFT,[
 ['Where we deliver','We plan to deliver across Nigeria. We do not deliver outside Nigeria yet.'],
 ['Time and cost',['Standard delivery, ₦3,000 (sample fee): 1 to 3 working days in Lagos, 3 to 7 working days in other states.','Express delivery, ₦6,000 (sample fee): the next working day in Lagos, 2 to 3 working days in other states.'],'Working days are Monday to Friday, not counting public holidays. Times start after we confirm your order.'],
 ['Following your order','We will send you an update when your order leaves us. To ask where it is, contact us with your order number.'],
 ['Delays','If we expect a delay, we will tell you and give you a new date. If the new date does not work for you, you can cancel and get your money back.'],
 ['At your door','Give a full address and a phone number we can reach. Check the parcel when it arrives. If it is opened, damaged or missing something, take a photo and tell us.']]);
export const returns=care('Returns and Refunds',DRAFT,[
 ['Changed your mind','You can ask to return a product within 7 days of delivery if it is unopened, unused, sealed and in its original box. You pay the cost of sending it back.'],
 ['Opened beauty products','For hygiene reasons, we cannot take back opened or used products just because you changed your mind.'],
 ['Damaged, faulty or wrong items','If an item is damaged, faulty, expired or not what you ordered, you can return it even if it is opened. Choose a refund or a replacement. We pay the cost of sending it back. Please tell us as soon as you notice, with your order number and a photo.'],
 ['How to return',['Email or call us first.','Wait for our return steps.','Pack the item safely and send it as we explain.']],
 ['Refunds','After we receive and check the item, we will refund you within 7 working days, to the way you paid. Your bank may take a little longer. If the item was our mistake, we also refund the delivery fee.'],
 ['Your legal rights','This policy does not reduce your rights under the Federal Competition and Consumer Protection Act 2018. You can also contact the Federal Competition and Consumer Protection Commission (FCCPC).']]);
export const privacy=care('Privacy Policy',DRAFT+' It explains, in plain words, what happens to your information.',[
 ['Who we are','AURELLE is a beauty brand. To ask about your information, use the email or phone number on this page.'],
 ['What we keep','If you create an account, we store your name, email, phone number, saved addresses and orders. Your password is stored in a scrambled form that we cannot read. If you order without an account, we store the details you type at checkout. Your bag and recent searches stay in your browser.'],
 ['Your photo','A photo you add in the Shade Finder stays on your device. It is not uploaded or saved.'],
 ['When you contact us','If you email or call, we get your contact details and what you tell us. We use them only to help you and keep records we need.'],
 ['Other services','The site may load its lettering from Google Fonts, and the company that hosts the site may process technical details such as your device and internet address.'],
 ['Cookies and newsletter','We use one cookie to keep you signed in. If you join the newsletter, we store your email address.'],
 ['Beauty choices','Your quiz answers stay in your browser while you use the site. A short summary is saved to your account only if you tick the box and save it. You can delete it in your account.'],
 ['Payments and delivery','We do not take payments yet. Before we do, we will name the payment company and update this page. We will not sell your information.'],
 ['Your choices and rights','Under the Nigeria Data Protection Act 2023, you can ask to see your information, correct it, delete it, or object to how it is used. You can withdraw consent at any time. You can also complain to the Nigeria Data Protection Commission (NDPC).'],
 ['Children','This store is meant for adults. Anyone under 18 should ask a parent or guardian before sharing information or ordering.']]);
export const terms=care('Terms and Conditions',DRAFT,[
 ['Using this site','By using this site you agree to these terms. Please do not misuse it, try to break it or copy its words and pictures without permission.'],
 ['Orders and prices','Prices are in naira and are samples for now. When we open, an order is accepted once we confirm it. If a price or stock detail is wrong, we will tell you, and you can continue or cancel with a full refund.'],
 ['Product information','We try to describe products clearly. Colours may look different on your screen. Shades and ingredient lists are not final. Read the label and patch test before use.'],
 ['Skin and shade tools','Skin Analysis and Shade Finder give shopping suggestions. They are not medical advice.'],
 ['Delivery and returns','Our <a href="/shipping">Shipping and Delivery</a> and <a href="/returns">Returns and Refunds</a> pages are part of these terms.'],
 ['Our responsibility','Nothing in these terms removes any right or protection the law gives you.'],
 ['Law','Nigerian law applies. If something goes wrong, please contact us first so we can try to fix it.'],
 ['Changes','We may update these terms. The terms shown when you order are the ones that apply to that order.']]);
