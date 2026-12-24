/* What the Seoul quest teaches. Eight places; each has a person, eight words, a dialogue choice and
   one sentence per level. Finishing a place gives back one syllable of 서·울·에·서·만·나·요. */
export const LEVELS = [
  { id:"초급", en:"Beginner", sub:"쉬운 단어와 짧은 문장", subEn:"Easy words, short sentences", sec:20 },
  { id:"중급", en:"Intermediate", sub:"생활 단어와 연결 문장", subEn:"Everyday words, linked sentences", sec:16 },
  { id:"고급", en:"Advanced", sub:"추상 단어와 긴 문장", subEn:"Abstract words, longer sentences", sec:13 },
];
export const SYLLABLES = ["서","울","에","서","만","나","요"];

// steps: "learn" word cards · ["collect", n] pick named crystals · ["hunt", n] beat letter goblins · "choose" · "order" · "boss"
export const PLACES = [
  { id:"palace", ko:"경복궁", en:"Gyeongbokgung Palace", who:"수문장", voice:{ sex:"m", pitch:.9 }, whoEn:"Palace guard", syl:0,
    words:[["궁궐","palace"],["왕","king"],["왕비","queen"],["문","door, gate"],["입구","entrance"],["사진","photo"],["표","ticket"],["한복","hanbok"]],
    intro:[["어서 오세요! 여기는 경복궁이에요.","Welcome! This is Gyeongbokgung Palace."],["그런데 글자 도깨비가 서울의 말을 훔쳐 갔어요!","But letter goblins have stolen the words of Seoul!"],["잃어버린 글자 일곱 개를 찾아 주세요.","Please find the seven missing syllables."]],
    steps:["learn",["collect",3],"choose","order"],
    choose:{ q:["안에서 사진을 찍고 싶어요. 뭐라고 물어볼까요?","You want to take photos inside. What do you ask?"], opts:["사진 찍어도 돼요?","사진 찍지 마세요.","사진이 없어요."], a:0, why:"-아/어도 돼요? asks for permission: “May I …?”" },
    order:{ "초급":["궁궐 입구가 어디예요?","Where is the palace entrance?"], "중급":["한복을 입으면 표를 안 사도 돼요.","If you wear hanbok, you don't need to buy a ticket."], "고급":["경복궁은 조선 시대에 지어진 궁궐이에요.","Gyeongbokgung is a palace built in the Joseon era."] },
    done:["대단해요! ‘서’를 찾았어요.","Amazing! You found “서”."] },
  { id:"bukchon", ko:"북촌 한옥마을", en:"Bukchon Hanok Village", who:"한옥집 할머니", voice:{ sex:"f", pitch:.85, rate:.88 }, whoEn:"Hanok grandma", syl:1,
    words:[["한옥","traditional Korean house"],["지붕","roof"],["마당","yard"],["골목","alley"],["왼쪽","left"],["오른쪽","right"],["똑바로","straight ahead"],["조용하다","to be quiet"]],
    intro:[["아이고, 어서 와요. 여기는 북촌이에요.","Oh my, come in. This is Bukchon."],["우리 마을은 사람들이 사는 곳이라 조용히 다녀야 해요.","People live here, so please walk around quietly."],["골목에서 잃어버린 말을 찾아 줄래요?","Will you look for the lost words in the alleys?"]],
    steps:["learn",["collect",4],"choose","order"],
    choose:{ q:["할머니가 “똑바로 가서 오른쪽으로 가요.”라고 했어요. 어떻게 가요?","Grandma says 똑바로 가서 오른쪽으로 가요. Which way?"], opts:["Go straight, then turn right","Turn left, then go straight","Go back to the start"], a:0, why:"똑바로 = straight ahead, 오른쪽 = right" },
    order:{ "초급":["왼쪽 골목으로 가세요.","Go into the alley on the left."], "중급":["여기는 사람들이 사는 곳이니까 조용히 해 주세요.","People live here, so please be quiet."], "고급":["한옥은 여름에는 시원하고 겨울에는 따뜻하대요.","They say hanok are cool in summer and warm in winter."] },
    done:["고마워요! ‘울’을 받아요.","Thank you! Here is “울”."] },
  { id:"hongdae", ko:"홍대", en:"Hongdae", who:"버스킹 가수", voice:{ sex:"m", pitch:1.12, rate:1.05 }, whoEn:"Street singer", syl:2,
    words:[["노래","song"],["춤","dance"],["공연","performance"],["무대","stage"],["기타","guitar"],["박수","applause"],["친구","friend"],["신나다","to be excited"]],
    intro:[["안녕하세요! 홍대에 온 걸 환영해요.","Hi! Welcome to Hongdae."],["공연을 해야 하는데 도깨비가 노래 가사를 가져갔어요.","I have a show, but goblins took my lyrics."],["도깨비 두 마리를 이기면 가사가 돌아올 거예요!","Beat two goblins and the lyrics will come back!"]],
    steps:["learn",["hunt",2],"choose","order"],
    choose:{ q:["가수가 “같이 노래할래요?”라고 물었어요. 좋다고 대답해 보세요.","The singer asks 같이 노래할래요? Say yes."], opts:["네, 좋아요!","아니요, 괜찮아요.","네, 맛있어요!"], a:0, why:"-(으)ㄹ래요? invites someone. 좋아요 accepts." },
    order:{ "초급":["우리 같이 춤을 춰요.","Let's dance together."], "중급":["공연이 끝나면 박수를 쳐 주세요.","Please applaud when the show ends."], "고급":["무대에 설 때마다 가슴이 두근거려요.","My heart pounds every time I stand on stage."] },
    done:["최고예요! ‘에’가 돌아왔어요.","You're the best! “에” is back."] },
  { id:"market", ko:"광장시장", en:"Gwangjang Market", who:"분식집 사장님", voice:{ sex:"f", pitch:.95, rate:1.05 }, whoEn:"Snack stall owner", syl:3,
    words:[["떡볶이","spicy rice cakes"],["빈대떡","mung bean pancake"],["김밥","gimbap"],["맵다","to be spicy"],["맛있다","to be delicious"],["얼마","how much"],["주문하다","to order"],["배고프다","to be hungry"]],
    intro:[["배고프죠? 광장시장에 잘 왔어요!","Hungry? You came to the right place!"],["그런데 메뉴판 글자가 다 떨어졌어요.","But all the words fell off my menu."],["말 조각을 주워 주면 떡볶이를 줄게요.","Pick up the words and I'll give you tteokbokki."]],
    steps:["learn",["collect",4],"choose","order"],
    choose:{ q:["가격이 궁금해요. 뭐라고 물어볼까요?","You want to know the price. What do you ask?"], opts:["이거 얼마예요?","이거 뭐 해요?","이거 누구예요?"], a:0, why:"얼마 = how much. 얼마예요? asks the price." },
    order:{ "초급":["떡볶이 하나 주세요.","One tteokbokki, please."], "중급":["너무 맵지 않게 해 주세요.","Please don't make it too spicy."], "고급":["빈대떡은 막걸리와 함께 먹어야 제맛이죠.","Bindaetteok tastes best with makgeolli."] },
    done:["맛있게 먹어요! ‘서’도 가져가요.","Enjoy! Take “서” too."] },
  { id:"myeongdong", ko:"명동", en:"Myeongdong", who:"옷 가게 점원", voice:{ sex:"f", pitch:1.12 }, whoEn:"Shop assistant", syl:4,
    words:[["옷","clothes"],["신발","shoes"],["모자","hat"],["선물","gift"],["싸다","to be cheap"],["비싸다","to be expensive"],["크다","to be big"],["작다","to be small"]],
    intro:[["어서 오세요, 손님! 찾으시는 거 있으세요?","Welcome! Are you looking for something?"],["저는 글자를 찾고 있어요. 도깨비가 가격표를 바꿨거든요.","I'm looking for letters. Goblins changed my price tags."],["도깨비를 이기고 말 조각도 찾아 주세요!","Beat a goblin and find the words too!"]],
    steps:["learn",["hunt",1],["collect",3],"choose","order"],
    choose:{ q:["옷이 너무 커요. 뭐라고 말할까요?","The clothes are too big. What do you say?"], opts:["더 작은 거 있어요?","더 큰 거 있어요?","더 비싼 거 있어요?"], a:0, why:"더 작은 거 = a smaller one" },
    order:{ "초급":["이 모자는 너무 비싸요.","This hat is too expensive."], "중급":["친구한테 줄 선물을 찾고 있어요.","I'm looking for a gift for a friend."], "고급":["사이즈가 안 맞으면 교환할 수 있을까요?","Could I exchange it if the size doesn't fit?"] },
    done:["감사합니다, 손님! ‘만’이에요.","Thank you! Here is “만”."] },
  { id:"hangang", ko:"한강공원", en:"Hangang Park", who:"자전거 타는 사람", voice:{ sex:"m", pitch:1.05 }, whoEn:"Cyclist", syl:5,
    words:[["강","river"],["다리","bridge, leg"],["자전거","bicycle"],["치킨","fried chicken"],["돗자리","picnic mat"],["바람","wind"],["산책하다","to take a walk"],["쉬다","to rest"]],
    intro:[["와, 바람이 시원하죠? 여기는 한강공원이에요.","Nice breeze, right? This is Hangang Park."],["치킨을 시켰는데 도깨비가 길을 막고 있어요.","I ordered chicken, but goblins are blocking the way."],["좀 도와줄래요?","Can you help me?"]],
    steps:["learn",["hunt",2],["collect",3],"choose","order"],
    choose:{ q:["친구에게 한강에 같이 가자고 말해 보세요.","Suggest going to the Han River together."], opts:["우리 한강에 갈까요?","한강에 가지 마세요.","한강에 갔어요."], a:0, why:"-(으)ㄹ까요? suggests doing something together: “Shall we …?”" },
    order:{ "초급":["강 옆에서 자전거를 타요.","I ride a bike by the river."], "중급":["날씨가 좋아서 산책하고 싶어요.","The weather is nice, so I want to take a walk."], "고급":["돗자리를 펴 놓고 바람을 쐬면 스트레스가 풀려요.","Stress melts away when I lay out a mat and enjoy the breeze."] },
    done:["덕분에 치킨이 왔어요! ‘나’를 드릴게요.","The chicken came, thanks to you! Here is “나”."] },
  { id:"gangnam", ko:"강남", en:"Gangnam", who:"바쁜 회사원", voice:{ sex:"m", rate:1.12 }, whoEn:"Busy office worker", syl:6,
    words:[["회사","company"],["회의","meeting"],["건물","building"],["지하철","subway"],["약속","appointment, promise"],["바쁘다","to be busy"],["늦다","to be late"],["퇴근하다","to leave work"]],
    intro:[["아, 늦었어요! 회의가 있는데 자료의 글자가 없어졌어요.","Oh no, I'm late! I have a meeting and my notes lost their letters."],["이 건물 근처에 도깨비가 있을 거예요.","The goblins must be near this building."],["세 마리나 있어요. 조심하세요!","There are three of them. Be careful!"]],
    steps:["learn",["hunt",3],"choose","order"],
    choose:{ q:["약속에 늦었어요. 친구에게 뭐라고 할까요?","You are late to meet a friend. What do you say?"], opts:["늦어서 미안해요.","바빠서 고마워요.","퇴근해서 반가워요."], a:0, why:"-아/어서 gives the reason: “Sorry because I'm late.”" },
    order:{ "초급":["오늘 회사에서 회의가 있어요.","I have a meeting at work today."], "중급":["길이 막히니까 지하철을 타는 게 빨라요.","The roads are jammed, so the subway is faster."], "고급":["퇴근하려던 참에 갑자기 회의가 잡혔어요.","A meeting was suddenly set just as I was about to leave."] },
    done:["살았다! 마지막 글자 ‘요’예요. 이제 남산으로 가세요!","Phew! The last one, “요”. Now go to Namsan!"] },
  { id:"namsan", ko:"남산서울타워", en:"N Seoul Tower", who:"타워 안내원", voice:{ sex:"f" }, whoEn:"Tower guide", final:true,
    words:[["야경","night view"],["별","star"],["소원","wish"],["자물쇠","lock"],["열쇠","key"],["사랑","love"],["정상","summit"],["올라가다","to go up"]],
    locked:[["여기는 남산 정상이에요. 도깨비 대왕이 타워를 막고 있어요.","This is the top of Namsan. The Goblin King is blocking the tower."],["글자 일곱 개를 모두 모아서 다시 오세요.","Come back once you have all seven syllables."]],
    intro:[["글자를 다 모았군요! 이제 문장을 만들 시간이에요.","You have them all! Time to make the sentence."],["문장을 완성하면 도깨비 대왕이 나타날 거예요.","When the sentence is complete, the Goblin King will appear."]],
    steps:["learn","final","boss"],
    done:["서울의 말이 모두 돌아왔어요. 정말 고마워요!","All the words of Seoul are back. Thank you so much!"] },
];
export const placeOf = id => PLACES.find(p => p.id === id);

export const CITIZENS = [
  ["안녕하세요!","Hello!"],["오늘 날씨가 참 좋네요.","The weather is lovely today."],["길을 잃었어요? 지도를 보세요.","Lost? Check the map."],["지하철이 제일 빨라요.","The subway is the fastest."],["한국어 잘하시네요!","Your Korean is good!"],
  ["배고파요. 시장에 갈 거예요.","I'm hungry. I'm going to the market."],["사진 좀 찍어 주세요.","Please take a photo of me."],["저기 도깨비를 조심하세요!","Watch out for that goblin!"],["커피 한잔할까요?","Shall we grab a coffee?"],["주말에 뭐 해요?","What are you doing this weekend?"],
  ["남산에서 보는 야경이 정말 예뻐요.","The night view from Namsan is beautiful."],["밥 먹었어요?","Have you eaten?"],["천천히 구경하세요.","Take your time looking around."],["우리 어디서 만날까요?","Where shall we meet?"]];

export const ITEMS = {
  sikhye:{ ko:"식혜", en:"Sweet rice drink", use:"하트 2개 회복 · +2 hearts", price:15, heal:2, eat:"마시기 / Drink" },
  tteok:{ ko:"떡볶이", en:"Spicy rice cakes", use:"하트 모두 회복 · Full hearts", price:30, heal:99, eat:"먹기 / Eat" },
  hint:{ ko:"힌트 부적", en:"Hint charm", use:"싸울 때 틀린 답 2개를 지워요 · Removes 2 wrong answers", price:12 },
};
export const levelOf = xp => { let l = 1, need = 60; while (xp >= need) { xp -= need; l++; need = 60 + (l - 1) * 30; } return { l, xp, need }; };
export const maxHp = l => Math.min(10, 5 + Math.floor((l - 1) / 2));
