import {writeFileSync} from 'node:fs';
import {shuffle} from '../src/core.mjs';
let seed=2027;const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);const bank=[];const seen=new Set();
function add(category,topic,prompt,correct,wrong,explanation,difficulty='medium',source=null){const options=shuffle([...new Set([correct,...wrong].map(String))],rng);if(options.length!==4)throw Error(prompt+' options '+options);if(seen.has(prompt))return;seen.add(prompt);bank.push({id:`${category}-${bank.filter(q=>q.category===category).length+1}`,category,topic,prompt,options,answer:options.indexOf(String(correct)),explanation,difficulty,...(source?{source}:{})});}
function num(topic,prompt,a,e,d='medium'){const step=Math.max(1,Math.round(Math.abs(a)*0.08));add('numerical',topic,prompt,a,[a+step,a-step,a+step*2],e,d);}
for(let i=1;i<=90;i++){let a=10+i*2,b=3+i%13,c=2+i%8,p=5*(1+i%12),base=20*(i+4),n=3+i%10,d=2+i%7;
 num('Basic operations',`Evaluate ${a} + ${b} × ${c}.`,a+b*c,`Multiply first: ${b} × ${c} = ${b*c}; then add ${a}.`,'easy');
 num('Basic operations',`Evaluate (${a} − ${b}) × ${c}.`,(a-b)*c,`Work inside parentheses first: ${a-b}; multiply by ${c}.`,'easy');
 num('Percentages',`What is ${p}% of ${base}?`,base*p/100,`${base} × ${p}/100 = ${base*p/100}.`,'easy');
 num('Word problems',`An item costs ₱${base}. After a ${p}% discount, how much does it cost?`,base*(100-p)/100,`Discount = ₱${base*p/100}; subtract this from ₱${base}.`);
 num('Word problems',`${n} clerks process ${n*(i+10)} forms in one hour at equal rates. How many forms can ${n+2} clerks process in one hour?`,(n+2)*(i+10),`Each clerk processes ${i+10} forms per hour; multiply by ${n+2}.`);
 num('Number sequence',`Find the next term: ${[0,1,2,3,4].map(k=>a+k*d).join(', ')}.`,a+5*d,`Add ${d} to each term.`,'easy');
 num('Number sequence',`Find the next term: ${[0,1,2,3,4].map(k=>a+k*k*d).join(', ')}.`,a+25*d,`Terms are ${a} + ${d} × n², where n starts at 0. Use n = 5.`,'hard');
 num('Word problems',`A vehicle covers ${n*(i+20)} km in ${n} hours. What is its average speed in km/h?`,i+20,`Speed = distance ÷ time = ${n*(i+20)} ÷ ${n}.`);
 num('Ratios',`Split ₱${(n+d)*(i+5)} in the ratio ${n}:${d}. How much does the first share receive?`,n*(i+5),`There are ${n+d} parts. Each is ₱${i+5}; the first share has ${n} parts.`);
 num('Word problems',`A savings account contains ₱${base*10}. It earns ${p}% simple interest in one year. What is the interest alone?`,base*10*p/100,`Interest = principal × rate × time = ${base*10} × ${p}/100 × 1.`);
 num('Basic operations',`Find x: ${c}x + ${b} = ${c*a+b}.`,a,`Subtract ${b}, then divide by ${c}.`);
 num('Fractions',`What is ${d}/${d+1} of ${ (d+1)*(i+8)}?`,d*(i+8),`Divide by ${d+1} and multiply by ${d}.`);
}
const vocab=`diligent|hardworking|careless|idle|reckless
abundant|plentiful|scarce|fragile|uncertain
concise|brief|lengthy|vague|loud
resilient|adaptable|fragile|rigid|timid
obsolete|outdated|modern|useful|recent
candid|frank|secretive|rude|silent
prudent|wise|rash|extravagant|confused
meticulous|thorough|hasty|casual|indifferent
impartial|unbiased|partial|hostile|generous
ambiguous|unclear|precise|obvious|direct
benevolent|kind|cruel|stingy|careless
coherent|logical|random|contradictory|distant
credible|believable|false|unrelated|ordinary
defer|postpone|advance|reject|announce
diminish|reduce|increase|preserve|divide
elated|delighted|gloomy|calm|worried
feasible|practicable|impossible|expensive|unnecessary
frugal|thrifty|wasteful|wealthy|generous
hostile|unfriendly|friendly|helpful|shy
inevitable|unavoidable|unlikely|optional|temporary
lenient|permissive|strict|harsh|angry
lucid|clear|confusing|dark|secret
novice|beginner|expert|leader|teacher
persevere|persist|quit|hesitate|forget
prohibit|forbid|permit|invite|request
reluctant|unwilling|eager|excited|certain
scrutinize|examine|ignore|conceal|invent
substantial|considerable|minimal|tiny|invisible
tentative|provisional|final|permanent|definite
tranquil|peaceful|noisy|agitated|crowded
verify|confirm|deny|guess|destroy
vigilant|watchful|inattentive|sleepy|unaware
adverse|unfavorable|helpful|pleasant|beneficial
augment|increase|reduce|hide|separate
comply|obey|resist|delay|question
explicit|definite|implicit|uncertain|subtle
facilitate|assist|obstruct|prevent|hinder
integrity|honesty|deception|greed|vanity
mitigate|lessen|worsen|ignore|create
pertinent|relevant|unrelated|trivial|false
redundant|unnecessary|essential|novel|rare
rectify|correct|damage|repeat|avoid
sporadic|occasional|constant|regular|continuous
superficial|shallow|deep|thorough|complete
unanimous|in full agreement|divided|uncertain|opposed
versatile|adaptable|inflexible|weak|limited
zealous|enthusiastic|apathetic|lazy|doubtful
masigasig|masipag|tamad|mahina|malungkot
marikit|maganda|pangit|marumi|maliit
matapat|totoo sa pangako|taksil|mapanlinlang|makasarili
masinop|maingat|magastos|pabaya|magulo
payapa|tahimik|magulo|maingay|malupit
marupok|madaling mabali|matibay|malakas|mabigat
salat|kulang|sagana|marami|sobra
masagana|marami|kulang|kaunti|salat
marangal|kagalang-galang|hamak|taksil|walang dangal
maliksi|mabilis kumilos|mabagal|mahina|matamlay
matiyaga|mapagtiis|mainipin|pabaya|tamad
mapagkumbaba|hindi mayabang|palalo|mapagmataas|hambog
maunawain|mapag-intindi|malupit|pabaya|makasarili
malinaw|madaling maunawaan|malabo|magulo|masalimuot`;
for(const line of vocab.split('\n')){const [w,c,...wrong]=line.split('|');const fil=vocab.split('\n').indexOf(line)>=47;add('verbal','Word meaning',fil?`Ano ang pinakamalapit na kahulugan ng “${w}”?`:`Which word is closest in meaning to “${w}”?`,c,wrong,`${w} ≈ ${c}.`,'easy');add('verbal','Word meaning',fil?`Alin ang pinakaangkop na salita para sa “${c}”?`:`Which word best matches the meaning “${c}”?`,w,wrong,`${w} means ${c}.`);}
const verbs=[['prepare','prepares','prepared','preparing'],['write','writes','wrote','writing'],['submit','submits','submitted','submitting'],['read','reads','read','reading'],['review','reviews','reviewed','reviewing'],['check','checks','checked','checking'],['organize','organizes','organized','organizing'],['record','records','recorded','recording'],['complete','completes','completed','completing'],['deliver','delivers','delivered','delivering'],['send','sends','sent','sending'],['receive','receives','received','receiving'],['examine','examines','examined','examining'],['sign','signs','signed','signing'],['file','files','filed','filing'],['print','prints','printed','printing'],['process','processes','processed','processing'],['verify','verifies','verified','verifying'],['collect','collects','collected','collecting'],['distribute','distributes','distributed','distributing']];
for(const [base,s,p,ing] of verbs){add('verbal','Sentence completion',`Every morning, the officer _____ the reports. (${base})`,s,[base,ing,`to ${base}`],`A singular subject in the simple present takes ${s}.`,'easy');add('verbal','Sentence completion',`The officers are _____ the reports now. (${base})`,ing,[base,s,`to ${base}`],`Use the -ing form with “are” to express an ongoing action.`,'easy');if(base!==p)add('verbal','Error recognition',`Which replacement fixes the verb in “Yesterday, the clerk ${base} the documents”?`,p,[base,s,ing],`Yesterday calls for the simple past: ${p}.`);add('verbal','Sentence structure',`Choose the grammatically complete sentence. (${base})`,`The clerk will ${base} the documents.`,[`The clerk will ${s} the documents.`,`The clerk will ${ing} the documents.`,`The clerk will to ${base} the documents.`],`A modal such as will is followed by the base verb ${base}.`);}
const passages=[['The library extended its hours during exam week to give students a quiet place to study. Attendance increased, especially in the evening.','Why did the library extend its hours?','To provide more study time','To reduce attendance','To replace teachers','To sell books'],['A barangay started collecting recyclable materials every Friday. Residents were asked to separate paper, plastic and metal at home.','What must residents do before collection?','Separate recyclable materials','Burn all waste','Mix every type of waste','Stop using paper'],['The office introduced an appointment system to reduce long queues. Walk-in clients can still be served if slots are available.','What can be inferred?','Walk-in service depends on available slots','Walk-ins are entirely prohibited','Appointments are unnecessary','Queues will never form again'],['Mara saved a small portion of her salary every month. When her bicycle needed repair, she paid without borrowing money.','What is the main idea?','Regular saving helps cover unexpected expenses','Borrowing is always necessary','Bicycles never need repairs','Salary should be spent immediately'],['Ang mga mag-aaral ay nagdala ng sariling lalagyan upang mabawasan ang plastik na basura sa paaralan.','Ano ang layunin ng kanilang ginawa?','Mabawasan ang plastik na basura','Dumami ang basura','Makabili ng bagong plastik','Isara ang paaralan'],['A clinic sent reminders before appointments. Fewer patients missed their scheduled visits afterward.','Which conclusion is supported?','Reminders may help reduce missed appointments','All patients attended','Reminders cause illness','Appointments are no longer needed']];
for(const [p,q,c,...w] of passages)add('verbal','Reading comprehension',`${p}\n\n${q}`,c,w,`The passage directly supports: ${c}.`);
const order=[['First, gather the required documents.','Next, check the information for errors.','Then, submit the completed form.','Finally, keep the receipt.'],['First, wash the vegetables.','Next, chop them into pieces.','Then, cook them in the pan.','Finally, serve the meal.'],['Una, basahin ang panuto.','Sumunod, sagutan ang mga tanong.','Pagkatapos, suriin ang mga sagot.','Sa huli, ipasa ang papel.'],['First, identify the problem.','Next, gather relevant evidence.','Then, evaluate possible solutions.','Finally, implement the chosen solution.']];
for(const a of order){const b=[a[2],a[0],a[3],a[1]];add('verbal','Paragraph organization',`Arrange these sentences logically:\n${b.map((x,i)=>`${i+1}. ${x}`).join('\n')}`,'2–4–1–3',['1–2–3–4','3–1–4–2','4–3–2–1'],'Follow the first, next, then, finally sequence.');}
const objects=['reports','forms','folders','receipts','letters','books','records','applications','notices','files','envelopes','certificates','invoices','permits','requests','documents'];const names=['Ana','Ben','Carlo','Dina','Ella','Francis','Gina','Hugo','Iris','Jose','Kara','Luis','Mia','Nico','Olga','Paolo','Rina','Sofia','Tomas','Vera'];
for(let i=0;i<160;i++){const a=names[i%20],b=names[(i+3+Math.floor(i/20))%20],c=names[(i+13)%20],x=objects[i%16],n=12+i,m=5+i%17,k=3+i%9;
 add('analytical','Data interpretation',`A unit processed ${n} ${x} on Monday, ${n+m} on Tuesday and ${n-k} on Wednesday. How many were processed across the three days?`,3*n+m-k,[3*n+m,3*n-k,3*n+m+k],`Add ${n} + ${n+m} + ${n-k} = ${3*n+m-k}.`);
 add('analytical','Data interpretation',`Office A received ${n*2} ${x}; Office B received ${n*2+m}; Office C received ${n*2-k}. How many more did B receive than C?`,m+k,[m,m+k+2,m+k+1],`Subtract C from B: ${n*2+m} − ${n*2-k} = ${m+k}.`);
 add('analytical','Abstract reasoning',`Find the missing term: ${[0,1,2,3].map(j=>`${String.fromCharCode(65+(i+j*(1+i%4))%26)}${n+j*k}`).join(', ')}.`,`${String.fromCharCode(65+(i+4*(1+i%4))%26)}${n+4*k}`,[`${String.fromCharCode(65+(i+4*(1+i%4)+1)%26)}${n+4*k}`,`${String.fromCharCode(65+(i+4*(1+i%4))%26)}${n+5*k}`,`${String.fromCharCode(65+(i+4*(1+i%4)+2)%26)}${n+3*k}`],`Advance letters by ${1+i%4} (wrapping after Z) and numbers by ${k}.`,'hard');
 if(a!==b&&b!==c&&a!==c)add('analytical','Logical reasoning',`${a} submitted earlier than ${b}. ${b} submitted earlier than ${c}. Who submitted last?`,c,[a,b,'Cannot be determined'],`The order is ${a}, ${b}, then ${c}.`,'easy');
}
const analogies=[['Bird','nest','Bee','hive','web','den','pond'],['Doctor','hospital','Teacher','school','book','medicine','student'],['Pen','write','Scissors','cut','fold','paint','read'],['Author','book','Composer','music','brush','stage','camera'],['Eye','see','Ear','hear','touch','smell','taste'],['Seed','plant','Egg','bird','soil','nest','shell'],['Thermometer','temperature','Clock','time','distance','weight','volume'],['Carpenter','wood','Tailor','fabric','metal','brick','glass'],['Minute','hour','Centimeter','meter','gram','liter','second'],['Puppy','dog','Kitten','cat','bird','cow','goat']];
for(const [a,b,c,d,...w] of analogies)add('analytical','Word analogy',`${a} is to ${b} as ${c} is to _____.`,d,w,`The same relationship connects ${a}/${b} and ${c}/${d}.`);
const logic=[['All librarians are employees. All employees have IDs.','All librarians have IDs.','All ID holders are librarians.','No librarian has an ID.','All employees are librarians.'],['No expired permits are valid. Permit X is expired.','Permit X is not valid.','Permit X is valid.','All permits are expired.','Permit X was never issued.'],['If a request is approved, a notice is sent. No notice was sent for request X.','Request X was not approved.','Request X was approved.','All requests are denied.','No notices are ever sent.'],['Some trainees are volunteers. All volunteers have badges.','Some trainees have badges.','All trainees are volunteers.','All trainees have badges.','No trainee has a badge.']];
for(const [p,c,...w] of logic)add('analytical','Drawing conclusions',`${p} Which conclusion necessarily follows?`,c,w,`The stated premises logically imply: ${c}.`);
for(const [p,c,...w] of [['An office adds an online form to shorten queues. Which assumption supports the plan?','Some clients can submit the form online.','All clients dislike computers.','The office will close.','All applications will be denied.'],['A school adds reading sessions to improve comprehension. Which assumption is required?','Practice can help improve reading comprehension.','All students already read perfectly.','Reading has no effect on learning.','Every book has the same content.']])add('analytical','Identifying assumptions',p,c,w,`The plan relies on the assumption that ${c.toLowerCase()}`);
const spell=`accommodation|acommodation|accomodation|accomadation
necessary|neccessary|necesary|necessery
separate|seperate|separrate|seperete
receive|recieve|receeve|receve
privilege|privelege|priviledge|privilage
committee|commitee|comittee|committe
maintenance|maintainance|maintenence|maintanance
occurrence|occurence|ocurrance|occurance
recommendation|recomendation|reccommendation|recommendasion
definitely|definately|definetly|definitly
government|goverment|governmant|govenment
bureaucracy|bureacracy|bureaucrasy|bureacrasy
calendar|calender|callendar|calandar
independent|independant|independet|indepandent
personnel|personel|personnell|perssonel
liaison|liason|liaision|liaisson
receipt|reciept|receit|receept
business|buisness|busines|bussiness
convenient|convinient|conveniant|convenent
questionnaire|questionaire|questionnair|questionnare
responsibility|responsability|responsibilty|responsibillity
attendance|attendence|atendance|attandance
excellence|excelence|excellance|excellense
professional|profesional|proffessional|professionnal
achievement|acheivement|achievment|acheevement
reference|referance|refference|referense
correspondence|correspondance|corespondence|correspondense
license|lisence|licencee|liscense
successful|succesful|successfull|sucessful
parallel|paralel|parrallel|paralell
relevant|relevent|relavent|relevantt
signature|signiture|signatue|signatture
procedure|proceddure|proceedure|procedur
beneficial|benificial|benefitial|beneficail
schedule|schedual|scedule|schedulle
certificate|certifecate|certifficate|certifacate
available|availible|avalable|avialable
assessment|assesment|assessmant|assestment
eligible|eligable|elligible|eligeble
confidential|confidencial|confidental|confidensial`;
for(const line of spell.split('\n')){const [c,...w]=line.split('|');add('clerical','Spelling',`Select the correctly spelled word. (${c.length} letters in the correct word; set ${bank.filter(q=>q.category==='clerical').length+1})`,c,w,`The correct spelling is ${c}.`,'easy');}
const surnames=['Abad','Abalos','Aguilar','Alvarez','Aquino','Bautista','Bernardo','Cabrera','Castillo','Cruz','Dela Cruz','Diaz','Domingo','Enriquez','Flores','Garcia','Gonzales','Herrera','Jimenez','Lopez','Mendoza','Morales','Navarro','Ocampo','Perez','Ramos','Reyes','Rivera','Santos','Torres'];
for(let i=0;i<130;i++){const ns=shuffle(surnames,rng).slice(0,4);const sorted=[...ns].sort((a,b)=>a.localeCompare(b,'en'));const pos=i%4;add('clerical','Filing',`Alphabetize by surname: ${ns.join(', ')}. Which comes ${['first','second','third','fourth'][pos]}?`,sorted[pos],ns.filter(n=>n!==sorted[pos]),`Alphabetical order: ${sorted.join(', ')}.`,'easy');}
const constitution='https://lawphil.net/consti/cons1987.html', ethics='https://lawphil.net/statutes/repacts/ra1989/ra_6713_1989.html', env='https://lawphil.net/statutes/repacts/ra2001/ra_9003_2001.html', udhr='https://www.un.org/en/about-us/universal-declaration-of-human-rights';
const general=`Constitution|Which branch makes national laws?|Legislative|Executive|Judicial|Civil service|Article VI vests legislative power in Congress.
Constitution|Which branch primarily executes national laws?|Executive|Legislative|Judicial|Commission on Audit|Article VII vests executive power in the President.
Constitution|Which branch exercises judicial power?|Judiciary|Congress|Cabinet|Civil Service Commission|Article VIII concerns judicial power.
Constitution|How many senators compose the Philippine Senate?|24|12|18|30|Article VI, Section 2 sets the number at 24.
Constitution|What is the regular term of a Philippine senator?|6 years|3 years|4 years|9 years|Article VI, Section 4 provides a six-year term.
Constitution|What is the regular term of a House representative?|3 years|6 years|4 years|5 years|Article VI, Section 7 provides a three-year term.
Constitution|What is the regular presidential term?|6 years|3 years|4 years|8 years|Article VII, Section 4 sets a six-year term.
Constitution|What is the minimum voting age under the Constitution?|18|16|21|25|Article V, Section 1 sets the minimum age at 18.
Constitution|Which article contains the Bill of Rights?|Article III|Article I|Article VI|Article XI|Article III protects fundamental rights.
Constitution|What does the Constitution say public office is?|A public trust|A private business|Inherited property|A personal reward|Article XI, Section 1 establishes accountability in public office.
Constitution|Which institution audits government accounts?|Commission on Audit|Senate|Civil Service Commission|Department of Justice|Article IX-D defines COA's audit authority.
Constitution|Which constitutional commission administers election laws?|Commission on Elections|Commission on Audit|Civil Service Commission|Commission on Human Rights|Article IX-C describes COMELEC's role.
Constitution|Which body is the central personnel agency of government?|Civil Service Commission|Commission on Audit|Supreme Court|Senate|Article IX-B, Section 3 identifies this function.
Constitution|What principle governs appointments in the civil service, subject to constitutional exceptions?|Merit and fitness|Family connections|Wealth alone|Political loyalty alone|Article IX-B, Section 2 establishes merit and fitness.
Constitution|Which court is the highest in the Philippine judiciary?|Supreme Court|Regional Trial Court|Court of Appeals|Sandiganbayan|Article VIII establishes the Supreme Court and lower courts.
Constitution|Which right protects people from unreasonable searches?|Security against unreasonable searches and seizures|Right to travel only|Right to vote|Right to education only|Article III, Section 2 provides this protection.
Constitution|An accused person is presumed what until proven otherwise?|Innocent|Guilty|Liable|Convicted|Article III, Section 14 protects the presumption of innocence.
Constitution|Which right protects peaceful assembly?|Freedom of expression and assembly|Right to inheritance|Right to a government job|Right to tax exemption|Article III, Section 4 protects peaceful assembly.
Constitution|Which body has the exclusive power to initiate impeachment cases?|House of Representatives|Senate|Supreme Court|Cabinet|Article XI, Section 3 assigns initiation to the House.
Constitution|Which body tries and decides impeachment cases?|Senate|House of Representatives|Civil Service Commission|Ombudsman|Article XI, Section 3 assigns trial and decision to the Senate.
Ethics|Which law establishes ethical conduct standards for public employees?|RA 6713|RA 9003|RA 8749|RA 9275|RA 6713 is the public service ethics law.
Ethics|What does SALN disclose?|Assets, liabilities and net worth|Daily attendance only|Medical records|Election preferences|RA 6713, Section 8 addresses financial disclosure.
Ethics|A clerk serves clients regardless of political affiliation. Which norm is illustrated?|Political neutrality|Simple living|Nationalism|Private enterprise|Section 4 requires services without unfair political discrimination.
Ethics|An employee prioritizes public welfare over personal gain. Which norm applies?|Commitment to public interest|Personal loyalty|Private profit|Political patronage|Section 4 prioritizes public over personal interest.
Ethics|An official avoids extravagant displays of wealth inconsistent with lawful income. Which norm applies?|Simple living|Political neutrality|Nationalism|Confidentiality|Section 4 describes modest living appropriate to position and income.
Ethics|A public employee continuously improves competence and performs duties carefully. Which norm applies?|Professionalism|Political campaigning|Private profit|Favoritism|Section 4 encourages skill, excellence and dedication.
Ethics|How soon must officials generally respond to public letters under RA 6713 Section 5?|Within 15 working days|Within 90 working days|Within one year|Only when convenient|Section 5(a) provides the 15-working-day response rule.
Ethics|A supplier offers a valuable gift in exchange for approval. What should the employee do?|Refuse the gift|Accept it secretly|Demand a bigger gift|Approve without review|Section 7 prohibits gifts connected with official duties, subject to statutory rules.
Ethics|An officer owns a financial interest in a transaction that needs their office's approval. What issue arises?|Prohibited financial interest|Automatic promotion|Mandatory award|Ordinary leave|Section 7(a) restricts financial interests in such transactions.
Ethics|What is the general annual SALN filing deadline under RA 6713?|April 30|January 1|June 30|December 31|Section 8 requires annual filing on or before April 30, subject to applicable rules.
Ethics|An office simplifies confusing procedures for citizens. Which norm is demonstrated?|Responsiveness to the public|Political loyalty|Private gain|Secrecy|Section 4 calls for understandable procedures and accessible services.
Ethics|What should an official do with confidential information acquired through office?|Avoid unauthorized disclosure or misuse|Sell it to a supplier|Post it publicly for profit|Use it to secure personal advantage|Section 7(c) restricts disclosure or misuse of confidential information.
Environment|Which law covers ecological solid waste management?|RA 9003|RA 6713|RA 9165|RA 10173|RA 9003 provides a framework for solid waste management.
Environment|Which practice supports waste management at source?|Separate recyclables and biodegradable waste|Mix all waste|Burn plastic|Dump waste in rivers|Segregation supports reuse, composting and recycling.
Environment|Which waste can commonly be composted?|Vegetable scraps|Broken glass|Used batteries|Plastic wrappers|Biodegradable plant material can decompose into compost.
Environment|What is the purpose of a materials recovery facility?|Sort and recover useful materials|Burn all waste|Mix hazardous waste with food|Store drinking water|Recovery facilities help separate and process recoverable waste.
Environment|What is a responsible way to handle reusable bags?|Use them repeatedly|Discard after every use|Burn after shopping|Throw in waterways|Reuse reduces demand for single-use materials.
Environment|Why should garbage not be dumped into waterways?|It pollutes water and may block drainage|It improves water quality|It prevents flooding|It produces clean drinking water|Waste can contaminate water and obstruct flow.
Environment|Which action prevents waste before it is created?|Avoid unnecessary packaging|Buy disposable items in bulk|Mix recyclable waste|Burn leftovers|Source reduction prevents material waste.
Human rights|What is the basic premise of universal human rights?|Every person has inherent dignity and rights|Rights depend only on wealth|Only officials have rights|Rights depend on popularity|The UDHR begins with equal dignity and rights.
Human rights|Which action exemplifies peaceful conflict resolution?|Dialogue and mediation|Threats|Retaliation|Violence|Mediation seeks mutually acceptable nonviolent outcomes.
Human rights|What does equality before the law imply?|Equal legal protection without unjust discrimination|Special immunity for wealthy people|No legal remedies|Punishment without hearing|UDHR Article 7 affirms equal protection.
Human rights|Which action respects freedom of religion?|Allow peaceful practice of different beliefs|Force everyone to adopt one religion|Punish all belief|Ban all peaceful worship|UDHR Article 18 protects freedom of thought, conscience and religion.
Human rights|What does the prohibition of torture protect?|Human dignity and bodily integrity|Tax collection|Election scheduling|Property registration|UDHR Article 5 prohibits torture and cruel treatment.
Human rights|Which approach best respects different communities?|Listen respectfully and address concerns fairly|Exclude minority voices|Spread rumors|Use intimidation|Respectful participation supports equality and peaceful dialogue.
Human rights|Which right is reflected when workers freely form an association for lawful purposes?|Freedom of association|Right to property alone|Right to travel alone|Right to privacy alone|UDHR Article 20 protects peaceful assembly and association.`;
for(const l of general.split('\n')){const [t,q,c,a,b,d,e]=l.split('|');add('general',t,q,c,[a,b,d],e,'medium',t==='Constitution'?constitution:t==='Ethics'?ethics:t==='Environment'?env:udhr);}
writeFileSync('src/questions.json',JSON.stringify(bank));console.log(bank.length,Object.fromEntries([...new Set(bank.map(q=>q.category))].map(c=>[c,bank.filter(q=>q.category===c).length])));
