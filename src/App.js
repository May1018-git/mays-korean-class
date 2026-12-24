import { lazy, Suspense, useState, useEffect, useRef, useCallback, useMemo } from "react";
import "./dashboard.css";
import "./pixel.css";
import { db } from "./firebase";
import { LoginScreen, PendingScreen, LoadingScreen, CharacterSelect, StageBanner, PixelIcon, PixelChar } from "./entry";
import { TeacherAnalytics } from "./analytics";
import { doc, getDoc, setDoc, updateDoc, deleteField, onSnapshot, runTransaction, arrayUnion } from "firebase/firestore";
import { BookOpen, FileText, Bell, BarChart3, Plus, Trash2, Send, User, GraduationCap, LogOut, Sparkles, CheckCircle, XCircle, Loader2, Megaphone, Lock, Clock, UserCheck, UserX, BookMarked, Edit3, ExternalLink, ChevronDown, ChevronUp, Download, BookText, ArrowUp, ArrowDown, Layers, RotateCcw, ArrowLeft, ArrowRight, Shuffle, FlagTriangleRight } from "lucide-react";

const DRIVE = "https://drive.google.com/drive/folders/1OL0qtkASaU_sj-VM0T79qXlef07zEseZ?usp=drive_link";
const DEFAULT_TB = [
  {id:"s0",title:"세종학당 한국어 입문 / Sejong Korean Intro",sl:"입문",lv:"beginner",desc:"한국어를 처음 시작하는 학생을 위한 입문 교재\nFor absolute beginners",ko:DRIVE,en:DRIVE},
  {id:"s1",title:"세종학당 한국어 1 / Sejong 1",sl:"1",lv:"beginner",desc:"기초 문법과 어휘를 다지는 1단계\nFoundational grammar & vocabulary",ko:DRIVE,en:DRIVE},
  {id:"s2",title:"세종학당 한국어 2 / Sejong 2",sl:"2",lv:"beginner",desc:"실생활 표현과 회화를 익히는 2단계\nEveryday expressions & conversations",ko:DRIVE,en:""},
  {id:"s3",title:"세종학당 한국어 3A / Sejong 3A",sl:"3A",lv:"intermediate",desc:"중급으로 도약하는 3A 교재\nStepping into intermediate level",ko:DRIVE,en:""},
];
const LV = {beginner:{b:"bg-emerald-100 text-emerald-700",e:"🌱",n:"초급"},intermediate:{b:"bg-amber-100 text-amber-700",e:"⭐",n:"중급"},advanced:{b:"bg-rose-100 text-rose-700",e:"🏆",n:"고급"}};
const AUTO_VOC = [
  {name:"초급1", words:[
    {word:"하나",meaning:"One (native)"},
    {word:"둘",meaning:"Two (native)"},
    {word:"셋",meaning:"Three (native)"},
    {word:"넷",meaning:"Four (native)"},
    {word:"다섯",meaning:"Five (native)"},
    {word:"여섯",meaning:"Six (native)"},
    {word:"일곱",meaning:"Seven (native)"},
    {word:"여덟",meaning:"Eight (native)"},
    {word:"아홉",meaning:"Nine (native)"},
    {word:"열",meaning:"Ten (native)"},
    {word:"백",meaning:"Hundred"},
    {word:"천",meaning:"Thousand"},
    {word:"만",meaning:"Ten thousand"},
    {word:"색깔",meaning:"Color"},
    {word:"빨강",meaning:"Red"},
    {word:"파랑",meaning:"Blue"},
    {word:"노랑",meaning:"Yellow"},
    {word:"초록",meaning:"Green"},
    {word:"검정",meaning:"Black"},
    {word:"하양",meaning:"White"},
    {word:"머리",meaning:"Head / Hair"},
    {word:"얼굴",meaning:"Face"},
    {word:"눈",meaning:"Eye"},
    {word:"코",meaning:"Nose"},
    {word:"입",meaning:"Mouth"},
    {word:"귀",meaning:"Ear"},
    {word:"손",meaning:"Hand"},
    {word:"발",meaning:"Foot"},
    {word:"팔",meaning:"Arm"},
    {word:"다리",meaning:"Leg"},
    {word:"화요일",meaning:"Tuesday"},
    {word:"수요일",meaning:"Wednesday"},
    {word:"목요일",meaning:"Thursday"},
    {word:"주",meaning:"Week"},
    {word:"년",meaning:"Year"},
    {word:"오전",meaning:"AM / Morning"},
    {word:"오후",meaning:"PM / Afternoon"},
    {word:"주말",meaning:"Weekend"},
    {word:"평일",meaning:"Weekday"},
    {word:"작년",meaning:"Last year"},
    {word:"올해",meaning:"This year"},
    {word:"내년",meaning:"Next year"},
    {word:"새벽",meaning:"Dawn"},
    {word:"빵",meaning:"Bread"},
    {word:"우유",meaning:"Milk"},
    {word:"사과",meaning:"Apple"},
    {word:"바나나",meaning:"Banana"},
    {word:"딸기",meaning:"Strawberry"},
    {word:"김치",meaning:"Kimchi"},
    {word:"라면",meaning:"Ramen"},
    {word:"치킨",meaning:"Chicken (dish)"},
    {word:"피자",meaning:"Pizza"},
    {word:"과일",meaning:"Fruit"},
    {word:"야채",meaning:"Vegetable"},
    {word:"고기",meaning:"Meat"},
    {word:"계란",meaning:"Egg"},
    {word:"설탕",meaning:"Sugar"},
    {word:"소금",meaning:"Salt"},
    {word:"차",meaning:"Tea"},
    {word:"주스",meaning:"Juice"},
    {word:"카페",meaning:"Cafe"},
    {word:"식당",meaning:"Restaurant"},
    {word:"공원",meaning:"Park"},
    {word:"도서관",meaning:"Library"},
    {word:"영화관",meaning:"Movie theater"},
    {word:"은행",meaning:"Bank"},
    {word:"우체국",meaning:"Post office"},
    {word:"호텔",meaning:"Hotel"},
    {word:"공항",meaning:"Airport"},
    {word:"버스",meaning:"Bus"},
    {word:"택시",meaning:"Taxi"},
    {word:"자전거",meaning:"Bicycle"},
    {word:"비행기",meaning:"Airplane"},
    {word:"기차",meaning:"Train"},
    {word:"배",meaning:"Boat / Ship"},
    {word:"길",meaning:"Road / Street"},
    {word:"신호등",meaning:"Traffic light"},
    {word:"쓰다",meaning:"To write / use"},
    {word:"읽다",meaning:"To read"},
    {word:"주다",meaning:"To give"},
    {word:"받다",meaning:"To receive"},
    {word:"보내다",meaning:"To send"},
    {word:"열다",meaning:"To open"},
    {word:"닫다",meaning:"To close"},
    {word:"앉다",meaning:"To sit"},
    {word:"서다",meaning:"To stand"},
    {word:"걷다",meaning:"To walk"},
    {word:"뛰다",meaning:"To run / jump"},
    {word:"입다",meaning:"To wear"},
    {word:"벗다",meaning:"To take off"},
    {word:"씻다",meaning:"To wash"},
    {word:"쉬다",meaning:"To rest"},
    {word:"길다",meaning:"To be long"},
    {word:"짧다",meaning:"To be short"},
    {word:"높다",meaning:"To be high / tall"},
    {word:"낮다",meaning:"To be low"},
    {word:"빠르다",meaning:"To be fast"},
    {word:"느리다",meaning:"To be slow"},
    {word:"뜨겁다",meaning:"To be hot (touch)"},
    {word:"차갑다",meaning:"To be cold (touch)"},
    {word:"덥다",meaning:"To be hot (weather)"},
    {word:"춥다",meaning:"To be cold (weather)"},
  ]},
  {name:"초급2", words:[
    {word:"날씨",meaning:"Weather"},
    {word:"비",meaning:"Rain"},
    {word:"눈",meaning:"Snow"},
    {word:"바람",meaning:"Wind"},
    {word:"구름",meaning:"Cloud"},
    {word:"해",meaning:"Sun"},
    {word:"달",meaning:"Moon"},
    {word:"별",meaning:"Star"},
    {word:"하늘",meaning:"Sky"},
    {word:"산",meaning:"Mountain"},
    {word:"바다",meaning:"Sea / Ocean"},
    {word:"강",meaning:"River"},
    {word:"호수",meaning:"Lake"},
    {word:"나무",meaning:"Tree"},
    {word:"꽃",meaning:"Flower"},
    {word:"풀",meaning:"Grass"},
    {word:"잎",meaning:"Leaf"},
    {word:"동물",meaning:"Animal"},
    {word:"개",meaning:"Dog"},
    {word:"고양이",meaning:"Cat"},
    {word:"새",meaning:"Bird"},
    {word:"물고기",meaning:"Fish"},
    {word:"닭",meaning:"Chicken (animal)"},
    {word:"소",meaning:"Cow"},
    {word:"돼지",meaning:"Pig"},
    {word:"말",meaning:"Horse / Speech"},
    {word:"토끼",meaning:"Rabbit"},
    {word:"곰",meaning:"Bear"},
    {word:"사자",meaning:"Lion"},
    {word:"호랑이",meaning:"Tiger"},
    {word:"형제",meaning:"Brothers"},
    {word:"자매",meaning:"Sisters"},
    {word:"부부",meaning:"Couple"},
    {word:"남편",meaning:"Husband"},
    {word:"아내",meaning:"Wife"},
    {word:"아들",meaning:"Son"},
    {word:"딸",meaning:"Daughter"},
    {word:"할아버지",meaning:"Grandfather"},
    {word:"할머니",meaning:"Grandmother"},
    {word:"손자",meaning:"Grandson"},
    {word:"손녀",meaning:"Granddaughter"},
    {word:"삼촌",meaning:"Uncle"},
    {word:"이모",meaning:"Aunt (mother's side)"},
    {word:"고모",meaning:"Aunt (father's side)"},
    {word:"사촌",meaning:"Cousin"},
    {word:"남자",meaning:"Man"},
    {word:"여자",meaning:"Woman"},
    {word:"아저씨",meaning:"Mister / middle-aged man"},
    {word:"아주머니",meaning:"Mrs. / middle-aged woman"},
    {word:"청년",meaning:"Young person"},
    {word:"노인",meaning:"Elderly person"},
    {word:"취미",meaning:"Hobby"},
    {word:"운동",meaning:"Exercise / Sports"},
    {word:"축구",meaning:"Soccer"},
    {word:"야구",meaning:"Baseball"},
    {word:"농구",meaning:"Basketball"},
    {word:"수영",meaning:"Swimming"},
    {word:"등산",meaning:"Hiking"},
    {word:"여행",meaning:"Travel"},
    {word:"영화",meaning:"Movie"},
    {word:"음악",meaning:"Music"},
    {word:"노래",meaning:"Song"},
    {word:"춤",meaning:"Dance"},
    {word:"그림",meaning:"Picture / Drawing"},
    {word:"사진",meaning:"Photo"},
    {word:"게임",meaning:"Game"},
    {word:"운전",meaning:"Driving"},
    {word:"요리",meaning:"Cooking"},
    {word:"청소",meaning:"Cleaning"},
    {word:"빨래",meaning:"Laundry"},
    {word:"쇼핑",meaning:"Shopping"},
    {word:"산책",meaning:"Walk / Stroll"},
    {word:"휴가",meaning:"Vacation"},
    {word:"생일",meaning:"Birthday"},
    {word:"파티",meaning:"Party"},
    {word:"선물",meaning:"Gift"},
    {word:"결혼",meaning:"Marriage"},
    {word:"사랑",meaning:"Love"},
    {word:"행복",meaning:"Happiness"},
    {word:"슬픔",meaning:"Sadness"},
    {word:"기쁨",meaning:"Joy"},
    {word:"걱정",meaning:"Worry"},
    {word:"두려움",meaning:"Fear"},
    {word:"화",meaning:"Anger"},
    {word:"마음",meaning:"Heart / Mind"},
    {word:"생각",meaning:"Thought"},
    {word:"꿈",meaning:"Dream"},
    {word:"희망",meaning:"Hope"},
    {word:"추억",meaning:"Memory"},
    {word:"약속",meaning:"Promise / Appointment"},
    {word:"부탁",meaning:"Favor / Request"},
    {word:"도움",meaning:"Help"},
    {word:"칭찬",meaning:"Praise"},
    {word:"인사",meaning:"Greeting"},
    {word:"대답",meaning:"Answer"},
    {word:"질문",meaning:"Question"},
    {word:"이야기",meaning:"Story"},
    {word:"소리",meaning:"Sound"},
    {word:"목소리",meaning:"Voice"},
    {word:"노력",meaning:"Effort"},
  ]},
  {name:"중급1", words:[
    {word:"직업",meaning:"Job / Occupation"},
    {word:"회의",meaning:"Meeting"},
    {word:"발표",meaning:"Presentation"},
    {word:"보고서",meaning:"Report"},
    {word:"계획",meaning:"Plan"},
    {word:"일정",meaning:"Schedule"},
    {word:"마감",meaning:"Deadline"},
    {word:"출장",meaning:"Business trip"},
    {word:"면접",meaning:"Job interview"},
    {word:"월급",meaning:"Salary"},
    {word:"직장",meaning:"Workplace"},
    {word:"동료",meaning:"Colleague"},
    {word:"사장",meaning:"Boss / President of company"},
    {word:"부장",meaning:"Manager (department head)"},
    {word:"과장",meaning:"Section chief"},
    {word:"정부",meaning:"Government"},
    {word:"대통령",meaning:"President (of country)"},
    {word:"법",meaning:"Law"},
    {word:"경찰",meaning:"Police"},
    {word:"군인",meaning:"Soldier"},
    {word:"변호사",meaning:"Lawyer"},
    {word:"교수",meaning:"Professor"},
    {word:"기자",meaning:"Reporter"},
    {word:"작가",meaning:"Writer"},
    {word:"가수",meaning:"Singer"},
    {word:"배우",meaning:"Actor"},
    {word:"사회",meaning:"Society"},
    {word:"문화",meaning:"Culture"},
    {word:"역사",meaning:"History"},
    {word:"전통",meaning:"Tradition"},
    {word:"종교",meaning:"Religion"},
    {word:"정치",meaning:"Politics"},
    {word:"경제",meaning:"Economy"},
    {word:"환경",meaning:"Environment"},
    {word:"자연",meaning:"Nature"},
    {word:"세계",meaning:"World"},
    {word:"나라",meaning:"Country"},
    {word:"도시",meaning:"City"},
    {word:"시골",meaning:"Countryside"},
    {word:"마을",meaning:"Village"},
    {word:"거리",meaning:"Street / Distance"},
    {word:"광장",meaning:"Plaza / Square"},
    {word:"건물",meaning:"Building"},
    {word:"시설",meaning:"Facility"},
    {word:"박물관",meaning:"Museum"},
    {word:"미술관",meaning:"Art gallery"},
    {word:"극장",meaning:"Theater"},
    {word:"교회",meaning:"Church"},
    {word:"절",meaning:"Buddhist temple"},
    {word:"성당",meaning:"Catholic church"},
    {word:"결정",meaning:"Decision"},
    {word:"선택",meaning:"Choice"},
    {word:"의견",meaning:"Opinion"},
    {word:"주장",meaning:"Argument / Claim"},
    {word:"토론",meaning:"Discussion"},
    {word:"회비",meaning:"Membership fee"},
    {word:"가격",meaning:"Price"},
    {word:"할인",meaning:"Discount"},
    {word:"세금",meaning:"Tax"},
    {word:"영수증",meaning:"Receipt"},
    {word:"계산",meaning:"Calculation / Payment"},
    {word:"카드",meaning:"Card"},
    {word:"현금",meaning:"Cash"},
    {word:"통장",meaning:"Bankbook"},
    {word:"저축",meaning:"Savings"},
    {word:"투자",meaning:"Investment"},
    {word:"빚",meaning:"Debt"},
    {word:"부자",meaning:"Rich person"},
    {word:"가난",meaning:"Poverty"},
    {word:"성공",meaning:"Success"},
    {word:"실패",meaning:"Failure"},
    {word:"기회",meaning:"Opportunity"},
    {word:"도전",meaning:"Challenge"},
    {word:"노력하다",meaning:"To make an effort"},
    {word:"성장하다",meaning:"To grow"},
    {word:"발전하다",meaning:"To develop"},
    {word:"변하다",meaning:"To change"},
    {word:"결정하다",meaning:"To decide"},
    {word:"선택하다",meaning:"To choose"},
    {word:"설명하다",meaning:"To explain"},
    {word:"이해하다",meaning:"To understand"},
    {word:"기억하다",meaning:"To remember"},
    {word:"잊다",meaning:"To forget"},
    {word:"느끼다",meaning:"To feel"},
    {word:"생각하다",meaning:"To think"},
    {word:"걱정하다",meaning:"To worry"},
    {word:"사랑하다",meaning:"To love"},
    {word:"미워하다",meaning:"To hate"},
    {word:"좋아하다",meaning:"To like"},
    {word:"싫어하다",meaning:"To dislike"},
    {word:"필요하다",meaning:"To be necessary"},
    {word:"가능하다",meaning:"To be possible"},
    {word:"불가능하다",meaning:"To be impossible"},
    {word:"중요하다",meaning:"To be important"},
    {word:"특별하다",meaning:"To be special"},
    {word:"평범하다",meaning:"To be ordinary"},
    {word:"친절하다",meaning:"To be kind"},
    {word:"정직하다",meaning:"To be honest"},
    {word:"똑똑하다",meaning:"To be smart"},
    {word:"게으르다",meaning:"To be lazy"},
  ]},
  {name:"중급2", words:[
    {word:"건강",meaning:"Health"},
    {word:"병",meaning:"Illness"},
    {word:"감기",meaning:"Cold (illness)"},
    {word:"열",meaning:"Fever"},
    {word:"두통",meaning:"Headache"},
    {word:"치료",meaning:"Treatment"},
    {word:"수술",meaning:"Surgery"},
    {word:"약",meaning:"Medicine"},
    {word:"주사",meaning:"Injection"},
    {word:"환자",meaning:"Patient"},
    {word:"간호사",meaning:"Nurse"},
    {word:"응급실",meaning:"Emergency room"},
    {word:"교통",meaning:"Traffic / Transportation"},
    {word:"사고",meaning:"Accident"},
    {word:"위험",meaning:"Danger"},
    {word:"안전",meaning:"Safety"},
    {word:"보호",meaning:"Protection"},
    {word:"규칙",meaning:"Rule"},
    {word:"질서",meaning:"Order"},
    {word:"평화",meaning:"Peace"},
    {word:"전쟁",meaning:"War"},
    {word:"자유",meaning:"Freedom"},
    {word:"권리",meaning:"Right (entitlement)"},
    {word:"의무",meaning:"Duty"},
    {word:"책임",meaning:"Responsibility"},
    {word:"약속하다",meaning:"To promise"},
    {word:"지키다",meaning:"To protect / keep"},
    {word:"잃다",meaning:"To lose"},
    {word:"찾다",meaning:"To find / look for"},
    {word:"얻다",meaning:"To gain / obtain"},
    {word:"만들다",meaning:"To make"},
    {word:"짓다",meaning:"To build"},
    {word:"부수다",meaning:"To break / destroy"},
    {word:"고치다",meaning:"To fix"},
    {word:"깨다",meaning:"To break (something)"},
    {word:"사용하다",meaning:"To use"},
    {word:"준비하다",meaning:"To prepare"},
    {word:"시작하다",meaning:"To start"},
    {word:"끝나다",meaning:"To end"},
    {word:"계속하다",meaning:"To continue"},
    {word:"멈추다",meaning:"To stop"},
    {word:"시도하다",meaning:"To try"},
    {word:"포기하다",meaning:"To give up"},
    {word:"도착하다",meaning:"To arrive"},
    {word:"출발하다",meaning:"To depart"},
    {word:"떠나다",meaning:"To leave"},
    {word:"돌아오다",meaning:"To return"},
    {word:"머무르다",meaning:"To stay"},
    {word:"방문하다",meaning:"To visit"},
    {word:"초대하다",meaning:"To invite"},
    {word:"환영하다",meaning:"To welcome"},
    {word:"감사하다",meaning:"To thank / appreciate"},
    {word:"미안하다",meaning:"To be sorry"},
    {word:"부끄럽다",meaning:"To be embarrassed"},
    {word:"자랑스럽다",meaning:"To be proud"},
    {word:"두렵다",meaning:"To be afraid"},
    {word:"외롭다",meaning:"To be lonely"},
    {word:"그립다",meaning:"To miss"},
    {word:"즐겁다",meaning:"To be enjoyable"},
    {word:"답답하다",meaning:"To feel stuffy / frustrated"},
    {word:"시원하다",meaning:"To feel refreshing"},
    {word:"부드럽다",meaning:"To be soft"},
    {word:"딱딱하다",meaning:"To be hard"},
    {word:"깨끗하다",meaning:"To be clean"},
    {word:"더럽다",meaning:"To be dirty"},
    {word:"조용하다",meaning:"To be quiet"},
    {word:"시끄럽다",meaning:"To be noisy"},
    {word:"가볍다",meaning:"To be light (weight)"},
    {word:"무겁다",meaning:"To be heavy"},
    {word:"두껍다",meaning:"To be thick"},
    {word:"얇다",meaning:"To be thin"},
    {word:"넓다",meaning:"To be wide"},
    {word:"좁다",meaning:"To be narrow"},
    {word:"깊다",meaning:"To be deep"},
    {word:"얕다",meaning:"To be shallow"},
    {word:"가깝다",meaning:"To be near"},
    {word:"멀다",meaning:"To be far"},
    {word:"같다",meaning:"To be same"},
    {word:"다르다",meaning:"To be different"},
    {word:"비슷하다",meaning:"To be similar"},
    {word:"예술",meaning:"Art"},
    {word:"과학",meaning:"Science"},
    {word:"기술",meaning:"Technology"},
    {word:"발명",meaning:"Invention"},
    {word:"연구",meaning:"Research"},
    {word:"실험",meaning:"Experiment"},
    {word:"자료",meaning:"Data / Material"},
    {word:"정보",meaning:"Information"},
    {word:"지식",meaning:"Knowledge"},
    {word:"경험",meaning:"Experience"},
    {word:"능력",meaning:"Ability"},
    {word:"재능",meaning:"Talent"},
    {word:"성격",meaning:"Personality"},
    {word:"태도",meaning:"Attitude"},
    {word:"습관",meaning:"Habit"},
    {word:"행동",meaning:"Behavior / Action"},
    {word:"표정",meaning:"Facial expression"},
    {word:"모양",meaning:"Shape"},
    {word:"종류",meaning:"Kind / Type"},
    {word:"부분",meaning:"Part / Portion"},
  ]},
];
const TOPIC_VOC=[
  {topic:"식당/외식",keywords:["식당","음식","외식","먹","메뉴","레스토랑","밥","점심","저녁","식사"],words:[
    {word:"메뉴판",meaning:"Menu (booklet)"},
    {word:"주문하다",meaning:"To order"},
    {word:"계산서",meaning:"Bill / Check"},
    {word:"반찬",meaning:"Side dish"},
    {word:"국물",meaning:"Broth / Soup base"},
    {word:"젓가락",meaning:"Chopsticks"},
    {word:"숟가락",meaning:"Spoon"},
    {word:"포장하다",meaning:"To take out / pack"},
    {word:"예약하다",meaning:"To make a reservation"},
    {word:"맵다",meaning:"To be spicy"},
    {word:"달다",meaning:"To be sweet"},
    {word:"짜다",meaning:"To be salty"},
    {word:"싱겁다",meaning:"To be bland"},
    {word:"쓰다",meaning:"To be bitter"},
    {word:"불고기",meaning:"Bulgogi (grilled beef)"},
    {word:"갈비",meaning:"Galbi (ribs)"},
    {word:"삼겹살",meaning:"Samgyeopsal (pork belly)"},
    {word:"된장찌개",meaning:"Doenjang jjigae (soybean paste stew)"},
    {word:"순두부찌개",meaning:"Sundubu jjigae (soft tofu stew)"},
    {word:"냉면",meaning:"Cold noodles"},
    {word:"비빔밥",meaning:"Bibimbap (mixed rice bowl)"},
    {word:"잡채",meaning:"Japchae (glass noodles)"},
    {word:"떡볶이",meaning:"Tteokbokki (spicy rice cakes)"},
    {word:"1인분",meaning:"One serving"},
    {word:"서비스",meaning:"On the house / Complimentary"},
    {word:"맛있다",meaning:"To be delicious"},
    {word:"맛없다",meaning:"To taste bad"},
    {word:"배부르다",meaning:"To be full"},
    {word:"배고프다",meaning:"To be hungry"},
    {word:"음료",meaning:"Beverage"},
  ]},
  {topic:"여행/관광",keywords:["여행","관광","여권","비자","숙소","해외","공항","투어","trip","travel"],words:[
    {word:"여권",meaning:"Passport"},
    {word:"비자",meaning:"Visa"},
    {word:"체크인",meaning:"Check-in"},
    {word:"체크아웃",meaning:"Check-out"},
    {word:"숙소",meaning:"Accommodation"},
    {word:"관광지",meaning:"Tourist spot"},
    {word:"여행사",meaning:"Travel agency"},
    {word:"지도",meaning:"Map"},
    {word:"환전",meaning:"Currency exchange"},
    {word:"환율",meaning:"Exchange rate"},
    {word:"입국심사",meaning:"Immigration check"},
    {word:"수하물",meaning:"Baggage / Luggage"},
    {word:"탑승권",meaning:"Boarding pass"},
    {word:"명소",meaning:"Famous attraction"},
    {word:"기념품",meaning:"Souvenir"},
    {word:"사진찍다",meaning:"To take a photo"},
    {word:"구경하다",meaning:"To sightsee / look around"},
    {word:"안내소",meaning:"Information center"},
    {word:"왕복",meaning:"Round trip"},
    {word:"편도",meaning:"One way"},
    {word:"투어",meaning:"Tour"},
    {word:"현지인",meaning:"Local person"},
    {word:"자유여행",meaning:"Independent travel"},
    {word:"패키지",meaning:"Package tour"},
    {word:"비수기",meaning:"Off-season"},
    {word:"성수기",meaning:"Peak season"},
    {word:"일출",meaning:"Sunrise"},
    {word:"일몰",meaning:"Sunset"},
    {word:"야경",meaning:"Night view"},
    {word:"렌트카",meaning:"Rental car"},
  ]},
  {topic:"쇼핑/패션",keywords:["쇼핑","패션","옷","의류","백화점","스타일","구매","구입","fashion","shopping"],words:[
    {word:"백화점",meaning:"Department store"},
    {word:"세일",meaning:"Sale"},
    {word:"사이즈",meaning:"Size"},
    {word:"교환하다",meaning:"To exchange"},
    {word:"환불하다",meaning:"To get a refund"},
    {word:"포인트",meaning:"Points / Rewards"},
    {word:"브랜드",meaning:"Brand"},
    {word:"유행",meaning:"Fashion trend"},
    {word:"트렌드",meaning:"Trend"},
    {word:"탈의실",meaning:"Fitting room"},
    {word:"바지",meaning:"Pants / Trousers"},
    {word:"치마",meaning:"Skirt"},
    {word:"원피스",meaning:"Dress"},
    {word:"자켓",meaning:"Jacket"},
    {word:"신발",meaning:"Shoes"},
    {word:"가방",meaning:"Bag"},
    {word:"악세서리",meaning:"Accessories"},
    {word:"목걸이",meaning:"Necklace"},
    {word:"귀걸이",meaning:"Earrings"},
    {word:"반지",meaning:"Ring"},
    {word:"무료배송",meaning:"Free shipping"},
    {word:"한정판",meaning:"Limited edition"},
    {word:"품절",meaning:"Out of stock"},
    {word:"재고",meaning:"Inventory / Stock"},
    {word:"코디",meaning:"Outfit coordination"},
    {word:"캐주얼",meaning:"Casual"},
    {word:"정장",meaning:"Formal wear / Suit"},
    {word:"어울리다",meaning:"To suit / match"},
    {word:"착용하다",meaning:"To wear"},
    {word:"핏",meaning:"Fit"},
  ]},
  {topic:"연애/관계",keywords:["연애","사랑","데이트","관계","커플","남자친구","여자친구","소개팅","썸","고백","love","dating"],words:[
    {word:"소개팅",meaning:"Blind date"},
    {word:"데이트",meaning:"Date"},
    {word:"고백하다",meaning:"To confess feelings"},
    {word:"사귀다",meaning:"To date / go out with"},
    {word:"헤어지다",meaning:"To break up"},
    {word:"짝사랑",meaning:"One-sided love / Crush"},
    {word:"썸",meaning:"Romantic tension / 'Almost dating'"},
    {word:"두근거리다",meaning:"To have a racing heart"},
    {word:"설레다",meaning:"To feel excited / flutter"},
    {word:"보고싶다",meaning:"To miss someone"},
    {word:"그리워하다",meaning:"To long for / miss"},
    {word:"질투하다",meaning:"To feel jealous"},
    {word:"다투다",meaning:"To argue / quarrel"},
    {word:"화해하다",meaning:"To make up / reconcile"},
    {word:"커플",meaning:"Couple"},
    {word:"연인",meaning:"Partner / Lover"},
    {word:"남자친구",meaning:"Boyfriend"},
    {word:"여자친구",meaning:"Girlfriend"},
    {word:"프러포즈",meaning:"Proposal"},
    {word:"기념일",meaning:"Anniversary"},
    {word:"장거리연애",meaning:"Long-distance relationship"},
    {word:"첫눈에반하다",meaning:"To fall in love at first sight"},
    {word:"밀당",meaning:"Push and pull (in dating)"},
    {word:"인연",meaning:"Fate / Connection"},
    {word:"매력",meaning:"Charm / Appeal"},
    {word:"이상형",meaning:"Ideal type"},
    {word:"솔로",meaning:"Single"},
    {word:"복잡하다",meaning:"To be complicated"},
    {word:"진지하다",meaning:"To be serious"},
    {word:"설레임",meaning:"Excitement / Flutter"},
  ]},
  {topic:"K-pop/연예",keywords:["kpop","k-pop","케이팝","아이돌","팬","콘서트","연예","한류","드라마","엔터","idol","hallyu"],words:[
    {word:"아이돌",meaning:"Idol"},
    {word:"팬클럽",meaning:"Fan club"},
    {word:"콘서트",meaning:"Concert"},
    {word:"앨범",meaning:"Album"},
    {word:"음원",meaning:"Digital music / Track"},
    {word:"뮤직비디오",meaning:"Music video"},
    {word:"안무",meaning:"Choreography"},
    {word:"데뷔",meaning:"Debut"},
    {word:"활동하다",meaning:"To promote / be active"},
    {word:"예능",meaning:"Entertainment show"},
    {word:"시청률",meaning:"TV ratings"},
    {word:"오디션",meaning:"Audition"},
    {word:"연습생",meaning:"Trainee"},
    {word:"팬미팅",meaning:"Fan meeting"},
    {word:"굿즈",meaning:"Merchandise / Goods"},
    {word:"포토카드",meaning:"Photo card"},
    {word:"스트리밍",meaning:"Streaming"},
    {word:"차트",meaning:"Chart"},
    {word:"입덕하다",meaning:"To become a fan"},
    {word:"탈덕하다",meaning:"To stop being a fan"},
    {word:"최애",meaning:"Favorite member / Bias"},
    {word:"직캠",meaning:"Fancam"},
    {word:"응원봉",meaning:"Light stick"},
    {word:"한류",meaning:"Korean Wave / Hallyu"},
    {word:"OST",meaning:"Original Soundtrack"},
    {word:"그룹",meaning:"Group"},
    {word:"리더",meaning:"Leader"},
    {word:"메인보컬",meaning:"Main vocalist"},
    {word:"래퍼",meaning:"Rapper"},
    {word:"컴백",meaning:"Comeback"},
  ]},
  {topic:"인터넷/SNS",keywords:["인터넷","sns","소셜","유튜브","인스타","온라인","미디어","앱","internet","social"],words:[
    {word:"검색하다",meaning:"To search"},
    {word:"다운로드",meaning:"Download"},
    {word:"업로드",meaning:"Upload"},
    {word:"공유하다",meaning:"To share"},
    {word:"팔로우",meaning:"Follow"},
    {word:"팔로워",meaning:"Follower"},
    {word:"게시물",meaning:"Post"},
    {word:"인플루언서",meaning:"Influencer"},
    {word:"유튜버",meaning:"YouTuber"},
    {word:"해시태그",meaning:"Hashtag"},
    {word:"알림",meaning:"Notification"},
    {word:"댓글",meaning:"Comment"},
    {word:"좋아요",meaning:"Like"},
    {word:"이모티콘",meaning:"Emoji / Emoticon"},
    {word:"비밀번호",meaning:"Password"},
    {word:"계정",meaning:"Account"},
    {word:"앱",meaning:"App"},
    {word:"업데이트",meaning:"Update"},
    {word:"와이파이",meaning:"Wi-Fi"},
    {word:"데이터",meaning:"Mobile data"},
    {word:"라이브",meaning:"Live broadcast"},
    {word:"구독자",meaning:"Subscriber"},
    {word:"조회수",meaning:"View count"},
    {word:"개인정보",meaning:"Personal information"},
    {word:"로그인",meaning:"Log in"},
    {word:"로그아웃",meaning:"Log out"},
    {word:"회원가입",meaning:"Sign up"},
    {word:"링크",meaning:"Link"},
    {word:"바이럴",meaning:"Viral"},
    {word:"블로그",meaning:"Blog"},
  ]},
  {topic:"요리/음식조리",keywords:["요리","조리","레시피","주방","부엌","만들기","cooking","recipe"],words:[
    {word:"재료",meaning:"Ingredient"},
    {word:"레시피",meaning:"Recipe"},
    {word:"냄비",meaning:"Pot"},
    {word:"프라이팬",meaning:"Frying pan"},
    {word:"칼",meaning:"Knife"},
    {word:"도마",meaning:"Cutting board"},
    {word:"볶다",meaning:"To stir-fry"},
    {word:"끓이다",meaning:"To boil"},
    {word:"굽다",meaning:"To grill / bake"},
    {word:"튀기다",meaning:"To deep-fry"},
    {word:"찌다",meaning:"To steam"},
    {word:"썰다",meaning:"To slice / cut"},
    {word:"다지다",meaning:"To mince / chop finely"},
    {word:"간을하다",meaning:"To season"},
    {word:"양념",meaning:"Seasoning / Marinade"},
    {word:"마늘",meaning:"Garlic"},
    {word:"생강",meaning:"Ginger"},
    {word:"파",meaning:"Green onion"},
    {word:"고춧가루",meaning:"Red pepper powder"},
    {word:"간장",meaning:"Soy sauce"},
    {word:"된장",meaning:"Soybean paste"},
    {word:"고추장",meaning:"Red pepper paste"},
    {word:"참기름",meaning:"Sesame oil"},
    {word:"식초",meaning:"Vinegar"},
    {word:"후추",meaning:"Black pepper"},
    {word:"밀가루",meaning:"Flour"},
    {word:"반죽하다",meaning:"To knead dough"},
    {word:"삶다",meaning:"To boil (food)"},
    {word:"식히다",meaning:"To cool down"},
    {word:"냉동하다",meaning:"To freeze"},
  ]},
  {topic:"집/생활",keywords:["집","생활","아파트","이사","주거","가구","인테리어","방","home","living"],words:[
    {word:"아파트",meaning:"Apartment"},
    {word:"원룸",meaning:"Studio apartment"},
    {word:"월세",meaning:"Monthly rent"},
    {word:"전세",meaning:"Jeonse (lump-sum deposit lease)"},
    {word:"보증금",meaning:"Security deposit"},
    {word:"집주인",meaning:"Landlord"},
    {word:"세입자",meaning:"Tenant"},
    {word:"거실",meaning:"Living room"},
    {word:"침실",meaning:"Bedroom"},
    {word:"발코니",meaning:"Balcony"},
    {word:"전등",meaning:"Light fixture"},
    {word:"에어컨",meaning:"Air conditioner"},
    {word:"냉장고",meaning:"Refrigerator"},
    {word:"세탁기",meaning:"Washing machine"},
    {word:"청소기",meaning:"Vacuum cleaner"},
    {word:"전자레인지",meaning:"Microwave"},
    {word:"이사하다",meaning:"To move (house)"},
    {word:"인테리어",meaning:"Interior design"},
    {word:"소파",meaning:"Sofa"},
    {word:"침대",meaning:"Bed"},
    {word:"책상",meaning:"Desk"},
    {word:"옷장",meaning:"Wardrobe / Closet"},
    {word:"수납",meaning:"Storage"},
    {word:"분리수거",meaning:"Waste sorting / Recycling"},
    {word:"수도세",meaning:"Water bill"},
    {word:"전기세",meaning:"Electricity bill"},
    {word:"관리비",meaning:"Maintenance fee"},
    {word:"아늑하다",meaning:"To be cozy"},
    {word:"쾌적하다",meaning:"To be comfortable / pleasant"},
    {word:"방음",meaning:"Soundproofing"},
  ]},
  {topic:"학교/교육",keywords:["학교","교육","공부","학습","수업","학생","대학","수험","시험","성적","study","school"],words:[
    {word:"과목",meaning:"Subject"},
    {word:"성적",meaning:"Grade / Score"},
    {word:"장학금",meaning:"Scholarship"},
    {word:"강의",meaning:"Lecture"},
    {word:"과제",meaning:"Assignment / Homework"},
    {word:"동아리",meaning:"Club / Society"},
    {word:"학생증",meaning:"Student ID"},
    {word:"필기하다",meaning:"To take notes"},
    {word:"복습하다",meaning:"To review"},
    {word:"예습하다",meaning:"To study in advance"},
    {word:"졸업하다",meaning:"To graduate"},
    {word:"합격하다",meaning:"To pass (an exam)"},
    {word:"불합격하다",meaning:"To fail (an exam)"},
    {word:"입학하다",meaning:"To enter school"},
    {word:"학기",meaning:"Semester"},
    {word:"방학",meaning:"School vacation"},
    {word:"교환학생",meaning:"Exchange student"},
    {word:"유학생",meaning:"International student"},
    {word:"수강신청",meaning:"Course enrollment"},
    {word:"출석",meaning:"Attendance"},
    {word:"지각하다",meaning:"To be late"},
    {word:"결석하다",meaning:"To be absent"},
    {word:"교과서",meaning:"Textbook"},
    {word:"숙제",meaning:"Homework"},
    {word:"연필",meaning:"Pencil"},
    {word:"지우개",meaning:"Eraser"},
    {word:"가위",meaning:"Scissors"},
    {word:"풀",meaning:"Glue"},
    {word:"칠판",meaning:"Blackboard"},
    {word:"시험공부",meaning:"Exam preparation"},
  ]},
  {topic:"스포츠/운동",keywords:["스포츠","운동","체육","헬스","피트니스","체력","선수","경기","sport","fitness"],words:[
    {word:"헬스장",meaning:"Gym"},
    {word:"트레이너",meaning:"Trainer"},
    {word:"운동복",meaning:"Sportswear"},
    {word:"스트레칭",meaning:"Stretching"},
    {word:"준비운동",meaning:"Warm-up exercise"},
    {word:"마라톤",meaning:"Marathon"},
    {word:"배드민턴",meaning:"Badminton"},
    {word:"탁구",meaning:"Table tennis"},
    {word:"골프",meaning:"Golf"},
    {word:"테니스",meaning:"Tennis"},
    {word:"볼링",meaning:"Bowling"},
    {word:"스키",meaning:"Skiing"},
    {word:"서핑",meaning:"Surfing"},
    {word:"필라테스",meaning:"Pilates"},
    {word:"요가",meaning:"Yoga"},
    {word:"근육",meaning:"Muscle"},
    {word:"유산소",meaning:"Cardio / Aerobic exercise"},
    {word:"무산소",meaning:"Anaerobic exercise"},
    {word:"경기",meaning:"Match / Game"},
    {word:"선수",meaning:"Player / Athlete"},
    {word:"감독",meaning:"Coach / Director"},
    {word:"응원하다",meaning:"To cheer for"},
    {word:"우승하다",meaning:"To win (championship)"},
    {word:"기록",meaning:"Record"},
    {word:"훈련하다",meaning:"To train"},
    {word:"부상",meaning:"Injury"},
    {word:"회복하다",meaning:"To recover"},
    {word:"다이어트",meaning:"Diet"},
    {word:"몸무게",meaning:"Body weight"},
    {word:"칼로리",meaning:"Calorie"},
  ]},
];
// Flashcard decks, taken verbatim from the teacher's own uploaded vocab sets (text only, no art).
// Level word bank for the 단어장 "레벨 단어 추가" button. Kept free of words in AUTO_VOC/TOPIC_VOC/FLASH_DECKS.
const LEVEL_VOC = {
  "초급1":[
    {word:"저",meaning:"I (humble)"},
    {word:"우리",meaning:"we / our"},
    {word:"이름",meaning:"name"},
    {word:"학생",meaning:"student"},
    {word:"선생님",meaning:"teacher"},
    {word:"회사원",meaning:"office worker"},
    {word:"의사",meaning:"doctor"},
    {word:"친구",meaning:"friend"},
    {word:"가족",meaning:"family"},
    {word:"아버지",meaning:"father"},
    {word:"어머니",meaning:"mother"},
    {word:"형",meaning:"older brother (for males)"},
    {word:"오빠",meaning:"older brother (for females)"},
    {word:"누나",meaning:"older sister (for males)"},
    {word:"언니",meaning:"older sister (for females)"},
    {word:"동생",meaning:"younger sibling"},
    {word:"책",meaning:"book"},
    {word:"공책",meaning:"notebook"},
    {word:"볼펜",meaning:"ballpoint pen"},
    {word:"의자",meaning:"chair"},
    {word:"시계",meaning:"clock / watch"},
    {word:"휴대폰",meaning:"cell phone"},
    {word:"컴퓨터",meaning:"computer"},
    {word:"우산",meaning:"umbrella"},
    {word:"물",meaning:"water"},
    {word:"밥",meaning:"rice / meal"},
    {word:"커피",meaning:"coffee"},
    {word:"학교",meaning:"school"},
    {word:"집",meaning:"house / home"},
    {word:"화장실",meaning:"restroom"},
    {word:"교실",meaning:"classroom"},
    {word:"편의점",meaning:"convenience store"},
    {word:"시장",meaning:"market"},
    {word:"병원",meaning:"hospital"},
    {word:"약국",meaning:"pharmacy"},
    {word:"지하철",meaning:"subway"},
    {word:"오늘",meaning:"today"},
    {word:"어제",meaning:"yesterday"},
    {word:"내일",meaning:"tomorrow"},
    {word:"지금",meaning:"now"},
    {word:"아침",meaning:"morning / breakfast"},
    {word:"점심",meaning:"lunch"},
    {word:"저녁",meaning:"evening / dinner"},
    {word:"월요일",meaning:"Monday"},
    {word:"금요일",meaning:"Friday"},
    {word:"일요일",meaning:"Sunday"},
    {word:"가다",meaning:"to go"},
    {word:"오다",meaning:"to come"},
    {word:"먹다",meaning:"to eat"},
    {word:"마시다",meaning:"to drink"},
    {word:"보다",meaning:"to see / watch"},
    {word:"자다",meaning:"to sleep"},
    {word:"일어나다",meaning:"to get up"},
    {word:"공부하다",meaning:"to study"},
    {word:"일하다",meaning:"to work"},
    {word:"만나다",meaning:"to meet"},
    {word:"사다",meaning:"to buy"},
    {word:"좋다",meaning:"to be good"},
    {word:"크다",meaning:"to be big"},
    {word:"작다",meaning:"to be small"},
    {word:"많다",meaning:"to be many / much"},
    {word:"적다",meaning:"to be few / little"},
    {word:"싸다",meaning:"to be cheap"},
    {word:"비싸다",meaning:"to be expensive"},
    {word:"재미있다",meaning:"to be fun"},
    {word:"있다",meaning:"to exist / have"},
    {word:"없다",meaning:"to not exist / not have"},
    {word:"여기",meaning:"here"},
    {word:"거기",meaning:"there"},
    {word:"저기",meaning:"over there"},
    {word:"누구",meaning:"who"},
    {word:"뭐",meaning:"what"},
    {word:"어디",meaning:"where"},
    {word:"언제",meaning:"when"},
    {word:"얼마",meaning:"how much"}
  ],
  "초급2":[
    {word:"감기약",meaning:"cold medicine"},
    {word:"열이 나다",meaning:"to have a fever"},
    {word:"기침",meaning:"cough"},
    {word:"목",meaning:"throat / neck"},
    {word:"허리",meaning:"lower back / waist"},
    {word:"병원에 가다",meaning:"to go to the hospital"},
    {word:"아프다",meaning:"to be sick / hurt"},
    {word:"낫다",meaning:"to recover"},
    {word:"푹 쉬다",meaning:"to rest well"},
    {word:"날씨가 맑다",meaning:"weather is clear"},
    {word:"흐리다",meaning:"to be cloudy"},
    {word:"눈이 오다",meaning:"to snow"},
    {word:"비가 그치다",meaning:"rain stops"},
    {word:"봄",meaning:"spring"},
    {word:"여름",meaning:"summer"},
    {word:"가을",meaning:"autumn"},
    {word:"겨울",meaning:"winter"},
    {word:"따뜻하다",meaning:"to be warm"},
    {word:"쌀쌀하다",meaning:"to be chilly"},
    {word:"소포",meaning:"parcel"},
    {word:"편지",meaning:"letter"},
    {word:"주소",meaning:"address"},
    {word:"우표",meaning:"stamp"},
    {word:"갈아타다",meaning:"to transfer (transport)"},
    {word:"내리다",meaning:"to get off"},
    {word:"타다",meaning:"to get on / ride"},
    {word:"정류장",meaning:"bus stop"},
    {word:"역",meaning:"station"},
    {word:"걸리다",meaning:"to take (time)"},
    {word:"옆",meaning:"beside"},
    {word:"앞",meaning:"front"},
    {word:"뒤",meaning:"back"},
    {word:"위",meaning:"top / above"},
    {word:"아래",meaning:"below"},
    {word:"안",meaning:"inside"},
    {word:"밖",meaning:"outside"},
    {word:"사이",meaning:"between"},
    {word:"오른쪽",meaning:"right side"},
    {word:"왼쪽",meaning:"left side"},
    {word:"똑바로",meaning:"straight"},
    {word:"건너다",meaning:"to cross"},
    {word:"전화하다",meaning:"to make a phone call"},
    {word:"전화번호",meaning:"phone number"},
    {word:"문자",meaning:"text message"},
    {word:"바꿔 주다",meaning:"to put someone on (phone)"},
    {word:"잠깐만요",meaning:"just a moment"},
    {word:"다시",meaning:"again"},
    {word:"같이",meaning:"together"},
    {word:"혼자",meaning:"alone"},
    {word:"자주",meaning:"often"},
    {word:"가끔",meaning:"sometimes"},
    {word:"보통",meaning:"usually"},
    {word:"항상",meaning:"always"},
    {word:"전혀",meaning:"not at all"},
    {word:"벌써",meaning:"already"},
    {word:"아직",meaning:"yet / still"},
    {word:"빨리",meaning:"quickly"},
    {word:"천천히",meaning:"slowly"},
    {word:"조금",meaning:"a little"},
    {word:"아주",meaning:"very"},
    {word:"제일",meaning:"the most"},
    {word:"더",meaning:"more"},
    {word:"덜",meaning:"less"},
    {word:"그래서",meaning:"so / therefore"},
    {word:"그런데",meaning:"by the way / but"},
    {word:"그리고",meaning:"and"},
    {word:"하지만",meaning:"however"},
    {word:"배우다",meaning:"to learn"},
    {word:"가르치다",meaning:"to teach"},
    {word:"알다",meaning:"to know"},
    {word:"모르다",meaning:"to not know"},
    {word:"기다리다",meaning:"to wait"}
  ],
  "중급1":[
    {word:"경험하다",meaning:"to experience"},
    {word:"적응하다",meaning:"to adapt"},
    {word:"익숙하다",meaning:"to be familiar"},
    {word:"낯설다",meaning:"to be unfamiliar"},
    {word:"어색하다",meaning:"to be awkward"},
    {word:"실수하다",meaning:"to make a mistake"},
    {word:"후회하다",meaning:"to regret"},
    {word:"고민하다",meaning:"to agonize over"},
    {word:"상담하다",meaning:"to consult"},
    {word:"조언",meaning:"advice"},
    {word:"해결하다",meaning:"to solve"},
    {word:"문제점",meaning:"problem / drawback"},
    {word:"장점",meaning:"advantage"},
    {word:"단점",meaning:"disadvantage"},
    {word:"비교하다",meaning:"to compare"},
    {word:"차이",meaning:"difference"},
    {word:"공통점",meaning:"common point"},
    {word:"대부분",meaning:"most"},
    {word:"특히",meaning:"especially"},
    {word:"게다가",meaning:"moreover"},
    {word:"반면에",meaning:"on the other hand"},
    {word:"예를 들면",meaning:"for example"},
    {word:"결국",meaning:"in the end"},
    {word:"드디어",meaning:"finally"},
    {word:"갑자기",meaning:"suddenly"},
    {word:"우연히",meaning:"by chance"},
    {word:"일부러",meaning:"on purpose"},
    {word:"마침",meaning:"just in time"},
    {word:"점점",meaning:"gradually"},
    {word:"훨씬",meaning:"by far / much more"},
    {word:"꽤",meaning:"quite"},
    {word:"상당히",meaning:"considerably"},
    {word:"분위기",meaning:"atmosphere"},
    {word:"인상",meaning:"impression"},
    {word:"관계",meaning:"relationship"},
    {word:"소통하다",meaning:"to communicate"},
    {word:"오해하다",meaning:"to misunderstand"},
    {word:"사과하다",meaning:"to apologize"},
    {word:"용서하다",meaning:"to forgive"},
    {word:"배려하다",meaning:"to be considerate"},
    {word:"예의",meaning:"manners"},
    {word:"어른",meaning:"elder / adult"},
    {word:"존댓말",meaning:"honorific speech"},
    {word:"반말",meaning:"casual speech"},
    {word:"신청하다",meaning:"to apply"},
    {word:"취소하다",meaning:"to cancel"},
    {word:"연기하다",meaning:"to postpone"},
    {word:"변경하다",meaning:"to change"},
    {word:"확인하다",meaning:"to confirm / check"},
    {word:"연락하다",meaning:"to contact"},
    {word:"알리다",meaning:"to inform"},
    {word:"참석하다",meaning:"to attend"},
    {word:"불참하다",meaning:"to be absent"},
    {word:"모임",meaning:"gathering"},
    {word:"행사",meaning:"event"},
    {word:"축제",meaning:"festival"},
    {word:"명절",meaning:"traditional holiday"},
    {word:"설날",meaning:"Lunar New Year"},
    {word:"추석",meaning:"Chuseok (harvest festival)"},
    {word:"세배",meaning:"New Year's bow"},
    {word:"차례",meaning:"ancestral rite"},
    {word:"줄을 서다",meaning:"to stand in line"},
    {word:"붐비다",meaning:"to be crowded"},
    {word:"한가하다",meaning:"to be free / not busy"},
    {word:"바쁘다",meaning:"to be busy"},
    {word:"지루하다",meaning:"to be boring"},
    {word:"신나다",meaning:"to be excited"},
    {word:"속상하다",meaning:"to be upset"},
    {word:"당황하다",meaning:"to be flustered"}
  ],
  "중급2":[
    {word:"영향을 미치다",meaning:"to have an influence"},
    {word:"원인",meaning:"cause"},
    {word:"결과",meaning:"result"},
    {word:"효과",meaning:"effect"},
    {word:"현상",meaning:"phenomenon"},
    {word:"증가하다",meaning:"to increase"},
    {word:"감소하다",meaning:"to decrease"},
    {word:"줄어들다",meaning:"to shrink / decrease"},
    {word:"늘어나다",meaning:"to grow / increase"},
    {word:"차지하다",meaning:"to occupy / account for"},
    {word:"비율",meaning:"ratio / proportion"},
    {word:"조사하다",meaning:"to investigate / survey"},
    {word:"응답자",meaning:"respondent"},
    {word:"통계",meaning:"statistics"},
    {word:"나타나다",meaning:"to appear / show"},
    {word:"꾸준히",meaning:"steadily"},
    {word:"급격히",meaning:"rapidly"},
    {word:"평균",meaning:"average"},
    {word:"대상",meaning:"target / subject"},
    {word:"기준",meaning:"standard / criterion"},
    {word:"제도",meaning:"system / institution"},
    {word:"정책",meaning:"policy"},
    {word:"시행하다",meaning:"to implement"},
    {word:"도입하다",meaning:"to introduce (a system)"},
    {word:"혜택",meaning:"benefit"},
    {word:"지원하다",meaning:"to support / apply"},
    {word:"부담",meaning:"burden"},
    {word:"비용",meaning:"cost"},
    {word:"절약하다",meaning:"to save (money)"},
    {word:"낭비하다",meaning:"to waste"},
    {word:"소비",meaning:"consumption"},
    {word:"생산",meaning:"production"},
    {word:"수입",meaning:"import / income"},
    {word:"수출",meaning:"export"},
    {word:"물가",meaning:"prices (cost of living)"},
    {word:"오르다",meaning:"to rise"},
    {word:"일자리",meaning:"job"},
    {word:"취업",meaning:"getting a job"},
    {word:"실업",meaning:"unemployment"},
    {word:"퇴직",meaning:"retirement"},
    {word:"승진",meaning:"promotion"},
    {word:"야근",meaning:"overtime work"},
    {word:"업무",meaning:"duties / tasks"},
    {word:"담당하다",meaning:"to be in charge of"},
    {word:"협력하다",meaning:"to cooperate"},
    {word:"갈등",meaning:"conflict"},
    {word:"타협하다",meaning:"to compromise"},
    {word:"설득하다",meaning:"to persuade"},
    {word:"반대하다",meaning:"to oppose"},
    {word:"찬성하다",meaning:"to agree / be in favor"},
    {word:"입장",meaning:"position / stance"},
    {word:"견해",meaning:"view / opinion"},
    {word:"근거",meaning:"basis / grounds"},
    {word:"주장하다",meaning:"to claim / argue"},
    {word:"강조하다",meaning:"to emphasize"},
    {word:"지적하다",meaning:"to point out"},
    {word:"제안하다",meaning:"to suggest"},
    {word:"요구하다",meaning:"to demand"},
    {word:"거절하다",meaning:"to refuse"},
    {word:"받아들이다",meaning:"to accept"},
    {word:"극복하다",meaning:"to overcome"}
  ],
  "중급3":[
    {word:"저출산",meaning:"low birth rate"},
    {word:"고령화",meaning:"aging (society)"},
    {word:"1인 가구",meaning:"single-person household"},
    {word:"맞벌이",meaning:"dual-income"},
    {word:"육아",meaning:"childcare"},
    {word:"세대 차이",meaning:"generation gap"},
    {word:"다문화",meaning:"multicultural"},
    {word:"차별",meaning:"discrimination"},
    {word:"편견",meaning:"prejudice"},
    {word:"평등",meaning:"equality"},
    {word:"인권",meaning:"human rights"},
    {word:"기후 변화",meaning:"climate change"},
    {word:"지구 온난화",meaning:"global warming"},
    {word:"미세먼지",meaning:"fine dust"},
    {word:"오염",meaning:"pollution"},
    {word:"재활용",meaning:"recycling"},
    {word:"일회용품",meaning:"disposable products"},
    {word:"에너지",meaning:"energy"},
    {word:"절감하다",meaning:"to cut down / reduce"},
    {word:"보존하다",meaning:"to preserve"},
    {word:"멸종",meaning:"extinction"},
    {word:"자원",meaning:"resources"},
    {word:"인공지능",meaning:"artificial intelligence"},
    {word:"디지털",meaning:"digital"},
    {word:"온라인 수업",meaning:"online class"},
    {word:"원격 근무",meaning:"remote work"},
    {word:"개인주의",meaning:"individualism"},
    {word:"공동체",meaning:"community"},
    {word:"봉사",meaning:"volunteer service"},
    {word:"기부하다",meaning:"to donate"},
    {word:"여론",meaning:"public opinion"},
    {word:"언론",meaning:"the press / media"},
    {word:"보도하다",meaning:"to report (news)"},
    {word:"사실",meaning:"fact"},
    {word:"가짜 뉴스",meaning:"fake news"},
    {word:"신뢰",meaning:"trust"},
    {word:"비판하다",meaning:"to criticize"},
    {word:"논란",meaning:"controversy"},
    {word:"해소하다",meaning:"to resolve / relieve"},
    {word:"방안",meaning:"measure / plan"},
    {word:"대책",meaning:"countermeasure"},
    {word:"노력을 기울이다",meaning:"to make efforts"},
    {word:"관심을 가지다",meaning:"to take interest"},
    {word:"필수적이다",meaning:"to be essential"},
    {word:"불가피하다",meaning:"to be inevitable"},
    {word:"바람직하다",meaning:"to be desirable"},
    {word:"심각하다",meaning:"to be serious"},
    {word:"뚜렷하다",meaning:"to be distinct"},
    {word:"막대하다",meaning:"to be enormous"},
    {word:"다양하다",meaning:"to be diverse"},
    {word:"효율적",meaning:"efficient"},
    {word:"적극적",meaning:"active / proactive"},
    {word:"소극적",meaning:"passive"},
    {word:"긍정적",meaning:"positive"},
    {word:"부정적",meaning:"negative"},
    {word:"객관적",meaning:"objective"},
    {word:"주관적",meaning:"subjective"},
    {word:"전반적",meaning:"overall"},
    {word:"장기적",meaning:"long-term"},
    {word:"단기적",meaning:"short-term"}
  ],
  "고급1":[
    {word:"간과하다",meaning:"to overlook"},
    {word:"감수하다",meaning:"to put up with (risk)"},
    {word:"견지하다",meaning:"to uphold (a position)"},
    {word:"고수하다",meaning:"to stick to"},
    {word:"규명하다",meaning:"to investigate / clarify"},
    {word:"도모하다",meaning:"to seek / promote"},
    {word:"모색하다",meaning:"to seek (a way)"},
    {word:"배제하다",meaning:"to exclude"},
    {word:"부각되다",meaning:"to be highlighted"},
    {word:"수반하다",meaning:"to entail / accompany"},
    {word:"야기하다",meaning:"to cause / bring about"},
    {word:"양산하다",meaning:"to mass-produce / generate"},
    {word:"역설하다",meaning:"to stress / argue strongly"},
    {word:"완화하다",meaning:"to ease / mitigate"},
    {word:"유발하다",meaning:"to induce / trigger"},
    {word:"일컫다",meaning:"to call / refer to"},
    {word:"저해하다",meaning:"to hinder"},
    {word:"조성하다",meaning:"to create (an environment)"},
    {word:"초래하다",meaning:"to bring about (negative)"},
    {word:"촉진하다",meaning:"to promote / accelerate"},
    {word:"추구하다",meaning:"to pursue"},
    {word:"충족하다",meaning:"to satisfy / meet"},
    {word:"표방하다",meaning:"to profess / advocate"},
    {word:"함양하다",meaning:"to cultivate (character)"},
    {word:"확산되다",meaning:"to spread"},
    {word:"간주하다",meaning:"to regard as"},
    {word:"대두되다",meaning:"to emerge (issue)"},
    {word:"맞물리다",meaning:"to be interlinked"},
    {word:"아우르다",meaning:"to encompass"},
    {word:"엇갈리다",meaning:"to be divided (opinions)"},
    {word:"뒷받침하다",meaning:"to back up / support"},
    {word:"가속화",meaning:"acceleration"},
    {word:"양극화",meaning:"polarization"},
    {word:"불확실성",meaning:"uncertainty"},
    {word:"지속 가능성",meaning:"sustainability"},
    {word:"패러다임",meaning:"paradigm"},
    {word:"맥락",meaning:"context"},
    {word:"관점",meaning:"perspective"},
    {word:"시사점",meaning:"implication"},
    {word:"쟁점",meaning:"point at issue"},
    {word:"이면",meaning:"other side / hidden aspect"},
    {word:"취지",meaning:"purpose / intent"},
    {word:"전망",meaning:"outlook / prospect"},
    {word:"추세",meaning:"trend"},
    {word:"현황",meaning:"current status"},
    {word:"실태",meaning:"actual condition"},
    {word:"요인",meaning:"factor"},
    {word:"측면",meaning:"aspect"},
    {word:"역량",meaning:"competence / capability"},
    {word:"잠재력",meaning:"potential"}
  ],
  "고급2":[
    {word:"각골난망",meaning:"never forget a kindness (idiom)"},
    {word:"고진감래",meaning:"after hardship comes joy"},
    {word:"과유불급",meaning:"too much is as bad as too little"},
    {word:"금상첨화",meaning:"icing on the cake"},
    {word:"대기만성",meaning:"great talents mature late"},
    {word:"동문서답",meaning:"irrelevant answer"},
    {word:"사필귀정",meaning:"truth prevails in the end"},
    {word:"설상가상",meaning:"to make matters worse"},
    {word:"역지사지",meaning:"put oneself in another's shoes"},
    {word:"우유부단",meaning:"indecisive"},
    {word:"유비무환",meaning:"preparedness averts peril"},
    {word:"일석이조",meaning:"two birds with one stone"},
    {word:"자업자득",meaning:"you reap what you sow"},
    {word:"작심삼일",meaning:"resolution that lasts three days"},
    {word:"전화위복",meaning:"a blessing in disguise"},
    {word:"천차만별",meaning:"vastly different"},
    {word:"타산지석",meaning:"learn from others' mistakes"},
    {word:"표리부동",meaning:"two-faced"},
    {word:"발등에 불이 떨어지다",meaning:"to face an urgent matter"},
    {word:"눈코 뜰 새 없다",meaning:"to be extremely busy"},
    {word:"귀가 얇다",meaning:"to be easily persuaded"},
    {word:"손이 크다",meaning:"to be generous (portions)"},
    {word:"발이 넓다",meaning:"to have many connections"},
    {word:"입이 무겁다",meaning:"to keep secrets well"},
    {word:"배가 아프다",meaning:"to be jealous"},
    {word:"미역국을 먹다",meaning:"to fail (an exam)"},
    {word:"바가지를 쓰다",meaning:"to be ripped off"},
    {word:"시치미를 떼다",meaning:"to feign ignorance"},
    {word:"가는 말이 고와야 오는 말이 곱다",meaning:"kind words beget kind words"},
    {word:"낮말은 새가 듣고 밤말은 쥐가 듣는다",meaning:"walls have ears"},
    {word:"소 잃고 외양간 고친다",meaning:"lock the barn after the horse is gone"},
    {word:"윗물이 맑아야 아랫물이 맑다",meaning:"lead by example"},
    {word:"티끌 모아 태산",meaning:"many a little makes a mickle"},
    {word:"등잔 밑이 어둡다",meaning:"it's darkest under the lamp"},
    {word:"불을 보듯 뻔하다",meaning:"as clear as day"},
    {word:"고무적이다",meaning:"to be encouraging"},
    {word:"미흡하다",meaning:"to be insufficient"},
    {word:"막연하다",meaning:"to be vague"},
    {word:"무분별하다",meaning:"to be indiscriminate"},
    {word:"불가분",meaning:"inseparable"},
    {word:"상반되다",meaning:"to be contrary"},
    {word:"여실히",meaning:"vividly / clearly"},
    {word:"도리어",meaning:"on the contrary"},
    {word:"비단",meaning:"not only (in negation)"},
    {word:"하물며",meaning:"let alone / much less"},
    {word:"더군다나",meaning:"what's more"},
    {word:"아무쪼록",meaning:"by all means / sincerely"},
    {word:"기필코",meaning:"without fail"}
  ],
};

const FLASH_DECKS = [
  {id:"dating-relationships",name:"연애/관계 (Dating/Relationships)",words:[
    {word:"소개팅",meaning:"Blind date"},{word:"데이트",meaning:"Date"},{word:"고백하다",meaning:"To confess feelings"},
    {word:"사귀다",meaning:"To date / go out with"},{word:"헤어지다",meaning:"To break up"},{word:"짝사랑",meaning:"One-sided love / Crush"},
    {word:"썸",meaning:"Romantic tension / 'Almost dating'"},{word:"두근거리다",meaning:"To have a racing heart"},{word:"설레다",meaning:"To feel excited / flutter"},
    {word:"보고싶다",meaning:"To miss someone"},{word:"그리워하다",meaning:"To long for / miss"},{word:"질투하다",meaning:"To feel jealous"},
    {word:"다투다",meaning:"To argue / quarrel"},{word:"화해하다",meaning:"To make up / reconcile"},{word:"커플",meaning:"Couple"},
    {word:"연인",meaning:"Partner / Lover"},{word:"남자친구",meaning:"Boyfriend"},{word:"여자친구",meaning:"Girlfriend"},
    {word:"프러포즈",meaning:"Proposal"},{word:"기념일",meaning:"Anniversary"},{word:"장거리연애",meaning:"Long-distance relationship"},
    {word:"첫눈에반하다",meaning:"To fall in love at first sight"},{word:"밀당",meaning:"Push and pull (in dating)"},{word:"인연",meaning:"Fate / Connection"},
    {word:"매력",meaning:"Charm / Appeal"},{word:"이상형",meaning:"Ideal type"},{word:"솔로",meaning:"Single"},
    {word:"복잡하다",meaning:"To be complicated"},{word:"진지하다",meaning:"To be serious"},{word:"설레임",meaning:"Excitement / Flutter"},
  ]},
  {id:"travel-tourism",name:"여행/관광 (Travel/Tourism)",words:[
    {word:"여권",meaning:"Passport"},{word:"비자",meaning:"Visa"},{word:"체크인",meaning:"Check-in"},
    {word:"체크아웃",meaning:"Check-out"},{word:"숙소",meaning:"Accommodation"},{word:"관광지",meaning:"Tourist spot"},
    {word:"여행사",meaning:"Travel agency"},{word:"지도",meaning:"Map"},{word:"환전",meaning:"Currency exchange"},
    {word:"환율",meaning:"Exchange rate"},{word:"입국심사",meaning:"Immigration check"},{word:"수하물",meaning:"Baggage / Luggage"},
    {word:"탑승권",meaning:"Boarding pass"},{word:"명소",meaning:"Famous attraction"},{word:"기념품",meaning:"Souvenir"},
    {word:"사진찍다",meaning:"To take a photo"},{word:"구경하다",meaning:"To sightsee / look around"},{word:"안내소",meaning:"Information center"},
    {word:"왕복",meaning:"Round trip"},{word:"편도",meaning:"One way"},{word:"투어",meaning:"Tour"},
    {word:"현지인",meaning:"Local person"},{word:"자유여행",meaning:"Independent travel"},{word:"패키지",meaning:"Package tour"},
    {word:"비수기",meaning:"Off-season"},{word:"성수기",meaning:"Peak season"},{word:"일출",meaning:"Sunrise"},
    {word:"일몰",meaning:"Sunset"},{word:"야경",meaning:"Night view"},{word:"렌트카",meaning:"Rental car"},
  ]},
  {id:"level1-beginner",name:"초급1 (Level1 for Beginner)",words:[
    {word:"하나 1",meaning:"One (native)"},{word:"둘 2",meaning:"Two (native)"},{word:"셋 3",meaning:"Three (native)"},
    {word:"넷 4",meaning:"Four (native)"},{word:"다섯 5",meaning:"Five (native)"},{word:"여섯 6",meaning:"Six (native)"},
    {word:"일곱 7",meaning:"Seven (native)"},{word:"여덟 8",meaning:"Eight (native)"},{word:"아홉 9",meaning:"Nine (native)"},
    {word:"열 10",meaning:"Ten (native)"},{word:"백 100",meaning:"Hundred"},{word:"천 1000",meaning:"Thousand"},
    {word:"만 10000",meaning:"Ten thousand"},{word:"색깔",meaning:"Color"},{word:"빨강",meaning:"Red"},
    {word:"파랑",meaning:"Blue"},{word:"노랑",meaning:"Yellow"},{word:"초록",meaning:"Green"},
    {word:"검정",meaning:"Black"},{word:"하양",meaning:"White"},{word:"머리",meaning:"Head / Hair"},
    {word:"얼굴",meaning:"Face"},{word:"눈",meaning:"Eye"},{word:"코",meaning:"Nose"},
    {word:"입",meaning:"Mouth"},{word:"귀",meaning:"Ear"},{word:"손",meaning:"Hand"},
    {word:"발",meaning:"Foot"},{word:"팔",meaning:"Arm"},{word:"다리",meaning:"Leg"},
    {word:"화요일",meaning:"Tuesday"},{word:"수요일",meaning:"Wednesday"},{word:"목요일",meaning:"Thursday"},
    {word:"주",meaning:"Week"},{word:"년",meaning:"Year"},{word:"오전",meaning:"AM / Morning"},
    {word:"오후",meaning:"PM / Afternoon"},{word:"주말",meaning:"Weekend"},{word:"평일",meaning:"Weekday"},
    {word:"작년",meaning:"Last year"},{word:"올해",meaning:"This year"},{word:"내년",meaning:"Next year"},
    {word:"새벽",meaning:"Dawn"},{word:"빵",meaning:"Bread"},{word:"우유",meaning:"Milk"},
    {word:"사과",meaning:"Apple"},{word:"바나나",meaning:"Banana"},{word:"딸기",meaning:"Strawberry"},
    {word:"김치",meaning:"Kimchi"},{word:"라면",meaning:"Ramen"},{word:"치킨",meaning:"Chicken (dish)"},
    {word:"피자",meaning:"Pizza"},{word:"과일",meaning:"Fruit"},{word:"야채",meaning:"Vegetable"},
    {word:"고기",meaning:"Meat"},{word:"계란",meaning:"Egg"},{word:"설탕",meaning:"Sugar"},
    {word:"소금",meaning:"Salt"},{word:"차",meaning:"Tea"},{word:"주스",meaning:"Juice"},
    {word:"카페",meaning:"Cafe"},{word:"식당",meaning:"Restaurant"},{word:"공원",meaning:"Park"},
    {word:"도서관",meaning:"Library"},{word:"영화관",meaning:"Movie theater"},{word:"은행",meaning:"Bank"},
    {word:"우체국",meaning:"Post office"},{word:"호텔",meaning:"Hotel"},{word:"공항",meaning:"Airport"},
    {word:"버스",meaning:"Bus"},{word:"택시",meaning:"Taxi"},{word:"자전거",meaning:"Bicycle"},
    {word:"비행기",meaning:"Airplane"},{word:"기차",meaning:"Train"},{word:"배",meaning:"Boat / Ship"},
    {word:"길",meaning:"Road / Street"},{word:"신호등",meaning:"Traffic light"},{word:"쓰다",meaning:"To write / use"},
    {word:"읽다",meaning:"To read"},{word:"주다",meaning:"To give"},{word:"받다",meaning:"To receive"},
    {word:"보내다",meaning:"To send"},{word:"열다",meaning:"To open"},{word:"닫다",meaning:"To close"},
    {word:"앉다",meaning:"To sit"},{word:"서다",meaning:"To stand"},{word:"걷다",meaning:"To walk"},
    {word:"뛰다",meaning:"To run / jump"},{word:"입다",meaning:"To wear"},{word:"벗다",meaning:"To take off"},
    {word:"씻다",meaning:"To wash"},{word:"쉬다",meaning:"To rest"},{word:"길다",meaning:"To be long"},
    {word:"짧다",meaning:"To be short"},{word:"높다",meaning:"To be high / tall"},{word:"낮다",meaning:"To be low"},
    {word:"빠르다",meaning:"To be fast"},{word:"느리다",meaning:"To be slow"},{word:"뜨겁다",meaning:"To be hot (touch)"},
    {word:"차갑다",meaning:"To be cold (touch)"},{word:"덥다",meaning:"To be hot (weather)"},{word:"춥다",meaning:"To be cold (weather)"},
  ]},
  {id:"level2-beginner",name:"초급2 (Level2 for Beginner)",words:[
    {word:"날씨",meaning:"Weather"},{word:"비",meaning:"Rain"},{word:"눈",meaning:"Snow"},
    {word:"바람",meaning:"Wind"},{word:"구름",meaning:"Cloud"},{word:"해",meaning:"Sun"},
    {word:"달",meaning:"Moon"},{word:"별",meaning:"Star"},{word:"하늘",meaning:"Sky"},
    {word:"산",meaning:"Mountain"},{word:"바다",meaning:"Sea / Ocean"},{word:"강",meaning:"River"},
    {word:"호수",meaning:"Lake"},{word:"나무",meaning:"Tree"},{word:"꽃",meaning:"Flower"},
    {word:"풀",meaning:"Grass"},{word:"잎",meaning:"Leaf"},{word:"동물",meaning:"Animal"},
    {word:"개",meaning:"Dog"},{word:"고양이",meaning:"Cat"},{word:"새",meaning:"Bird"},
    {word:"물고기",meaning:"Fish"},{word:"닭",meaning:"Chicken (animal)"},{word:"소",meaning:"Cow"},
    {word:"돼지",meaning:"Pig"},{word:"말",meaning:"Horse / Speech"},{word:"토끼",meaning:"Rabbit"},
    {word:"곰",meaning:"Bear"},{word:"사자",meaning:"Lion"},{word:"호랑이",meaning:"Tiger"},
    {word:"형제",meaning:"Brothers"},{word:"자매",meaning:"Sisters"},{word:"부부",meaning:"Couple"},
    {word:"남편",meaning:"Husband"},{word:"아내",meaning:"Wife"},{word:"아들",meaning:"Son"},
    {word:"딸",meaning:"Daughter"},{word:"할아버지",meaning:"Grandfather"},{word:"할머니",meaning:"Grandmother"},
    {word:"손자",meaning:"Grandson"},{word:"손녀",meaning:"Granddaughter"},{word:"삼촌",meaning:"Uncle"},
    {word:"이모",meaning:"Aunt (mother's side)"},{word:"고모",meaning:"Aunt (father's side)"},{word:"사촌",meaning:"Cousin"},
    {word:"남자",meaning:"Man"},{word:"여자",meaning:"Woman"},{word:"아저씨",meaning:"Mister / middle-aged man"},
    {word:"아주머니",meaning:"Mrs. / middle-aged woman"},{word:"청년",meaning:"Young person"},{word:"노인",meaning:"Elderly person"},
    {word:"취미",meaning:"Hobby"},{word:"운동",meaning:"Exercise / Sports"},{word:"축구",meaning:"Soccer"},
    {word:"야구",meaning:"Baseball"},{word:"농구",meaning:"Basketball"},{word:"수영",meaning:"Swimming"},
    {word:"등산",meaning:"Hiking"},{word:"여행",meaning:"Travel"},{word:"영화",meaning:"Movie"},
    {word:"음악",meaning:"Music"},{word:"노래",meaning:"Song"},{word:"춤",meaning:"Dance"},
    {word:"그림",meaning:"Picture / Drawing"},{word:"사진",meaning:"Photo"},{word:"게임",meaning:"Game"},
    {word:"운전",meaning:"Driving"},{word:"요리",meaning:"Cooking"},{word:"청소",meaning:"Cleaning"},
    {word:"빨래",meaning:"Laundry"},{word:"쇼핑",meaning:"Shopping"},{word:"산책",meaning:"Walk / Stroll"},
    {word:"휴가",meaning:"Vacation"},{word:"생일",meaning:"Birthday"},{word:"파티",meaning:"Party"},
    {word:"선물",meaning:"Gift"},{word:"결혼",meaning:"Marriage"},{word:"사랑",meaning:"Love"},
    {word:"행복",meaning:"Happiness"},{word:"슬픔",meaning:"Sadness"},{word:"기쁨",meaning:"Joy"},
    {word:"걱정",meaning:"Worry"},{word:"두려움",meaning:"Fear"},{word:"화",meaning:"Anger"},
    {word:"마음",meaning:"Heart / Mind"},{word:"생각",meaning:"Thought"},{word:"꿈",meaning:"Dream"},
    {word:"희망",meaning:"Hope"},{word:"추억",meaning:"Memory"},{word:"약속",meaning:"Promise / Appointment"},
    {word:"부탁",meaning:"Favor / Request"},{word:"도움",meaning:"Help"},{word:"칭찬",meaning:"Praise"},
    {word:"인사",meaning:"Greeting"},{word:"대답",meaning:"Answer"},{word:"질문",meaning:"Question"},
    {word:"이야기",meaning:"Story"},{word:"소리",meaning:"Sound"},{word:"목소리",meaning:"Voice"},
    {word:"노력",meaning:"Effort"},
  ]},
  {id:"level1-intermediate",name:"중급1 (Level1 for Intermediate)",words:[
    {word:"직업",meaning:"Job / Occupation"},{word:"회의",meaning:"Meeting"},{word:"발표",meaning:"Presentation"},
    {word:"보고서",meaning:"Report"},{word:"계획",meaning:"Plan"},{word:"일정",meaning:"Schedule"},
    {word:"마감",meaning:"Deadline"},{word:"출장",meaning:"Business trip"},{word:"면접",meaning:"Job interview"},
    {word:"월급",meaning:"Salary"},{word:"직장",meaning:"Workplace"},{word:"동료",meaning:"Colleague"},
    {word:"사장",meaning:"Boss / President of company"},{word:"부장",meaning:"Manager (department head)"},{word:"과장",meaning:"Section chief"},
    {word:"정부",meaning:"Government"},{word:"대통령",meaning:"President (of country)"},{word:"법",meaning:"Law"},
    {word:"경찰",meaning:"Police"},{word:"군인",meaning:"Soldier"},{word:"변호사",meaning:"Lawyer"},
    {word:"교수",meaning:"Professor"},{word:"기자",meaning:"Reporter"},{word:"작가",meaning:"Writer"},
    {word:"가수",meaning:"Singer"},{word:"배우",meaning:"Actor"},{word:"사회",meaning:"Society"},
    {word:"문화",meaning:"Culture"},{word:"역사",meaning:"History"},{word:"전통",meaning:"Tradition"},
    {word:"종교",meaning:"Religion"},{word:"정치",meaning:"Politics"},{word:"경제",meaning:"Economy"},
    {word:"환경",meaning:"Environment"},{word:"자연",meaning:"Nature"},{word:"세계",meaning:"World"},
    {word:"나라",meaning:"Country"},{word:"도시",meaning:"City"},{word:"시골",meaning:"Countryside"},
    {word:"마을",meaning:"Village"},{word:"거리",meaning:"Street / Distance"},{word:"광장",meaning:"Plaza / Square"},
    {word:"건물",meaning:"Building"},{word:"시설",meaning:"Facility"},{word:"박물관",meaning:"Museum"},
    {word:"미술관",meaning:"Art gallery"},{word:"극장",meaning:"Theater"},{word:"교회",meaning:"Church"},
    {word:"절",meaning:"Buddhist temple"},{word:"성당",meaning:"Catholic church"},{word:"결정",meaning:"Decision"},
    {word:"선택",meaning:"Choice"},{word:"의견",meaning:"Opinion"},{word:"주장",meaning:"Argument / Claim"},
    {word:"토론",meaning:"Discussion"},{word:"회비",meaning:"Membership fee"},{word:"가격",meaning:"Price"},
    {word:"할인",meaning:"Discount"},{word:"세금",meaning:"Tax"},{word:"영수증",meaning:"Receipt"},
    {word:"계산",meaning:"Calculation / Payment"},{word:"카드",meaning:"Card"},{word:"현금",meaning:"Cash"},
    {word:"통장",meaning:"Bankbook"},{word:"저축",meaning:"Savings"},{word:"투자",meaning:"Investment"},
    {word:"빚",meaning:"Debt"},{word:"부자",meaning:"Rich person"},{word:"가난",meaning:"Poverty"},
    {word:"성공",meaning:"Success"},{word:"실패",meaning:"Failure"},{word:"기회",meaning:"Opportunity"},
    {word:"도전",meaning:"Challenge"},{word:"노력하다",meaning:"To make an effort"},{word:"성장하다",meaning:"To grow"},
    {word:"발전하다",meaning:"To develop"},{word:"변하다",meaning:"To change"},{word:"결정하다",meaning:"To decide"},
    {word:"선택하다",meaning:"To choose"},{word:"설명하다",meaning:"To explain"},{word:"이해하다",meaning:"To understand"},
    {word:"기억하다",meaning:"To remember"},{word:"잊다",meaning:"To forget"},{word:"느끼다",meaning:"To feel"},
    {word:"생각하다",meaning:"To think"},{word:"걱정하다",meaning:"To worry"},{word:"사랑하다",meaning:"To love"},
    {word:"미워하다",meaning:"To hate"},{word:"좋아하다",meaning:"To like"},{word:"싫어하다",meaning:"To dislike"},
    {word:"필요하다",meaning:"To be necessary"},{word:"가능하다",meaning:"To be possible"},{word:"불가능하다",meaning:"To be impossible"},
    {word:"중요하다",meaning:"To be important"},{word:"특별하다",meaning:"To be special"},{word:"평범하다",meaning:"To be ordinary"},
    {word:"친절하다",meaning:"To be kind"},{word:"정직하다",meaning:"To be honest"},{word:"똑똑하다",meaning:"To be smart"},
    {word:"게으르다",meaning:"To be lazy"},
  ]},
  {id:"level2-intermediate",name:"중급2 (Level2 for Intermediate)",words:[
    {word:"건강",meaning:"Health"},{word:"병",meaning:"Illness"},{word:"감기",meaning:"Cold (illness)"},
    {word:"열",meaning:"Fever"},{word:"두통",meaning:"Headache"},{word:"치료",meaning:"Treatment"},
    {word:"수술",meaning:"Surgery"},{word:"약",meaning:"Medicine"},{word:"주사",meaning:"Injection"},
    {word:"환자",meaning:"Patient"},{word:"간호사",meaning:"Nurse"},{word:"응급실",meaning:"Emergency room"},
    {word:"교통",meaning:"Traffic / Transportation"},{word:"사고",meaning:"Accident"},{word:"위험",meaning:"Danger"},
    {word:"안전",meaning:"Safety"},{word:"보호",meaning:"Protection"},{word:"규칙",meaning:"Rule"},
    {word:"질서",meaning:"Order"},{word:"평화",meaning:"Peace"},{word:"전쟁",meaning:"War"},
    {word:"자유",meaning:"Freedom"},{word:"권리",meaning:"Right (entitlement)"},{word:"의무",meaning:"Duty"},
    {word:"책임",meaning:"Responsibility"},{word:"약속하다",meaning:"To promise"},{word:"지키다",meaning:"To protect / keep"},
    {word:"잃다",meaning:"To lose"},{word:"찾다",meaning:"To find / look for"},{word:"얻다",meaning:"To gain / obtain"},
    {word:"만들다",meaning:"To make"},{word:"짓다",meaning:"To build"},{word:"부수다",meaning:"To break / destroy"},
    {word:"고치다",meaning:"To fix"},{word:"깨다",meaning:"To break (something)"},{word:"사용하다",meaning:"To use"},
    {word:"준비하다",meaning:"To prepare"},{word:"시작하다",meaning:"To start"},{word:"끝나다",meaning:"To end"},
    {word:"계속하다",meaning:"To continue"},{word:"멈추다",meaning:"To stop"},{word:"시도하다",meaning:"To try"},
    {word:"포기하다",meaning:"To give up"},{word:"도착하다",meaning:"To arrive"},{word:"출발하다",meaning:"To depart"},
    {word:"떠나다",meaning:"To leave"},{word:"돌아오다",meaning:"To return"},{word:"머무르다",meaning:"To stay"},
    {word:"방문하다",meaning:"To visit"},{word:"초대하다",meaning:"To invite"},{word:"환영하다",meaning:"To welcome"},
    {word:"감사하다",meaning:"To thank / appreciate"},{word:"미안하다",meaning:"To be sorry"},{word:"부끄럽다",meaning:"To be embarrassed"},
    {word:"자랑스럽다",meaning:"To be proud"},{word:"두렵다",meaning:"To be afraid"},{word:"외롭다",meaning:"To be lonely"},
    {word:"그립다",meaning:"To miss"},{word:"즐겁다",meaning:"To be enjoyable"},{word:"답답하다",meaning:"To feel stuffy / frustrated"},
    {word:"시원하다",meaning:"To feel refreshing"},{word:"부드럽다",meaning:"To be soft"},{word:"딱딱하다",meaning:"To be hard"},
    {word:"깨끗하다",meaning:"To be clean"},{word:"더럽다",meaning:"To be dirty"},{word:"조용하다",meaning:"To be quiet"},
    {word:"시끄럽다",meaning:"To be noisy"},{word:"가볍다",meaning:"To be light (weight)"},{word:"무겁다",meaning:"To be heavy"},
    {word:"두껍다",meaning:"To be thick"},{word:"얇다",meaning:"To be thin"},{word:"넓다",meaning:"To be wide"},
    {word:"좁다",meaning:"To be narrow"},{word:"깊다",meaning:"To be deep"},{word:"얕다",meaning:"To be shallow"},
    {word:"가깝다",meaning:"To be near"},{word:"멀다",meaning:"To be far"},{word:"같다",meaning:"To be same"},
    {word:"다르다",meaning:"To be different"},{word:"비슷하다",meaning:"To be similar"},{word:"예술",meaning:"Art"},
    {word:"과학",meaning:"Science"},{word:"기술",meaning:"Technology"},{word:"발명",meaning:"Invention"},
    {word:"연구",meaning:"Research"},{word:"실험",meaning:"Experiment"},{word:"자료",meaning:"Data / Material"},
    {word:"정보",meaning:"Information"},{word:"지식",meaning:"Knowledge"},{word:"경험",meaning:"Experience"},
    {word:"능력",meaning:"Ability"},{word:"재능",meaning:"Talent"},{word:"성격",meaning:"Personality"},
    {word:"태도",meaning:"Attitude"},{word:"습관",meaning:"Habit"},{word:"행동",meaning:"Behavior / Action"},
    {word:"표정",meaning:"Facial expression"},{word:"모양",meaning:"Shape"},{word:"종류",meaning:"Kind / Type"},
    {word:"부분",meaning:"Part / Portion"},
  ]},
];
const TEACHER_PASSWORD = process.env.REACT_APP_TEACHER_PASSWORD || "may2024";

// Firestore helpers
const fget = async (key) => {
  try { const d = await getDoc(doc(db,"data",key)); return d.exists()?d.data().value:null; } catch { return null; }
};
const readStudents = async () => { const d = await getDoc(doc(db,"data","students")); return normStudents((d.exists()&&d.data().value)||[]); }; // throws when offline
const fset = async (key, val) => {
  try { await setDoc(doc(db,"data",key),{value:val}); } catch(e) { console.error(e); }
};

// "로그인 상태 유지": the name (and, for the teacher, a hash of the code) kept on this device only.
const STAY_KEY="mkc:stay";
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}},del:k=>{try{localStorage.removeItem(k);}catch{}}};
const hashCode=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mkc:"+t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const NET_ERR="인터넷 연결을 확인하고 다시 시도해 주세요.\nPlease check your connection and try again.";
const avatarKey=u=>u.role==="teacher"?"teacher:may":u.name;

const normStudents = a => Array.isArray(a)?a.map(s=>typeof s==="string"?{name:s,status:"approved",requestedAt:null}:s):[];

// Visit log: data/visitLog { log: { [id]: {n:name, t:ms, k:"login"|tabId} } }
// Each visit is merged in as its own map key so concurrent writes never overwrite each other.
const visitDoc = () => doc(db,"data","visitLog");
const VISIT_KEEP_DAYS = 60;
const VISIT_TAB_LABEL = {ann:"공지",mat:"학습자료",tb:"수업교재",voc:"단어장",flash:"플래시카드",game:"게임"};
const logVisit = async (name, kind) => {
  try {
    const t = Date.now();
    const id = `${t}_${Math.random().toString(36).slice(2,6)}`;
    await setDoc(visitDoc(), {log:{[id]:{n:name,t,k:kind}}}, {merge:true});
  } catch {}
};
const visitEntries = log => Object.entries(log||{}).map(([id,v])=>({id,...v})).filter(v=>v.n&&v.t).sort((a,b)=>b.t-a.t);
const pruneVisits = async entries => {
  const cutoff = Date.now()-VISIT_KEEP_DAYS*86400000;
  const old = entries.filter(v=>v.t<cutoff);
  if(!old.length) return;
  try { await updateDoc(visitDoc(), Object.fromEntries(old.map(v=>[`log.${v.id}`,deleteField()]))); } catch {}
};
// Newest-first sessions: a "login" starts a session; later tab entries from the same student join it.
const groupSessions = entries => {
  const open = {}, sessions = [];
  for (const v of [...entries].sort((a,b)=>a.t-b.t)) {
    if (v.k==="login" || !open[v.n]) { open[v.n] = {name:v.n, start:v.t, tabs:[]}; sessions.push(open[v.n]); }
    if (v.k!=="login" && !open[v.n].tabs.includes(v.k)) open[v.n].tabs.push(v.k);
  }
  return sessions.reverse();
};
const fmtVisitTime = t => {
  const now = new Date(), d = new Date(t), mins = (now-d)/60000;
  if (mins < 1) return "방금";
  if (mins < 60) return `${Math.floor(mins)}분 전`;
  const hm = `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
  if (d.toDateString()===now.toDateString()) return `오늘 ${hm}`;
  const y = new Date(now); y.setDate(now.getDate()-1);
  if (d.toDateString()===y.toDateString()) return `어제 ${hm}`;
  return `${d.getMonth()+1}.${d.getDate()} ${hm}`;
};
const LvBadge = ({lv}) => { const l=LV[lv]||LV.beginner; return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${l.b}`}>{l.e} {l.n}</span>; };
const Empty = ({ko,en}) => <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-dashed border-slate-300"><PixelChar id="dokkaebi" scale={3} className="mx-auto mb-3"/><p>{ko}</p><p className="text-xs italic mt-1">{en}</p></div>;
const SectionTitle = ({ko,en}) => <h2 className="text-lg font-bold text-slate-800 mb-3">{ko} <span className="text-sm text-slate-400 font-normal">/ {en}</span></h2>;
function ConfirmDelete({label,onConfirm,onCancel}){
  return(
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-xs text-center" onClick={e=>e.stopPropagation()}>
        <Trash2 className="w-10 h-10 text-red-400 mx-auto mb-3"/>
        <p className="font-bold text-slate-800 mb-1">정말 삭제할까요?</p>
        {label&&<p className="text-sm text-slate-500 mb-4 truncate px-2">{label}</p>}
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 bg-slate-100 text-slate-700 py-2.5 rounded-xl text-sm font-medium">취소</button>
          <button onClick={onConfirm} className="flex-1 bg-red-500 text-white py-2.5 rounded-xl text-sm font-medium">삭제</button>
        </div>
      </div>
    </div>
  );
}

const Hdr = ({user,onLogout,tc}) => (
  <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
    <div className="max-w-2xl mx-auto px-3 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-8 h-8 bg-gradient-to-br ${tc?"from-purple-500 to-pink-600":"from-indigo-500 to-purple-600"} rounded-xl flex items-center justify-center`}><BookOpen className="w-4 h-4 text-white"/></div>
        <div><div className="font-bold text-slate-800 text-sm">May's Korean Class</div><div className="text-xs text-slate-500">{tc?"선생님":"학생"} · {user.name}</div></div>
      </div>
      <button onClick={onLogout} className="text-slate-500 hover:text-slate-700 p-1"><LogOut className="w-4 h-4"/></button>
    </div>
  </div>
);

const Tabs = ({tabs,active,setActive}) => (
  <div className="bg-white border-b border-slate-100 sticky top-[57px] z-10">
    <div className="max-w-2xl mx-auto flex overflow-x-auto">
      {tabs.map(([id,Icon,ko,en])=>(
        <button key={id} onClick={()=>setActive(id)} className={`flex-1 min-w-0 flex flex-col items-center gap-0 py-2 px-1 border-b-2 transition ${active===id?"border-indigo-500 text-indigo-600":"border-transparent text-slate-500"}`}>
          <Icon className="w-4 h-4 mb-0.5"/>
          <span className="text-[11px] font-medium leading-tight">{ko}</span>
          {en&&<span className="text-[9px] opacity-50 leading-tight">{en}</span>}
        </button>
      ))}
    </div>
  </div>
);

const Wrap = ({children}) => <div className="max-w-2xl mx-auto px-3 py-4">{children}</div>;

export default function App() {
  const [view,setView]=useState("loading");
  const [user,setUser]=useState(null);
  const [data,setData]=useState({mat:[],tb:DEFAULT_TB,voc:[],ann:[],stu:[],icsUrl:'',sheetsUrl:'',sheetEdits:{},sheetNewStudents:[],sheetDeletedStudents:[],sheetOrder:[]});

  const [avatars,setAvatars]=useState(null); // {name: characterId}; null until loaded
  const [picking,setPicking]=useState(false);
  const [loginErr,setLoginErr]=useState("");

  useEffect(()=>{
    (async()=>{ // stay signed in, if chosen on this device; otherwise show login right away
      const kept=store.get(STAY_KEY);
      if(!kept?.name){setView("login");return;}
      try{
        if(kept.role==="teacher"){
          if(kept.h&&kept.h===await hashCode(TEACHER_PASSWORD)){setUser({name:kept.name,role:"teacher"});setView("teacher");return;}
        }else{
          const st=(await readStudents()).find(s=>s.name===kept.name)?.status;
          if(st==="approved"||st==="pending"){setUser({name:kept.name,role:"student"});setView(st==="approved"?"student":"pending");return;}
        }
        store.del(STAY_KEY);
      }catch{setLoginErr(NET_ERR);}
      setView("login");
    })();
    fget("avatars").then(v=>setAvatars(a=>({...(v||{}),...a})));
    (async()=>{
      const [mat,tb,voc,ann,stuRaw,icsUrl,sheetsUrl,sheetEdits,sheetNewStudents,sheetDeletedStudents,sheetOrder]=await Promise.all([
        fget("materials"),fget("textbooks"),fget("vocab"),fget("announcements"),fget("students"),fget("icsUrl"),fget("sheetsUrl"),fget("sheetEdits"),fget("sheetNewStudents"),fget("sheetDeletedStudents"),fget("sheetOrder"),
      ]);
      setData({mat:mat||[],tb:tb||DEFAULT_TB,voc:voc||[],ann:ann||[],stu:normStudents(stuRaw||[]),icsUrl:icsUrl||'',sheetsUrl:sheetsUrl||'',sheetEdits:sheetEdits||{},sheetNewStudents:sheetNewStudents||[],sheetDeletedStudents:sheetDeletedStudents||[],sheetOrder:sheetOrder||[]});
    })();
  },[]);

  // Real-time listener for students (pending approval screen + teacher's new-request alerts)
  useEffect(()=>{
    if(view!=="pending" && view!=="teacher") return;
    const unsub = onSnapshot(doc(db,"data","students"),(snap)=>{
      if(snap.exists()){
        const list=normStudents(snap.data().value);
        setData(d=>({...d,stu:list}));
      }
    });
    return ()=>unsub();
  },[view]);

  // Keep student-info data live on the teacher screen, so edits from another computer show up without a reload.
  useEffect(()=>{
    if(view!=="teacher") return;
    const docs=[["sheetEdits",{}],["sheetNewStudents",[]],["sheetDeletedStudents",[]],["sheetOrder",[]]];
    const unsubs=docs.map(([key,empty])=>onSnapshot(doc(db,"data",key),snap=>{
      const v=snap.exists()?snap.data().value:null;
      setData(d=>({...d,[key]:v??empty}));
    },()=>{}));
    return ()=>unsubs.forEach(u=>u());
  },[view]);

  const save = useCallback(async (key,val)=>{
    const keyMap={mat:"materials",tb:"textbooks",voc:"vocab",ann:"announcements",stu:"students",icsUrl:"icsUrl",sheetsUrl:"sheetsUrl",sheetEdits:"sheetEdits",sheetNewStudents:"sheetNewStudents",sheetDeletedStudents:"sheetDeletedStudents",sheetOrder:"sheetOrder"};
    await fset(keyMap[key],val);
    setData(d=>({...d,[key]:val}));
  },[]);

  const login = async (name,role,code,stay) => {
    const keep=async()=>{if(stay)store.set(STAY_KEY,{name,role,...(role==="teacher"?{h:await hashCode(code)}:{})});else store.del(STAY_KEY);};
    if(role==="teacher"){
      if(code!==TEACHER_PASSWORD) return {error:"선생님 코드가 틀렸습니다. / Wrong teacher code."};
      await keep().catch(()=>{});
      setUser({name,role}); setView("teacher"); return {ok:true};
    }
    let latest;
    // A failed read must not look like an empty list: saving on top of it would erase every student.
    try{latest=await readStudents();}catch{return{error:NET_ERR};}
    const ex=latest.find(s=>s.name===name);
    if(ex?.status==="rejected") return{error:"접속이 거절되었습니다. May 선생님께 문의하세요.\nAccess denied. Please contact May."};
    await keep();
    if(ex?.status==="approved"){setUser({name,role});setView("student");return{ok:true};}
    if(ex?.status==="pending"){setUser({name,role});setView("pending");return{ok:true};}
    const newStu=[...latest,{name,status:"pending",requestedAt:new Date().toISOString()}];
    await fset("students",newStu);
    setData(d=>({...d,stu:newStu}));
    setUser({name,role}); setView("pending"); return{ok:true};
  };

  const leave=()=>{store.del(STAY_KEY);setLoginErr("");setPicking(false);setUser(null);setView("login");};
  const pickAvatar=id=>{
    const k=avatarKey(user);
    setAvatars(a=>({...a,[k]:id}));setPicking(false);window.scrollTo(0,0);
    store.set("mkc:avatar:"+k,id);
    setDoc(doc(db,"data","avatars"),{value:{[k]:id}},{merge:true}).catch(()=>{});
  };

  if(view==="loading") return <LoadingScreen/>;
  if(view==="login") return <LoginScreen onLogin={login} initialError={loginErr}/>;
  if(view==="pending") return <PendingScreen user={user} data={data} onApproved={()=>setView("student")} onRejected={leave} onCancel={leave}/>;
  const avatar=avatars?.[avatarKey(user)]||store.get("mkc:avatar:"+avatarKey(user));
  if(!avatar) return avatars===null?<LoadingScreen/>:<CharacterSelect name={user.name} onPick={pickAvatar}/>;
  const shared={user,data,avatar,onLogout:leave,onAvatar:()=>setPicking(true)};
  return(<>
    {view==="teacher"?<TeacherApp {...shared} save={save} avatars={avatars||{}}/>:<StudentApp {...shared}/>}
    {picking&&<CharacterSelect name={user.name} current={avatar} onPick={pickAvatar} onCancel={()=>setPicking(false)}/>}
  </>);
}

const SeoulQuest=lazy(()=>import("./quest/SeoulQuest"));
function GameTab({who,avatar}){
  return <Suspense fallback={<p className="px-note">게임을 불러오는 중…</p>}><SeoulQuest who={who} avatar={avatar}/></Suspense>;
}

const canNotify = () => typeof window!=="undefined" && "Notification" in window;
const playChime = () => {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    [[880,0],[660,0.18]].forEach(([freq,at])=>{
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, ctx.currentTime+at);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime+at+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+at+0.35);
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime+at); o.stop(ctx.currentTime+at+0.4);
    });
    setTimeout(()=>ctx.close(), 1000);
  } catch {}
};
const NEW_REQUEST_WINDOW_MS = 10*60000;

function TeacherApp({user,data,save,onLogout,avatar,avatars,onAvatar}){
  const [tab,setTab]=useState("home");
  const [visits,setVisits]=useState([]);
  const [toast,setToast]=useState(null);
  const toastTimer=useRef(null);
  const prevPending=useRef([]);
  const [notifPerm,setNotifPerm]=useState(canNotify()?Notification.permission:"unsupported");
  const enableNotif=async()=>{
    if(!canNotify())return;
    try{setNotifPerm(await Notification.requestPermission());}catch{}
  };
  const pendingList=data.stu.filter(s=>s.status==="pending");
  const pendingKey=pendingList.map(s=>s.name).join("\u0001");
  useEffect(()=>{
    const prev=prevPending.current;
    prevPending.current=pendingList.map(s=>s.name);
    // Only requests made in the last few minutes count as "new", so pending students that
    // already existed when the page (or its data) loaded don't trigger an alert.
    const fresh=pendingList
      .filter(s=>!prev.includes(s.name)&&s.requestedAt&&Date.now()-Date.parse(s.requestedAt)<NEW_REQUEST_WINDOW_MS)
      .map(s=>s.name);
    if(!fresh.length)return;
    playChime();
    setToast(t=>[...new Set([...(t||[]),...fresh])]);
    clearTimeout(toastTimer.current);
    toastTimer.current=setTimeout(()=>setToast(null),10000);
    if(canNotify()&&Notification.permission==="granted"){
      try{
        const n=new Notification("May's Korean Class · 새 승인 요청",{body:`${fresh.join(", ")} 학생이 가입을 요청했어요.`,tag:"approval-request"});
        n.onclick=()=>{window.focus();setTab("students");n.close();};
      }catch{}
    }
  },[pendingKey]);
  useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
  useEffect(()=>{
    const base=document.title.replace(/^\(\d+\)\s*/,"");
    document.title=pendingList.length?`(${pendingList.length}) ${base}`:base;
    return()=>{document.title=document.title.replace(/^\(\d+\)\s*/,"");};
  },[pendingList.length]);
  useEffect(()=>{
    let pruned=false;
    const unsub=onSnapshot(visitDoc(),snap=>{
      const entries=visitEntries(snap.exists()?snap.data().log:{});
      setVisits(entries);
      if(!pruned){pruned=true;pruneVisits(entries);}
    },()=>{});
    return()=>unsub();
  },[]);
  const pending=pendingList.length;
  const navItems=[
    {id:"home",    ko:"대시보드",   en:"Dashboard"},
    {id:"preply",  ko:"Preply",      en:"Preply"},
    {id:"stats",   ko:"분석",        en:"Analysis"},
    {id:"sheets",  ko:"학생 정보",   en:"Student Info"},
    {id:"mat",     ko:"학습자료",    en:"Materials"},
    {id:"tb",      ko:"수업교재",    en:"Textbook"},
    {id:"voc",     ko:"단어장",      en:"Vocab"},
    {id:"flash",   ko:"플래시카드",  en:"Flashcards"},
    {id:"ann",     ko:"공지",        en:"Notice"},
    {id:"game",    ko:"게임",         en:"Game",isNew:true},
    {id:"students",ko:"승인/관리",   en:"Students",   badge:pending||null},
  ];
  const cur=navItems.find(i=>i.id===tab)||navItems[0];
  return(
    <div className="db-app">
      {toast&&(
        <button className="db-toast" onClick={()=>{setTab("students");setToast(null);}}>
          <span className="db-toast-icon">🔔</span>
          <span className="db-toast-body">
            <span className="db-toast-title">새 승인 요청 · New request</span>
            <span className="db-toast-desc">{toast.join(", ")} · 눌러서 승인하기</span>
          </span>
          <span className="db-toast-x" onClick={e=>{e.stopPropagation();setToast(null);}}>✕</span>
        </button>
      )}
      <aside className="db-sidebar">
        <div className="db-brand">
          <div className="db-logo"><PixelIcon name="tb" size={24}/></div>
          <div className="db-brand-name">May's Korean Class</div>
          <div className="db-brand-sub">메이의 한국어 수업</div>
        </div>
        <nav className="db-nav">
          <div className="db-nav-section">메뉴</div>
          {navItems.map(item=>(
            <button key={item.id} onClick={()=>setTab(item.id)} className={`db-nav-item${tab===item.id?" active":""}`}>
              <PixelIcon name={item.id} size={24} className="db-nav-icon"/>
              <span className="db-nav-ko">{item.ko}{item.isNew&&<i className="px-new">NEW</i>}</span>
              {item.badge?<span className="db-nav-badge">{item.badge}</span>:<span className="db-nav-en">{item.en}</span>}
            </button>
          ))}
        </nav>
        <div className="db-sidebar-footer">
          <div className="db-user-card">
            <button className="db-av" onClick={onAvatar} title="캐릭터 바꾸기" aria-label="캐릭터 바꾸기"><PixelChar id={avatar} scale={2}/></button>
            <div style={{flex:1,minWidth:0}}>
              <div className="db-uname">{user.name}</div>
              <div className="db-urole">선생님 · Teacher</div>
            </div>
            <button className="db-logout-btn" onClick={onLogout}><LogOut size={14}/></button>
          </div>
        </div>
      </aside>
      <main className="db-main">
        <header className="db-topbar">
          <span className="db-tb-title">{cur.ko}</span>
          <span className="db-tb-sub">/ {cur.en}</span>
          <span className="px-top-act">
            <button onClick={onAvatar} aria-label="캐릭터 바꾸기"><PixelChar id={avatar} scale={1.5}/></button>
            <button onClick={onLogout} aria-label="로그아웃"><LogOut size={18}/></button>
          </span>
        </header>
        <div className="db-content">
          <StageBanner tab={tab} avatar={avatar} name="May 선생님" note={`${new Date().toLocaleDateString("ko-KR",{month:"long",day:"numeric",weekday:"long"})} · 오늘도 수업 준비 완료!`}/>
          {tab==="home"     &&<TeacherHome data={data} setTab={setTab} visits={visits} avatars={avatars} notifPerm={notifPerm} onEnableNotif={enableNotif}/>}
          {tab==="students" &&<TeacherStudents data={data} save={save} visits={visits}/>}
          {tab==="stats"    &&<AnalyticsTab data={data} setTab={setTab}/>}
          {tab==="sheets"   &&<TeacherSheets data={data}/>}
          {tab==="mat"      &&<TeacherMat data={data} save={save}/>}
          {tab==="tb"       &&<TeacherTB data={data} save={save}/>}
          {tab==="voc"      &&<TeacherVoc data={data} save={save}/>}
          {tab==="flash"    &&<TeacherFlash data={data} save={save}/>}
          {tab==="ann"      &&<TeacherAnn data={data} save={save}/>}
          {tab==="preply"   &&<TeacherPreply data={data} save={save}/>}
          {tab==="game"     &&<GameTab who={avatarKey(user)} avatar={avatar}/>}
        </div>
      </main>
      <nav className="db-mob-nav">
        {navItems.map(item=>(
          <button key={item.id} onClick={()=>setTab(item.id)} className={`db-mob-ni${tab===item.id?" active":""}${item.isNew?" is-new":""}`}>
            <PixelIcon name={item.id} size={24} className="db-mob-ni-icon"/>
            <span className="db-mob-ni-label">{item.ko}</span>
            {item.isNew&&<i className="px-new">NEW</i>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function StudentApp({user,data,onLogout,avatar,onAvatar}){
  const [tab,setTab]=useState("home");
  const lastLogged=useRef({});
  useEffect(()=>{logVisit(user.name,"login");},[user.name]);
  useEffect(()=>{
    if(tab==="home")return;
    if(Date.now()-(lastLogged.current[tab]||0)<10*60000)return;
    lastLogged.current[tab]=Date.now();
    logVisit(user.name,tab);
  },[tab,user.name]);
  const navItems=[
    {id:"home",  ko:"홈",         en:"Home"},
    {id:"ann",   ko:"공지",       en:"Notice"},
    {id:"mat",   ko:"학습자료",   en:"Materials"},
    {id:"tb",    ko:"수업교재",   en:"Textbook"},
    {id:"voc",   ko:"단어장",     en:"Vocab"},
    {id:"flash", ko:"플래시카드", en:"Flashcards"},
    {id:"game",  ko:"게임",       en:"Game",isNew:true},
  ];
  const cur=navItems.find(i=>i.id===tab)||navItems[0];
  return(
    <div className="db-app">
      <aside className="db-sidebar">
        <div className="db-brand">
          <div className="db-logo"><PixelIcon name="tb" size={24}/></div>
          <div className="db-brand-name">May's Korean Class</div>
          <div className="db-brand-sub">메이의 한국어 수업</div>
        </div>
        <nav className="db-nav">
          <div className="db-nav-section">메뉴</div>
          {navItems.map(item=>(
            <button key={item.id} onClick={()=>setTab(item.id)} className={`db-nav-item${tab===item.id?" active":""}`}>
              <PixelIcon name={item.id} size={24} className="db-nav-icon"/>
              <span className="db-nav-ko">{item.ko}{item.isNew&&<i className="px-new">NEW</i>}</span>
              <span className="db-nav-en">{item.en}</span>
            </button>
          ))}
        </nav>
        <div className="db-sidebar-footer">
          <div className="db-user-card">
            <button className="db-av" onClick={onAvatar} title="캐릭터 바꾸기" aria-label="캐릭터 바꾸기"><PixelChar id={avatar} scale={2}/></button>
            <div style={{flex:1,minWidth:0}}>
              <div className="db-uname">{user.name}</div>
              <div className="db-urole">학생 · Student</div>
            </div>
            <button className="db-logout-btn" onClick={onLogout}><LogOut size={14}/></button>
          </div>
        </div>
      </aside>
      <main className="db-main">
        <header className="db-topbar">
          <span className="db-tb-title">{cur.ko}</span>
          <span className="db-tb-sub">/ {cur.en}</span>
          <span className="px-top-act">
            <button onClick={onAvatar} aria-label="캐릭터 바꾸기"><PixelChar id={avatar} scale={1.5}/></button>
            <button onClick={onLogout} aria-label="로그아웃"><LogOut size={18}/></button>
          </span>
        </header>
        <div className="db-content">
          <StageBanner tab={tab} avatar={avatar} name={user.name}/>
          {tab==="home"  &&<StudentHome data={data} setTab={setTab}/>}
          {tab==="ann"   &&<StudentAnn ann={data.ann}/>}
          {tab==="mat"   &&<StudentMat mat={data.mat}/>}
          {tab==="tb"    &&<StudentTB tb={data.tb}/>}
          {tab==="voc"   &&<StudentVoc voc={data.voc}/>}
          {tab==="flash" &&<StudentFlash data={data}/>}
          {tab==="game"  &&<GameTab who={avatarKey(user)} avatar={avatar}/>}
        </div>
      </main>
      <nav className="db-mob-nav">
        {navItems.map(item=>(
          <button key={item.id} onClick={()=>setTab(item.id)} className={`db-mob-ni${tab===item.id?" active":""}${item.isNew?" is-new":""}`}>
            <PixelIcon name={item.id} size={24} className="db-mob-ni-icon"/>
            <span className="db-mob-ni-label">{item.ko}</span>
            {item.isNew&&<i className="px-new">NEW</i>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function TeacherHome({data,setTab,visits=[],avatars={},notifPerm,onEnableNotif}){
  const pending=data.stu.filter(s=>s.status==="pending");
  const [showAllVisits,setShowAllVisits]=useState(false);
  const sessions=useMemo(()=>groupSessions(visits),[visits]);
  const todayVisitors=new Set(visits.filter(v=>new Date(v.t).toDateString()===new Date().toDateString()).map(v=>v.n)).size;
  const shownSessions=sessions.slice(0,showAllVisits?30:8);
  const now=new Date();
  const [lessons,setLessons]=useState([]);
  useEffect(()=>{
    if(!data.icsUrl)return;
    fetch('/api/ics?url='+encodeURIComponent(data.icsUrl))
      .then(r=>r.text()).then(t=>setLessons(parseICS(t))).catch(()=>{});
  },[data.icsUrl]);
  const tomorrow=new Date(now); tomorrow.setDate(now.getDate()+1);
  const isSameDay=(d,ref)=>d.getFullYear()===ref.getFullYear()&&d.getMonth()===ref.getMonth()&&d.getDate()===ref.getDate();
  const todayLessons=lessons.filter(e=>isSameDay(e.date,now));
  const tomorrowLessons=lessons.filter(e=>isSameDay(e.date,tomorrow));
  const weekLessons=lessons.filter(e=>e.date-now<7*86400000);
  const fmtDate=d=>`${d.getMonth()+1}/${d.getDate()}(${["일","월","화","수","목","금","토"][d.getDay()]})`;
  const fmtTime=d=>d.toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false});
  return(
    <div>
      {!data.icsUrl?(
        <div className="db-ics-prompt" onClick={()=>setTab("preply")}>
          <div className="db-ics-prompt-icon">📅</div>
          <div className="db-ics-prompt-text">
            <div className="db-ics-prompt-title">Preply 캘린더를 연동하면 수업 일정이 여기 표시돼요</div>
            <div className="db-ics-prompt-sub">Preply 탭에서 설정하기 →</div>
          </div>
        </div>
      ):(
        <>
          <div className="db-stats">
            <div className="db-stat s1" onClick={()=>setTab("preply")}>
              <div className="db-stat-icon"><PixelIcon name="clock" size={36}/></div>
              <div className="db-stat-num">{todayLessons.length}</div>
              <div className="db-stat-ko">오늘 수업</div>
              <div className="db-stat-en">Today</div>
            </div>
            <div className="db-stat s2" onClick={()=>setTab("preply")}>
              <div className="db-stat-icon"><PixelIcon name="preply" size={36}/></div>
              <div className="db-stat-num">{weekLessons.length}</div>
              <div className="db-stat-ko">이번 주</div>
              <div className="db-stat-en">This Week</div>
            </div>
            <div className="db-stat s3" onClick={()=>setTab("preply")}>
              <div className="db-stat-icon"><PixelIcon name="sheets" size={36}/></div>
              <div className="db-stat-num">{lessons.length}</div>
              <div className="db-stat-ko">총 예정</div>
              <div className="db-stat-en">Upcoming</div>
            </div>
          </div>
          {(todayLessons.length>0||tomorrowLessons.length>0)&&(
            <div className="db-day-schedule">
              {todayLessons.length>0&&<>
                <div className="db-ds-day">오늘 · {fmtDate(now)}</div>
                {todayLessons.map((e,i)=>(
                  <div key={i} className="db-ds-row" onClick={()=>window.open("https://preply.com/ko/calendar","_blank")}>
                    <span className="db-ds-time">{fmtTime(e.date)}</span>
                    <span className="db-ds-name">{e.summary}</span>
                  </div>
                ))}
              </>}
              {tomorrowLessons.length>0&&<>
                <div className="db-ds-day">내일 · {fmtDate(tomorrow)}</div>
                {tomorrowLessons.map((e,i)=>(
                  <div key={i} className="db-ds-row" onClick={()=>window.open("https://preply.com/ko/calendar","_blank")}>
                    <span className="db-ds-time">{fmtTime(e.date)}</span>
                    <span className="db-ds-name">{e.summary}</span>
                  </div>
                ))}
              </>}
            </div>
          )}
        </>
      )}
      {notifPerm==="default"&&(
        <div className="db-notif-prompt">
          <span className="db-notif-text">🔔 새 승인 요청이 오면 컴퓨터 화면에 팝업으로 알려드려요 · Get a pop-up for new requests</span>
          <button className="db-notif-btn" onClick={onEnableNotif}>알림 켜기</button>
        </div>
      )}
      {notifPerm==="denied"&&(
        <div className="db-notif-hint">브라우저 설정에서 이 사이트의 알림을 허용하면 새 승인 요청을 팝업으로 받을 수 있어요.</div>
      )}
      {pending.length>0&&<div className="db-alert">
        <span className="db-alert-icon">⚠️</span>
        <div className="db-alert-body">
          <div className="db-alert-title">{pending.length}명 승인 대기중 · Students awaiting approval</div>
          <div className="db-alert-desc">{pending.map(s=>s.name).join(", ")} · 가입 요청 · New join requests</div>
        </div>
        <button className="db-alert-btn" onClick={()=>setTab("students")}>학생 관리 →</button>
      </div>}
      <div className="db-sec-hd">
        <div className="db-sec-title">최근 방문 · Recent Visits</div>
        <span className="db-visit-today">오늘 {todayVisitors}명 방문</span>
      </div>
      <div className="db-visit-card">
        {sessions.length===0
          ?<div className="db-visit-empty">아직 방문 기록이 없어요 · No visits yet</div>
          :shownSessions.map(s=>(
            <div key={`${s.name}-${s.start}`} className="db-visit-row">
              <div className="db-visit-av">{avatars[s.name]?<PixelChar id={avatars[s.name]} scale={1.5}/>:s.name[0]}</div>
              <div className="db-visit-main">
                <div className="db-visit-name">{s.name}</div>
                <div className="db-visit-tabs">
                  {s.tabs.length===0
                    ?<span className="db-visit-none">홈만 봤어요</span>
                    :s.tabs.map(k=><span key={k} className="db-visit-chip">{VISIT_TAB_LABEL[k]||k}</span>)}
                </div>
              </div>
              <div className="db-visit-time">{fmtVisitTime(s.start)}</div>
            </div>
          ))}
        {sessions.length>8&&(
          <button className="db-visit-more" onClick={()=>setShowAllVisits(v=>!v)}>
            {showAllVisits?"접기":"더 보기"}
          </button>
        )}
      </div>
      <div className="db-sec-hd"><div className="db-sec-title">빠른 작업 · Quick Actions</div></div>
      <div className="db-qa">
        <a href="https://preply.com/ko/messages" target="_blank" rel="noopener noreferrer" className="db-qa-btn prim">💬 메시지</a>
        <button className="db-qa-btn warm" onClick={()=>setTab("preply")}>📅 수업 일정</button>
        <button className="db-qa-btn ghost" onClick={()=>setTab("ann")}>📢 공지 올리기</button>
      </div>
    </div>
  );
}

function StudentHome({data,setTab}){
  const latest=data.ann[0];
  const preview=s=>s&&s.length>80?s.slice(0,80)+"…":s||"";
  const tiles=[
    {icon:"flash",ko:"플래시카드",en:"FLASHCARDS",tab:"flash"},
    {icon:"voc",ko:"단어장",    en:"VOCABULARY",tab:"voc"},
    {icon:"ann",ko:"공지",      en:"NOTICE",    tab:"ann"},
    {icon:"mat",ko:"학습자료",  en:"MATERIALS", tab:"mat"},
    {icon:"tb",ko:"수업교재",  en:"TEXTBOOK",  tab:"tb"},
    {icon:"preply",ko:"Preply",   en:"PREPLY",    url:"https://preply.com/"},
  ];
  return(
    <div>
      <div className="db-sec-hd"><div className="db-sec-title">바로가기 · Quick Study</div></div>
      <div className="db-tile-grid">
        {tiles.map(t=>(
          <button key={t.tab||t.url} className="db-tile" onClick={()=>t.url?window.open(t.url,"_blank"):setTab(t.tab)}>
            <div className="db-tile-icon"><PixelIcon name={t.icon} size={60}/></div>
            <div className="db-tile-ko">{t.ko}</div>
            <div className="db-tile-en">{t.en}</div>
          </button>
        ))}
      </div>
      {latest&&<div className="db-section">
        <div className="db-sec-hd">
          <div className="db-sec-title">최신 공지 · Latest Announcement</div>
          <button className="db-sec-link" onClick={()=>setTab("ann")}>전체 보기 →</button>
        </div>
        <div className="db-ann-card">
          <div className="db-ann-dot"></div>
          <div>
            {latest.date&&<div className="db-ann-date">{latest.date}</div>}
            {latest.title
              ?<div className="db-ann-title">{latest.title}</div>
              :<div className="db-ann-text">{preview(latest.text||latest.content||"공지")}</div>}
            {latest.title&&(latest.text||latest.content)&&
              <div className="db-ann-text">{preview(latest.text||latest.content)}</div>}
          </div>
        </div>
      </div>}
    </div>
  );
}

function parseICSDate(s){
  if(!s)return null;
  const isUTC=s.endsWith('Z');
  const clean=s.replace(/Z$/,'');
  if(clean.includes('T')){
    const d=clean.slice(0,8),t=clean.slice(9)||clean.slice(8);
    return new Date(`${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}T${t.slice(0,2)}:${t.slice(2,4)}:${t.slice(4,6)}${isUTC?'Z':''}`);
  }
  return new Date(`${clean.slice(0,4)}-${clean.slice(4,6)}-${clean.slice(6,8)}`);
}
function parseICS(text){
  const now=new Date();
  return text.split('BEGIN:VEVENT').slice(1).map(block=>{
    const get=k=>{const m=block.match(new RegExp(k+'(?:;[^:]+)?:([^\r\n]+)'));return m?m[1].trim():'';};
    const dtstart=get('DTSTART'),dtend=get('DTEND'),summary=get('SUMMARY');
    return{summary,dtstart,date:parseICSDate(dtstart),endDate:parseICSDate(dtend)||null};
  }).filter(e=>e.summary&&e.date&&e.date>=now)
    .sort((a,b)=>a.date-b.date);
}
function parseICSAll(text){
  return text.split('BEGIN:VEVENT').slice(1).map(block=>{
    const get=k=>{const m=block.match(new RegExp(k+'(?:;[^:]+)?:([^\r\n]+)'));return m?m[1].trim():'';};
    const dtstart=get('DTSTART'),dtend=get('DTEND'),summary=get('SUMMARY');
    return{summary,dtstart,date:parseICSDate(dtstart),endDate:parseICSDate(dtend)||null};
  }).filter(e=>e.summary&&e.date)
    .sort((a,b)=>a.date-b.date);
}
const SHEET_ID='1-bC-DrG_RtLT3P8wfpOR6Yo89Bh-DymEVy-x0keTpgw';
const DEFAULT_SHEETS_URL=`https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`;
function parseCSVLine(line){
  const out=[];let cur='',inQ=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(c==='"'){if(inQ&&line[i+1]==='"'){cur+='"';i++;}else inQ=!inQ;}
    else if(c===','&&!inQ){out.push(cur.trim());cur='';}
    else cur+=c;
  }
  out.push(cur.trim());return out;
}
function toDateInput(v){
  if(!v)return'';
  const m=v.match(/(\d{4})[.\-\/]?\s*(\d{1,2})[.\-\/]?\s*(\d{1,2})/);
  if(!m)return'';
  return`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`;
}
function fromDateInput(v){
  if(!v)return'';
  const m=v.match(/(\d{4})-(\d{2})-(\d{2})/);
  if(!m)return'';
  return`${m[1]}. ${parseInt(m[2])}. ${parseInt(m[3])}`;
}
function parseSheetsCSV(text){
  text=text.replace(/^﻿/,'');
  const lines=text.split(/\r?\n/).filter(l=>l.trim());
  if(lines.length<3)return{headers:[],rows:[]};
  const headers=parseCSVLine(lines[1]).map(h=>h.replace(/\s+/g,' ').trim());
  const rows=lines.slice(2).map(l=>parseCSVLine(l)).filter(r=>r[1]&&r[1].trim());
  return{headers,rows};
}
function WeekCalendar({events}){
  const HOUR_H=60,DAY_START=5;
  const [weekOffset,setWeekOffset]=useState(0);
  const mobile=window.innerWidth<=700;
  const daysShown=mobile?3:7;
  const today=new Date(); today.setHours(0,0,0,0);
  const getWindowStart=off=>{
    const d=new Date(today);
    if(mobile){
      d.setDate(today.getDate()-1+off*3);
    } else {
      const dow=d.getDay()||7;
      d.setDate(d.getDate()-dow+1+off*7);
    }
    return d;
  };
  const windowStart=getWindowStart(weekOffset);
  const weekDays=Array.from({length:daysShown},(_,i)=>{const d=new Date(windowStart);d.setDate(windowStart.getDate()+i);return d;});
  const weekEnd=new Date(windowStart); weekEnd.setDate(windowStart.getDate()+daysShown);
  const weekEvents=events.filter(e=>e.date>=windowStart&&e.date<weekEnd);
  const allDayLabels=["일","월","화","수","목","금","토"];
  let minH=20,maxH=23;
  weekEvents.forEach(e=>{
    if(e.date.getHours()<minH)minH=e.date.getHours();
    const endH=e.endDate?e.endDate.getHours()+(e.endDate.getMinutes()>0?1:0):(e.date.getHours()+1);
    if(endH>maxH)maxH=endH;
  });
  minH=Math.max(DAY_START,minH-1); maxH=Math.min(24,maxH+1);
  const hours=Array.from({length:maxH-minH},(_,i)=>minH+i);
  const evTop=d=>(d.getHours()-minH)*HOUR_H+(d.getMinutes()/60)*HOUR_H;
  const evH=(s,e)=>e?Math.max(18,(e-s)/3600000*HOUR_H):HOUR_H;
  const isToday=d=>d.getFullYear()===today.getFullYear()&&d.getMonth()===today.getMonth()&&d.getDate()===today.getDate();
  const last=weekDays[daysShown-1];
  const navLabel=mobile
    ?`${windowStart.getMonth()+1}/${windowStart.getDate()} – ${last.getMonth()+1}/${last.getDate()}`
    :`${windowStart.getMonth()+1}월 ${windowStart.getDate()}일 – ${last.getMonth()+1}월 ${last.getDate()}일`;
  const colTpl=`48px repeat(${daysShown},${mobile?'1fr':'minmax(70px,1fr)'})`;
  return(
    <div style={{marginBottom:24}}>
      <div className="db-cal-nav">
        <button className="db-cal-nav-btn" onClick={()=>setWeekOffset(w=>w-1)}>← 이전</button>
        {weekOffset!==0&&<button className="db-cal-nav-btn" onClick={()=>setWeekOffset(0)}>{mobile?'오늘':'이번 주'}</button>}
        <span className="db-cal-nav-label">{navLabel}</span>
        <button className="db-cal-nav-btn" onClick={()=>setWeekOffset(w=>w+1)}>다음 →</button>
      </div>
      <div className="db-cal-wrap">
        <div className="db-cal-grid" style={{gridTemplateColumns:colTpl}}>
          <div className="db-cal-hdr-cell"/>
          {weekDays.map((d,i)=>(
            <div key={i} className={`db-cal-hdr-cell${isToday(d)?" today":""}`}>
              {allDayLabels[d.getDay()]}<br/>
              <span className={`db-cal-hdr-num${isToday(d)?" today":""}`}>{d.getDate()}</span>
            </div>
          ))}
        </div>
        <div className="db-cal-body" style={{gridTemplateColumns:colTpl,height:hours.length*HOUR_H}}>
          <div className="db-cal-time-col">
            {hours.map(h=>(
              <div key={h} className="db-cal-hour-label">{String(h).padStart(2,'0')}:00</div>
            ))}
          </div>
          {weekDays.map((day,di)=>{
            const dayEv=weekEvents.filter(e=>e.date.getFullYear()===day.getFullYear()&&e.date.getMonth()===day.getMonth()&&e.date.getDate()===day.getDate());
            return(
              <div key={di} className="db-cal-day-col" style={{height:hours.length*HOUR_H}}>
                {hours.map(h=>(
                  <div key={h} className="db-cal-hour-line" style={{top:(h-minH)*HOUR_H}}/>
                ))}
                {dayEv.map((ev,ei)=>(
                  <div key={ei} className="db-cal-ev"
                    style={{top:evTop(ev.date),height:evH(ev.date,ev.endDate)}}>
                    <div className="db-cal-ev-time">{String(ev.date.getHours()).padStart(2,'0')}:{String(ev.date.getMinutes()).padStart(2,'0')}</div>
                    <div className="db-cal-ev-title">{ev.summary}</div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TeacherPreply({data,save:persist}){
  const saved=data.icsUrl||'';
  const [icsUrl,setIcsUrl]=useState(saved);
  const [input,setInput]=useState(saved);
  const [events,setEvents]=useState([]);
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState('');
  const links=[
    {icon:"💬",ko:"메시지",   en:"Messages",   url:"https://preply.com/ko/messages"},
    {icon:"📅",ko:"캘린더",   en:"Calendar",   url:"https://preply.com/ko/calendar"},
    {icon:"🎓",ko:"학생 찾기",en:"My Students",url:"https://preply.com/ko/my-students"},
  ];
  useEffect(()=>{
    if(!icsUrl){setEvents([]);return;}
    setLoading(true);setErr('');
    fetch('/api/ics?url='+encodeURIComponent(icsUrl))
      .then(r=>{if(!r.ok)throw new Error('서버 오류');return r.text();})
      .then(text=>{setEvents(parseICSAll(text));setLoading(false);})
      .catch(()=>{setErr('캘린더를 불러오지 못했어요. URL을 확인해주세요.');setLoading(false);});
  },[icsUrl]);
  const save=()=>{persist("icsUrl",input);setIcsUrl(input);};
  const clear=()=>{persist("icsUrl",'');setIcsUrl('');setInput('');setEvents([]);};
  return(
    <div>
      <div className="db-sw-card" style={{background:"linear-gradient(135deg,#6B4FBB 0%,#9B72E6 100%)",marginBottom:24}}>
        <div className="db-sw-hi">Preply</div>
        <div className="db-sw-sub">캘린더 ICS URL을 등록하면 수업 일정이 여기 보여요.</div>
      </div>

      <div className="db-sec-hd"><div className="db-sec-title">📅 캘린더 연동</div></div>
      <div className="db-preply-ics-bar">
        <input
          className="db-preply-ics-input"
          placeholder="Preply iCal URL 붙여넣기 (Preply 캘린더 → Sync → iCal)"
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&save()}
        />
        <button className="db-qa-btn prim" onClick={save}>저장</button>
        {icsUrl&&<button className="db-qa-btn ghost" onClick={clear}>초기화</button>}
      </div>

      {loading&&<div style={{padding:'20px 0',color:'var(--db-tm)',fontSize:14}}>불러오는 중...</div>}
      {err&&<div style={{padding:'12px 16px',background:'rgba(239,68,68,.08)',border:'1px solid rgba(239,68,68,.2)',borderRadius:10,color:'#ef4444',fontSize:14,marginBottom:16}}>{err}</div>}

      {events.length>0&&<>
        <div className="db-sec-hd" style={{marginTop:8}}><div className="db-sec-title">주간 수업 캘린더 · Weekly Schedule</div></div>
        <WeekCalendar events={events}/>
      </>}
      {icsUrl&&!loading&&events.length===0&&!err&&(
        <div style={{padding:'20px 0',color:'var(--db-tm)',fontSize:14}}>다가오는 수업이 없어요.</div>
      )}

      <div className="db-sec-hd" style={{marginTop:8}}><div className="db-sec-title">바로가기 · Quick Links</div></div>
      <div className="db-preply-grid">
        {links.map(l=>(
          <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="db-preply-card">
            <div className="db-preply-icon">{l.icon}</div>
            <div className="db-preply-ko">{l.ko}</div>
            <div className="db-preply-en">{l.en}</div>
            <div className="db-preply-go">바로가기 →</div>
          </a>
        ))}
      </div>
    </div>
  );
}

const ST_COLS=[
  {key:'구독여부',  label:'구독',       w:76,  type:'select', opts:['구독','구독취소','체험수업'], pin:true},
  {key:'구독료',    label:'구독료',     w:64,  type:'money', pin:true},
  {key:'이름',      label:'이름',       w:84,  type:'text', pin:true},
  {key:'모국어 이름',label:'로마자',    w:84,  type:'text', wrap:true},
  {key:'구독 시작일',label:'구독 시작일',w:78, type:'date'},
  {key:'레벨',      label:'레벨',       w:62,  type:'select', opts:['왕초보','초급','중급','고급']},
  {key:'진도',      label:'진도',       w:128, type:'text', wrap:true},
  {key:'마지막수업',label:'마지막 수업', w:78, type:'date'},
  {key:'수업 전 리뷰',label:'수업 전 리뷰',w:110,type:'text', wrap:true},
  {key:'특이사항',  label:'특이사항',   w:136, type:'text', wrap:true},
  {key:'직업',      label:'직업',       w:70,  type:'text', wrap:true},
  {key:'나이',      label:'나이',       w:44,  type:'text'},
  {key:'모국어',    label:'언어',       w:70,  type:'text', wrap:true},
];
// Presentation only: fixed widths of the drag-handle and delete columns, and left offsets for pinned columns.
const ST_HANDLE_W=24, ST_DEL_W=30;
const fmtDateShort=v=>{const m=String(v).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?`${m[1].slice(2)}.${m[2].padStart(2,'0')}.${m[3].padStart(2,'0')}`:v;};
const ST_PIN_LEFT=(()=>{let x=ST_HANDLE_W;const m={};for(const c of ST_COLS){if(!c.pin)break;m[c.key]=x;x+=c.w;}return m;})();
const ST_TABLE_W=ST_HANDLE_W+ST_DEL_W+ST_COLS.reduce((a,c)=>a+c.w,0);
const LEVEL_ORDER=['왕초보','초급','중급','고급'];
// Student-info writes change only what was edited, so a device holding stale data
// can't overwrite edits made elsewhere. They throw on failure (shown as save status).
const mergeSheetStudents=(csvBase,{sheetEdits={},sheetNewStudents=[],sheetDeletedStudents=[]})=>[
  ...csvBase.filter(o=>!sheetDeletedStudents.includes(o['이름'])).map(o=>({...o,...(sheetEdits[o['이름']]||{}),_src:o['이름']})),
  ...sheetNewStudents,
];
const csvToStudents=text=>{
  const{headers,rows}=parseSheetsCSV(text);
  return rows.map(r=>{const obj={};headers.forEach((h,i)=>{obj[h]=r[i]||'';});return obj;});
};
function AnalyticsTab({data,setTab}){
  const [csv,setCsv]=useState(null);const [err,setErr]=useState(false);
  const url=data.sheetsUrl||DEFAULT_SHEETS_URL;
  useEffect(()=>{
    let on=true;setErr(false);
    fetch('/api/sheets?url='+encodeURIComponent(url))
      .then(r=>{if(!r.ok)throw new Error('sheets');return r.text();})
      .then(t=>on&&setCsv(csvToStudents(t))).catch(()=>on&&setErr(true));
    return()=>{on=false;};
  },[url]);
  const students=useMemo(()=>mergeSheetStudents(csv||[],data),[csv,data.sheetEdits,data.sheetNewStudents,data.sheetDeletedStudents]);
  return <TeacherAnalytics data={data} students={students} studentsState={err?"error":csv?"ready":"loading"} parseDate={parseICSDate} parseMoney={parseMoney} setTab={setTab}/>;
}
const sheetRef=k=>doc(db,"data",k);
const sheetSaveCell=(name,col,val)=>setDoc(sheetRef("sheetEdits"),{value:{[name]:{[col]:val}}},{merge:true});
const sheetMarkDeleted=name=>setDoc(sheetRef("sheetDeletedStudents"),{value:arrayUnion(name)},{merge:true});
const sheetSaveOrder=keys=>setDoc(sheetRef("sheetOrder"),{value:keys});
const sheetUpdateNew=fn=>runTransaction(db,async tx=>{
  const snap=await tx.get(sheetRef("sheetNewStudents"));
  const cur=snap.exists()&&Array.isArray(snap.data().value)?snap.data().value:[];
  tx.set(sheetRef("sheetNewStudents"),{value:fn(cur)});
});
const parseMoney=v=>{const n=parseFloat(String(v||'').replace(/[^0-9.]/g,''));return isNaN(n)?null:n;};
const fmtMoney=v=>{const n=parseMoney(v);return n===null?'':'$'+n.toLocaleString('en-US');};
function TeacherSheets({data}){
  const [csvBase,setCsvBase]=useState([]);
  const [loading,setLoading]=useState(true);
  const [err,setErr]=useState('');
  const [filter,setFilter]=useState('전체');
  const [editing,setEditing]=useState(null); // {key, colKey}
  const [editVal,setEditVal]=useState('');
  const [sortCol,setSortCol]=useState(null);
  const [sortDir,setSortDir]=useState('asc');
  const [confirmDel,setConfirmDel]=useState(null); // student key
  const [dragKey,setDragKey]=useState(null);
  const [newPatches,setNewPatches]=useState({}); // optimistic values for new-student edits until the transaction lands
  const [saveState,setSaveState]=useState({status:'idle'});
  const [slowSave,setSlowSave]=useState(false);
  const pendingSaves=useRef(0);
  const sheetsUrl=data.sheetsUrl||DEFAULT_SHEETS_URL;
  const sheetEdits=data.sheetEdits||{};
  const sheetNewStudents=data.sheetNewStudents||[];
  const sheetDeletedStudents=data.sheetDeletedStudents||[];
  const sheetOrder=data.sheetOrder||[];
  const badgeClass=v=>v==='구독'?'active':v==='구독취소'?'cancelled':'trial';
  // _src = the student's name as it appears in the Google Sheet; edits stay keyed to it even if 이름 is edited.
  const keyOf=s=>s._isNew?('new:'+s._id):s._src;
  const canReorder=filter==='전체'&&!sortCol;

  useEffect(()=>{
    setLoading(true);setErr('');
    fetch('/api/sheets?url='+encodeURIComponent(sheetsUrl))
      .then(r=>{if(!r.ok)throw new Error('서버 오류');return r.text();})
      .then(text=>{
        setCsvBase(csvToStudents(text));
        setLoading(false);
      }).catch(()=>{setErr('시트를 불러오지 못했어요. 잠시 후 다시 시도해주세요.');setLoading(false);});
  },[sheetsUrl]);

  useEffect(()=>{setNewPatches({});},[sheetNewStudents]);

  const students=useMemo(()=>{
    const merged=mergeSheetStudents(csvBase,{sheetEdits,sheetDeletedStudents,sheetNewStudents:sheetNewStudents.map(n=>({...n,...(newPatches['new:'+n._id]||{})}))});
    if(!sheetOrder.length)return merged;
    const idx=new Map(sheetOrder.map((k,i)=>[k,i]));
    const key=s=>s._isNew?('new:'+s._id):s._src;
    return merged.map((s,i)=>({s,pos:idx.has(key(s))?idx.get(key(s)):sheetOrder.length+i}))
      .sort((a,b)=>a.pos-b.pos).map(x=>x.s);
  },[csvBase,sheetEdits,sheetNewStudents,sheetDeletedStudents,sheetOrder,newPatches]);
  const findStudent=key=>students.find(s=>keyOf(s)===key);

  // Save tracking: shows 저장 중 / 저장됨 / 저장 실패 and warns before closing the tab mid-save.
  const runSave=async fn=>{
    pendingSaves.current++;
    setSaveState({status:'saving'});
    try{
      await fn();
      pendingSaves.current--;
      if(!pendingSaves.current)setSaveState({status:'saved',at:Date.now()});
    }catch(e){
      pendingSaves.current--;
      console.error(e);
      setSaveState({status:'error',retry:()=>runSave(fn)});
    }
  };
  useEffect(()=>{
    if(saveState.status!=='saving'){setSlowSave(false);return;}
    const t=setTimeout(()=>setSlowSave(true),8000);
    return()=>clearTimeout(t);
  },[saveState]);
  useEffect(()=>{
    const warn=e=>{if(pendingSaves.current>0){e.preventDefault();e.returnValue='';}};
    window.addEventListener('beforeunload',warn);
    return()=>window.removeEventListener('beforeunload',warn);
  },[]);

  const persistCell=(s,colKey,val)=>{
    if(val===(s[colKey]||''))return;
    if(s._isNew){
      setNewPatches(p=>({...p,[keyOf(s)]:{...(p[keyOf(s)]||{}),[colKey]:val}}));
      runSave(()=>sheetUpdateNew(arr=>arr.map(n=>n._id===s._id?{...n,[colKey]:val}:n)));
    } else {
      runSave(()=>sheetSaveCell(s._src,colKey,val));
    }
  };

  const handleDrop=targetKey=>{
    if(!canReorder||dragKey===null||dragKey===targetKey){setDragKey(null);return;}
    const keys=students.map(keyOf);
    const from=keys.indexOf(dragKey),to=keys.indexOf(targetKey);
    setDragKey(null);
    if(from<0||to<0)return;
    const[moved]=keys.splice(from,1);
    keys.splice(to,0,moved);
    runSave(()=>sheetSaveOrder(keys));
  };

  const deleteStudent=key=>{
    const s=findStudent(key);
    setConfirmDel(null);
    if(!s)return;
    if(s._isNew)runSave(()=>sheetUpdateNew(arr=>arr.filter(n=>n._id!==s._id)));
    else runSave(()=>sheetMarkDeleted(s._src));
  };

  const addStudent=()=>{
    const newS={_isNew:true,_id:Date.now(),...Object.fromEntries(ST_COLS.map(c=>[c.key,c.key==='구독여부'?'구독':'']))};
    runSave(()=>sheetUpdateNew(arr=>[...arr,newS]));
  };

  const startEdit=(key,colKey,cur)=>{setEditing({key,colKey});setEditVal(cur);};
  const cancelEdit=()=>setEditing(null);

  const commitEdit=()=>{
    if(!editing)return;
    const{key,colKey}=editing;
    const val=editVal;
    setEditing(null);
    const s=findStudent(key);
    if(s)persistCell(s,colKey,val);
  };

  const handleKey=e=>{if(e.key==='Enter'){commitEdit();}else if(e.key==='Escape'){cancelEdit();}};
  const handlePaste=e=>{
    e.preventDefault();
    const pasted=e.clipboardData.getData('text').replace(/[\t\r\n]+/g,' ').trim();
    setEditVal(pasted);
  };
  const handleSelectChange=(key,colKey,val)=>{
    setEditing(null); // close first so the select's onBlur can't re-save the old value
    const s=findStudent(key);
    if(s)persistCell(s,colKey,val);
  };

  const handleSortClick=key=>{
    if(sortCol===key){setSortDir(d=>d==='asc'?'desc':'asc');}
    else{setSortCol(key);setSortDir('asc');}
  };

  const filters=['전체','구독','구독취소','체험수업'];

  const sortedVisible=useMemo(()=>{
    const base=filter==='전체'?students:students.filter(s=>s['구독여부']===filter);
    if(!sortCol)return base;
    return[...base].sort((a,b)=>{
      let av=a[sortCol]||'',bv=b[sortCol]||'';
      if(sortCol==='구독료'){
        const am=parseMoney(av),bm=parseMoney(bv);
        if(am===null||bm===null)return am===bm?0:am===null?1:-1;
        return sortDir==='asc'?am-bm:bm-am;
      }
      if(ST_COLS.find(c=>c.key===sortCol)?.type==='date'){
        const pd=v=>{const m=v.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?new Date(+m[1],+m[2]-1,+m[3]).getTime():null;};
        const ad=pd(av),bd=pd(bv);
        if(ad===null||bd===null)return ad===bd?0:ad===null?1:-1;
        return sortDir==='asc'?ad-bd:bd-ad;
      }
      if(sortCol==='레벨'){
        av=LEVEL_ORDER.indexOf(av);bv=LEVEL_ORDER.indexOf(bv);
        if(av===-1)av=999;if(bv===-1)bv=999;
      }
      if(av<bv)return sortDir==='asc'?-1:1;
      if(av>bv)return sortDir==='asc'?1:-1;
      return 0;
    });
  },[students,filter,sortCol,sortDir]);
  // Only students currently subscribed (구독여부 '구독') with a fee entered count toward the total.
  const feeFilled=sortedVisible.filter(s=>String(s['구독여부']||'').trim()==='구독'&&parseMoney(s['구독료'])!==null);
  const feeTotal=feeFilled.reduce((sum,s)=>sum+parseMoney(s['구독료']),0);

  return(
    <div>
      {loading&&<div style={{padding:'20px 0',color:'var(--db-tm)',fontSize:16}}>불러오는 중...</div>}
      {err&&<div style={{padding:'12px 16px',background:'rgba(239,68,68,.08)',border:'1px solid rgba(239,68,68,.2)',borderRadius:10,color:'#ef4444',fontSize:15,marginBottom:16}}>{err}</div>}
      {!loading&&!err&&<>
        <div className="db-sh-filter" style={{marginBottom:14}}>
          {filters.map(f=>{
            const cnt=f==='전체'?students.length:students.filter(s=>s['구독여부']===f).length;
            return<button key={f} className={`db-sh-fbtn${filter===f?' active':''}`} onClick={()=>setFilter(f)}>{f} ({cnt})</button>;
          })}
          <button className="db-sh-addbtn" onClick={addStudent}>+ 학생 추가</button>
        </div>
        {(feeFilled.length>0||saveState.status!=='idle')&&(
          <div className="db-sh-meta">
            {feeFilled.length>0&&(
              <div className="db-sh-total">
                구독료 합계 <b>{fmtMoney(feeTotal)}</b>
                <span className="db-sh-total-sub">· 구독 중 + 구독료 입력 {feeFilled.length}명 기준</span>
              </div>
            )}
            {saveState.status==='saving'&&(
              <div className="db-save-status saving" role="status">
                저장 중…{slowSave&&<span className="db-save-sub"> 인터넷이 연결되면 자동으로 저장돼요</span>}
              </div>
            )}
            {saveState.status==='saved'&&(
              <div className="db-save-status saved" role="status">
                ✓ 저장됨 {new Date(saveState.at).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false})}
              </div>
            )}
            {saveState.status==='error'&&(
              <div className="db-save-status error" role="alert">
                ⚠ 저장 실패 · 인터넷 연결을 확인해 주세요
                <button className="db-save-retry" onClick={saveState.retry}>다시 시도</button>
              </div>
            )}
          </div>
        )}
        {!canReorder&&<div style={{fontSize:13,color:'var(--db-tm)',marginBottom:10}}>전체 보기 + 정렬 없음 상태에서만 순서를 드래그로 바꿀 수 있어요.</div>}
        {sortedVisible.length===0
          ?<div style={{color:'var(--db-tm)',fontSize:15,padding:'20px 0'}}>해당하는 학생이 없어요.</div>
          :<div className="db-st-wrap">
            <table className="db-st-tbl" style={{minWidth:ST_TABLE_W}}>
              <colgroup>
                <col style={{width:ST_HANDLE_W}}/>
                {ST_COLS.map(c=><col key={c.key} style={{width:c.w}}/>)}
                <col style={{width:ST_DEL_W}}/>
              </colgroup>
              <thead>
                <tr>
                  <th className="db-st-th db-st-pin" style={{left:0}}></th>
                  {ST_COLS.map(c=>{
                    const pinned=ST_PIN_LEFT[c.key]!==undefined;
                    const lastPin=pinned&&!ST_COLS[ST_COLS.indexOf(c)+1]?.pin;
                    return(
                      <th key={c.key}
                          className={`db-st-th sortable${sortCol===c.key?' sorted':''}${pinned?' db-st-pin':''}${lastPin?' pin-edge':''}${c.type==='money'?' num':''}`}
                          style={pinned?{left:ST_PIN_LEFT[c.key]}:undefined}
                          onClick={()=>handleSortClick(c.key)}>
                        {c.label}{sortCol===c.key&&<span className="db-st-sort">{sortDir==='asc'?'↑':'↓'}</span>}
                      </th>
                    );
                  })}
                  <th className="db-st-th"></th>
                </tr>
              </thead>
              <tbody>
                {sortedVisible.map(s=>{
                  const sKey=keyOf(s);
                  const isEditingRow=editing&&editing.key===sKey;
                  return(
                    <tr key={sKey}
                        onDragOver={e=>canReorder&&e.preventDefault()}
                        onDrop={()=>handleDrop(sKey)}
                        onDragEnd={()=>setDragKey(null)}
                        className={`db-st-tr${isEditingRow?' editing-row':''}${s._isNew?' _new-row':''}${dragKey===sKey?' dragging':''}`}>
                      <td className="db-st-td db-st-pin" style={{left:0}}>
                        <div className={`db-st-drag-handle${canReorder?'':' disabled'}`}
                             draggable={canReorder}
                             onDragStart={e=>{
                               if(!canReorder)return;
                               setDragKey(sKey);
                               const row=e.currentTarget.closest('tr');
                               if(row)e.dataTransfer.setDragImage(row,20,20);
                             }}
                             title={canReorder?'드래그해서 순서 변경':'전체 보기·정렬 없음 상태에서만 순서 변경 가능'}>⠿</div>
                      </td>
                      {ST_COLS.map((col,ci)=>{
                        const isEditingCell=isEditingRow&&editing.colKey===col.key;
                        const val=s[col.key]||'';
                        const pinned=ST_PIN_LEFT[col.key]!==undefined;
                        const lastPin=pinned&&!ST_COLS[ci+1]?.pin;
                        return(
                          <td key={col.key}
                              className={`db-st-td${pinned?' db-st-pin':''}${lastPin?' pin-edge':''}${col.key==='이름'?' name':''}`}
                              style={pinned?{left:ST_PIN_LEFT[col.key]}:undefined}>
                            {isEditingCell?(
                              col.type==='select'
                                ?<select className="db-st-select" autoFocus value={editVal}
                                    onChange={e=>handleSelectChange(sKey,col.key,e.target.value)}
                                    onBlur={commitEdit} onKeyDown={handleKey}>
                                    {col.opts.map(o=><option key={o}>{o}</option>)}
                                  </select>
                                :col.type==='date'
                                  ?<input type="date" className="db-st-input" autoFocus
                                      value={toDateInput(editVal)}
                                      onChange={e=>setEditVal(fromDateInput(e.target.value))}
                                      onBlur={commitEdit} onKeyDown={handleKey}/>
                                  :col.type==='money'
                                  ?<input className="db-st-input" autoFocus inputMode="decimal" placeholder="$"
                                      value={editVal}
                                      onChange={e=>setEditVal(e.target.value.replace(/[^0-9.]/g,''))}
                                      onBlur={commitEdit} onKeyDown={handleKey}/>
                                  :<input className="db-st-input" autoFocus value={editVal}
                                      onChange={e=>setEditVal(e.target.value)}
                                      onBlur={commitEdit} onKeyDown={handleKey}
                                      onPaste={handlePaste}/>
                            ):(
                              <div className={`db-st-td-inner${col.type==='money'?' num':''}${col.type==='date'?' date':''}`}
                                title={col.wrap&&val?val:undefined}
                                onClick={()=>startEdit(sKey,col.key,col.type==='money'?String(parseMoney(val)??''):val)}>
                                {col.key==='구독여부'&&val
                                  ?<span className={`db-st-badge ${badgeClass(val)}`}>{val}</span>
                                  :col.key==='레벨'&&LEVEL_ORDER.includes(val)
                                  ?<span className={`db-st-lv lv${LEVEL_ORDER.indexOf(val)}`}>{val}</span>
                                  :col.type==='money'
                                  ?(fmtMoney(val)?<span className="db-st-money">{fmtMoney(val)}</span>:<span className="db-st-empty">—</span>)
                                  :col.type==='date'&&val
                                  ?<span className="db-st-txt" title={val}>{fmtDateShort(val)}</span>
                                  :val
                                  ?<span className={col.wrap?'db-st-txt clamp':'db-st-txt'}>{val}</span>
                                  :<span className="db-st-empty">—</span>
                                }
                              </div>
                            )}
                          </td>
                        );
                      })}
                      <td className="db-st-td">
                        <button className="db-st-del-btn" onClick={()=>setConfirmDel(sKey)} title="삭제" aria-label={`${s['이름']||'학생'} 삭제`}>🗑</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        }
        {confirmDel!==null&&(
          <ConfirmDelete
            label={findStudent(confirmDel)?.['이름']||'신규 학생'}
            onConfirm={()=>deleteStudent(confirmDel)}
            onCancel={()=>setConfirmDel(null)}
          />
        )}
      </>}
    </div>
  );
}
function TeacherStudents({data,save,visits=[]}){
  const [del,setDel]=useState(null);
  const stu=data.stu;
  const visitInfo=useMemo(()=>{
    const weekAgo=Date.now()-7*86400000, info={};
    for(const v of visits){
      if(v.k!=="login")continue;
      const i=info[v.n]||(info[v.n]={last:0,week:0});
      if(v.t>i.last)i.last=v.t;
      if(v.t>=weekAgo)i.week++;
    }
    return info;
  },[visits]);
  const upd=async(name,status)=>{const u=stu.map(s=>s.name===name?{...s,status}:s);await save("stu",u);};
  const doDelete=async()=>{await save("stu",stu.filter(s=>s.name!==del));setDel(null);};
  const pending=stu.filter(s=>s.status==="pending");
  const approved=stu.filter(s=>s.status==="approved");
  const rejected=stu.filter(s=>s.status==="rejected");
  return(
    <div>
      <SectionTitle ko="학생 관리" en="Students"/>
      {pending.length>0&&<div className="mb-4">
        <div className="flex items-center gap-2 mb-2"><span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">NEW</span><span className="font-bold text-sm text-slate-700">승인 대기 ({pending.length})</span></div>
        {pending.map(s=>(
          <div key={s.name} className="bg-amber-50 border-2 border-amber-200 rounded-xl p-3 mb-2">
            <div className="font-bold text-slate-800 mb-2">{s.name}</div>
            <div className="flex gap-2">
              <button onClick={()=>upd(s.name,"approved")} className="flex-1 bg-green-500 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1"><UserCheck className="w-4 h-4"/>승인</button>
              <button onClick={()=>upd(s.name,"rejected")} className="flex-1 bg-white border border-red-300 text-red-600 py-2 rounded-lg text-sm flex items-center justify-center gap-1"><UserX className="w-4 h-4"/>거절</button>
            </div>
          </div>
        ))}
      </div>}
      <div className="mb-3 font-bold text-sm text-slate-700">승인됨 ({approved.length})</div>
      {approved.length===0?<Empty ko="아직 없어요" en="No approved students"/>:approved.map(s=>(
        <div key={s.name} className="bg-white rounded-xl p-3 mb-2 border border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-sm">{s.name[0]}</div>
            <div>
              <div className="font-medium text-slate-800">{s.name}</div>
              <div className="text-xs text-slate-400">
                {visitInfo[s.name]
                  ?`마지막 접속 ${fmtVisitTime(visitInfo[s.name].last)} · 7일간 ${visitInfo[s.name].week}회`
                  :"접속 기록 없음"}
              </div>
            </div>
          </div>
          <button onClick={()=>setDel(s.name)} className="text-slate-300 hover:text-red-500 p-1"><Trash2 className="w-4 h-4"/></button>
        </div>
      ))}
      {rejected.length>0&&<><div className="mt-4 mb-2 font-bold text-sm text-slate-500">거절됨 ({rejected.length})</div>
        {rejected.map(s=>(
          <div key={s.name} className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-500">{s.name}</span>
            <div className="flex gap-3"><button onClick={()=>upd(s.name,"approved")} className="text-xs text-green-600">승인으로 변경</button><button onClick={()=>setDel(s.name)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-3.5 h-3.5"/></button></div>
          </div>
        ))}
      </>}
      {del&&<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={()=>setDel(null)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-xs text-center" onClick={e=>e.stopPropagation()}>
          <Trash2 className="w-10 h-10 text-red-400 mx-auto mb-3"/>
          <p className="font-bold text-slate-800 mb-1">삭제할까요?</p>
          <p className="text-sm font-bold text-indigo-600 mb-4">{del}</p>
          <div className="flex gap-2"><button onClick={()=>setDel(null)} className="flex-1 bg-slate-100 py-2 rounded-lg text-sm">취소</button><button onClick={doDelete} className="flex-1 bg-red-500 text-white py-2 rounded-lg text-sm">삭제</button></div>
        </div>
      </div>}
    </div>
  );
}

const toEmbedUrl=url=>{
  if(!url)return"";
  const slides=url.match(/docs\.google\.com\/presentation\/d\/([\w-]+)/);
  if(slides)return`https://docs.google.com/presentation/d/${slides[1]}/embed?start=false&loop=false`;
  const docs=url.match(/docs\.google\.com\/document\/d\/([\w-]+)/);
  if(docs)return`https://docs.google.com/document/d/${docs[1]}/preview`;
  const sheets=url.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/);
  if(sheets)return`https://docs.google.com/spreadsheets/d/${sheets[1]}/preview`;
  return url;
};

function MatContent({m}){
  const isPdf=/\.pdf(\?|#|$)/i.test(m.embed||"");
  return(
    <div className="space-y-3">
      {m.embed&&(
        <div className="space-y-1.5">
          <div className="rounded-xl overflow-hidden bg-slate-100" style={{position:"relative",paddingTop:isPdf?"130%":"56.25%"}}>
            <iframe src={toEmbedUrl(m.embed)} style={{position:"absolute",top:0,left:0,width:"100%",height:"100%"}} frameBorder="0" allowFullScreen title={m.title}/>
          </div>
          <a href={m.embed} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-600 text-sm font-medium hover:bg-indigo-100 transition">
            <ExternalLink className="w-4 h-4"/>전체화면으로 열기
          </a>
        </div>
      )}
      {(m.images||[]).filter(Boolean).map((img,i)=>(
        <a key={i} href={img} target="_blank" rel="noopener noreferrer">
          <img src={img} alt={`자료 ${i+1}`} className="w-full rounded-xl cursor-pointer hover:opacity-90 transition" onError={e=>e.target.style.display="none"}/>
        </a>
      ))}
      {m.content&&<p className="text-sm text-slate-600 whitespace-pre-wrap">{m.content}</p>}
      {m.link&&<a href={m.link} target="_blank" rel="noopener noreferrer" className="text-indigo-500 text-sm inline-block">🔗 링크</a>}
    </div>
  );
}

function TeacherMat({data,save}){
  const mat=data.mat;
  const [form,setForm]=useState(null);
  const [open,setOpen]=useState(null);
  const [delTarget,setDelTarget]=useState(null);
  const E={id:null,title:"",content:"",link:"",images:[],embed:""};
  const upd=f=>setForm(p=>({...p,...f}));
  const saveForm=async()=>{
    if(!form.title.trim())return;
    const u=form.id?mat.map(m=>m.id===form.id?{...m,...form}:m):[{...form,id:Date.now()+"",createdAt:new Date().toISOString()},...mat];
    await save("mat",u);setForm(null);
  };
  const del=async id=>{await save("mat",mat.filter(m=>m.id!==id));};
  const moveUp=async origIdx=>{
    if(origIdx===0)return;
    const arr=[...mat];[arr[origIdx-1],arr[origIdx]]=[arr[origIdx],arr[origIdx-1]];
    await save("mat",arr);
  };
  const moveDown=async origIdx=>{
    if(origIdx>=mat.length-1)return;
    const arr=[...mat];[arr[origIdx],arr[origIdx+1]]=[arr[origIdx+1],arr[origIdx]];
    await save("mat",arr);
  };
  const imgs=form?.images||[];
  return(
    <div>
      <div className="flex justify-between items-center mb-3">
        <SectionTitle ko="학습 자료" en="Materials"/>
        {!form&&<button onClick={()=>setForm(E)} className="bg-purple-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1"><Plus className="w-4 h-4"/>추가</button>}
      </div>
      {form&&<div className="bg-white rounded-xl p-4 mb-3 border-2 border-purple-200 space-y-2">
        <div className="text-xs font-bold text-purple-600">{form.id?"✏️ 수정":"➕ 새 자료"}</div>
        <input placeholder="제목 / Title" value={form.title} onChange={e=>upd({title:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-purple-400 focus:outline-none"/>
        <textarea placeholder="내용 / Content (선택)" value={form.content} onChange={e=>upd({content:e.target.value})} rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-purple-400 focus:outline-none"/>
        <div className="rounded-lg border border-slate-200 p-3 space-y-2 bg-slate-50">
          <p className="text-xs font-medium text-slate-600">🖼 이미지 URL</p>
          {imgs.map((img,i)=>(
            <div key={i} className="flex gap-1">
              <input value={img} onChange={e=>{const a=[...imgs];a[i]=e.target.value;upd({images:a});}} placeholder="https://..." className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none bg-white"/>
              <button onClick={()=>upd({images:imgs.filter((_,j)=>j!==i)})} className="text-slate-300 hover:text-red-400 p-1"><Trash2 className="w-3.5 h-3.5"/></button>
            </div>
          ))}
          <button onClick={()=>upd({images:[...imgs,""]})} className="text-purple-600 text-xs hover:underline">+ 이미지 추가</button>
        </div>
        <div className="rounded-lg border border-slate-200 p-3 bg-slate-50 space-y-1">
          <p className="text-xs font-medium text-slate-600">📄 Google 문서 · PDF 링크 (Slides · Docs · Sheets · PDF)</p>
          <input placeholder="공유 링크 붙여넣기 → 자동으로 뷰어 모드 변환" value={form.embed||""} onChange={e=>upd({embed:e.target.value})} className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none bg-white"/>
        </div>
        <input placeholder="🔗 외부 링크 (선택)" value={form.link} onChange={e=>upd({link:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-purple-400 focus:outline-none"/>
        <div className="flex gap-2"><button onClick={saveForm} className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm">저장</button><button onClick={()=>setForm(null)} className="bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-sm">취소</button></div>
      </div>}
      {mat.length===0&&!form?<Empty ko="자료가 없습니다" en="No materials yet"/>:mat.filter(m=>m.id!==form?.id).map((m,fi,fa)=>{
        const oi=mat.findIndex(x=>x.id===m.id);
        return(
        <div key={m.id} className="bg-white rounded-xl mb-2 border border-slate-200">
          <div className="flex items-center px-3 py-3">
            <button onClick={()=>setOpen(open===m.id?null:m.id)} className="flex-1 flex items-center gap-2 text-left min-w-0">
              <PixelIcon name="mat" size={30}/><span className="font-medium text-slate-800 text-sm truncate">{m.title}</span>
              {open===m.id?<ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0"/>:<ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0"/>}
            </button>
            <div className="flex gap-0.5 ml-2">
              <button onClick={()=>moveUp(oi)} disabled={fi===0} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowUp className="w-3.5 h-3.5"/></button>
              <button onClick={()=>moveDown(oi)} disabled={fi===fa.length-1} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowDown className="w-3.5 h-3.5"/></button>
              <button onClick={()=>setForm({id:m.id,title:m.title,content:m.content||"",link:m.link||"",images:m.images||[],embed:m.embed||""})} className="text-slate-400 hover:text-indigo-500 p-1.5 rounded-lg"><Edit3 className="w-4 h-4"/></button>
              <button onClick={()=>setDelTarget(m)} className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg"><Trash2 className="w-4 h-4"/></button>
            </div>
          </div>
          {open===m.id&&<div className="px-3 pb-3 border-t border-slate-100 pt-3"><MatContent m={m}/></div>}
        </div>
        );
      })}
      {delTarget&&<ConfirmDelete label={delTarget.title} onConfirm={async()=>{await del(delTarget.id);setDelTarget(null);}} onCancel={()=>setDelTarget(null)}/>}
    </div>
  );
}

function TeacherTB({data,save}){
  const tb=data.tb;
  const E={id:null,title:"",sl:"",lv:"beginner",desc:"",ko:"",en:""};
  const [form,setForm]=useState(null);
  const [delTarget,setDelTarget]=useState(null);
  const upd=f=>setForm(p=>({...p,...f}));
  const saveForm=async()=>{
    if(!form.title.trim())return;
    const u=form.id?tb.map(t=>t.id===form.id?{...form}:t):[...tb,{...form,id:"tb"+Date.now()}];
    await save("tb",u);setForm(null);
  };
  const del=async id=>{await save("tb",tb.filter(t=>t.id!==id));};
  const moveUp=async oi=>{if(oi===0)return;const a=[...tb];[a[oi-1],a[oi]]=[a[oi],a[oi-1]];await save("tb",a);};
  const moveDown=async oi=>{if(oi>=tb.length-1)return;const a=[...tb];[a[oi],a[oi+1]]=[a[oi+1],a[oi]];await save("tb",a);};
  return(
    <div>
      <div className="flex justify-between items-center mb-3">
        <SectionTitle ko="수업교재" en="Textbooks"/>
        {!form&&<button onClick={()=>setForm(E)} className="bg-purple-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1"><Plus className="w-4 h-4"/>추가</button>}
      </div>
      {form&&<div className="bg-white rounded-xl p-4 mb-3 border-2 border-purple-200 space-y-2">
        <div className="text-xs font-bold text-purple-600">{form.id?"✏️ 수정":"➕ 새 교재"}</div>
        <input placeholder="제목 / Title" value={form.title} onChange={e=>upd({title:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-purple-400"/>
        <div className="grid grid-cols-2 gap-2">
          <input placeholder="세종 단계 (입문/1/2...)" value={form.sl} onChange={e=>upd({sl:e.target.value})} className="px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"/>
          <select value={form.lv} onChange={e=>upd({lv:e.target.value})} className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none">
            <option value="beginner">🌱 초급</option><option value="intermediate">⭐ 중급</option><option value="advanced">🏆 고급</option>
          </select>
        </div>
        <textarea placeholder="설명 / Description" value={form.desc} onChange={e=>upd({desc:e.target.value})} rows={2} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"/>
        <input placeholder="🇰🇷 한국어판 Google Drive URL" value={form.ko} onChange={e=>upd({ko:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"/>
        <input placeholder="🇺🇸 English URL (선택)" value={form.en} onChange={e=>upd({en:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none"/>
        <div className="flex gap-2"><button onClick={saveForm} className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm">저장</button><button onClick={()=>setForm(null)} className="bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-sm">취소</button></div>
      </div>}
      {tb.filter(t=>t.id!==form?.id).map((t,fi,fa)=>{
        const oi=tb.findIndex(x=>x.id===t.id);
        return(
        <div key={t.id} className="bg-white rounded-xl p-4 mb-2 border border-slate-200">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex gap-2 flex-wrap mb-1"><LvBadge lv={t.lv}/>{t.sl&&<span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Sejong {t.sl}</span>}</div>
              <p className="font-bold text-slate-800 text-sm">{t.title}</p>
              {t.desc&&<p className="text-xs text-slate-500 mt-1 whitespace-pre-wrap">{t.desc}</p>}
              <div className="flex gap-3 mt-2">
                {t.ko&&<a href={t.ko} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 flex items-center gap-1">🇰🇷 한국어판<ExternalLink className="w-3 h-3"/></a>}
                {t.en&&<a href={t.en} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 flex items-center gap-1">🇺🇸 English<ExternalLink className="w-3 h-3"/></a>}
              </div>
            </div>
            <div className="flex gap-0.5">
              <button onClick={()=>moveUp(oi)} disabled={fi===0} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowUp className="w-3.5 h-3.5"/></button>
              <button onClick={()=>moveDown(oi)} disabled={fi===fa.length-1} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowDown className="w-3.5 h-3.5"/></button>
              <button onClick={()=>setForm({id:t.id,title:t.title,sl:t.sl,lv:t.lv,desc:t.desc,ko:t.ko,en:t.en})} className="text-slate-400 hover:text-indigo-500 p-1.5 rounded-lg"><Edit3 className="w-4 h-4"/></button>
              <button onClick={()=>setDelTarget(t)} className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg"><Trash2 className="w-4 h-4"/></button>
            </div>
          </div>
        </div>
        );
      })}
      {delTarget&&<ConfirmDelete label={delTarget.title} onConfirm={async()=>{await del(delTarget.id);setDelTarget(null);}} onCancel={()=>setDelTarget(null)}/>}
    </div>
  );
}

const vocNorm=w=>String(w||"").replace(/[\s0-9()~.\-]/g,"");
// Adds LEVEL_VOC words to the sets named after each level (e.g. "초급1", "초급 1 단어"),
// skipping any word already in any set, and creates missing level sets.
const planLevelAdd=voc=>{
  const sets=voc.map(v=>({...v,words:[...(v.words||[])]}));
  const have=new Set(sets.flatMap(v=>v.words.map(w=>vocNorm(w.word))));
  const summary=[];
  let lastLevelIdx=-1;
  for(const lv of Object.keys(LEVEL_VOC)){
    let idx=sets.findIndex(v=>{const n=String(v.name||"").replace(/\s/g,"");return n===lv||(n.startsWith(lv)&&!/^\d/.test(n.slice(lv.length)));});
    const add=LEVEL_VOC[lv].filter(w=>{const n=vocNorm(w.word);if(have.has(n))return false;have.add(n);return true;}).map(w=>({...w}));
    let created=false;
    if(idx<0){
      if(!add.length){summary.push({lv,added:0,created});continue;}
      idx=lastLevelIdx>=0?lastLevelIdx+1:sets.length;
      sets.splice(idx,0,{id:Date.now()+"-"+lv,name:lv,words:[],createdAt:new Date().toISOString()});
      created=true;
    }
    sets[idx].words.push(...add);
    lastLevelIdx=idx;
    summary.push({lv,added:add.length,created});
  }
  return {sets,summary};
};
function TeacherVoc({data,save}){
  const voc=data.voc;
  const [form,setForm]=useState(null);
  const [rows,setRows]=useState([{word:"",meaning:""}]);
  const [genModal,setGenModal]=useState(false);
  const [genName,setGenName]=useState("");
  const [delTarget,setDelTarget]=useState(null);
  const openAdd=()=>{setForm({id:null,name:""});setRows([{word:"",meaning:""}]);};
  const openEdit=s=>{setForm({id:s.id,name:s.name});setRows([...s.words.map(w=>({...w})),{word:"",meaning:""}]);};
  const updRow=(i,f,v)=>{const r=[...rows];r[i][f]=v;setRows(r);};
  const saveForm=async()=>{
    if(!form.name.trim())return;
    const words=rows.filter(r=>r.word.trim()&&r.meaning.trim());
    if(!words.length)return;
    const entry={id:form.id||Date.now()+"",name:form.name.trim(),words,createdAt:form.id?voc.find(v=>v.id===form.id)?.createdAt:new Date().toISOString()};
    const u=form.id?voc.map(v=>v.id===form.id?entry:v):[entry,...voc];
    await save("voc",u);setForm(null);
  };
  const del=async id=>{await save("voc",voc.filter(v=>v.id!==id));};
  const moveUp=async oi=>{if(oi===0)return;const a=[...voc];[a[oi-1],a[oi]]=[a[oi],a[oi-1]];await save("voc",a);};
  const moveDown=async oi=>{if(oi>=voc.length-1)return;const a=[...voc];[a[oi],a[oi+1]]=[a[oi+1],a[oi]];await save("voc",a);};
  const doAutoGen=async()=>{
    if(!genName.trim())return;
    const lower=genName.toLowerCase();
    const existingWords=new Set(voc.flatMap(s=>(s.words||[]).map(w=>w.word)));
    let matched=TOPIC_VOC.find(t=>t.keywords.some(k=>lower.includes(k.toLowerCase())));
    if(!matched) matched=TOPIC_VOC.find(t=>t.topic.toLowerCase().split(/[\/·]/).some(p=>lower.includes(p.trim())));
    const pool=(matched?matched.words:TOPIC_VOC.flatMap(t=>t.words)).filter(w=>!existingWords.has(w.word)).map(w=>({...w}));
    if(!pool.length){window.alert("이미 모든 관련 단어가 존재합니다. 다른 주제를 시도해보세요.");return;}
    await save("voc",[{id:Date.now()+"",name:genName.trim(),words:pool,createdAt:new Date().toISOString()},...voc]);
    setGenModal(false);setGenName("");
  };
  const [lvBusy,setLvBusy]=useState(false);
  const doLevelAdd=async()=>{
    const {summary}=planLevelAdd(voc);
    const total=summary.reduce((a,x)=>a+x.added,0);
    if(!total){window.alert("추가할 새 단어가 없습니다. 이미 모든 레벨 단어가 들어 있어요.");return;}
    const lines=summary.map(x=>`${x.lv}: +${x.added}개${x.created?" (새 단어장)":""}`).join("\n");
    if(!window.confirm(`레벨별 단어를 추가합니다 (기존 단어와 겹치는 건 제외).\n\n${lines}\n\n총 ${total}개. 계속할까요?`))return;
    setLvBusy(true);
    try{
      let result=null;
      await runTransaction(db,async tx=>{
        const ref=doc(db,"data","vocab");
        const snap=await tx.get(ref);
        const cur=snap.exists()&&Array.isArray(snap.data().value)?snap.data().value:voc;
        result=planLevelAdd(cur);
        tx.set(ref,{value:result.sets});
      });
      await save("voc",result.sets);
      const added=result.summary.reduce((a,x)=>a+x.added,0);
      window.alert(`${added}개 단어를 추가했어요. 플래시카드에도 바로 반영됩니다.`);
    }catch(e){
      console.error(e);
      window.alert("저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.");
    }finally{setLvBusy(false);}
  };
  const delPractice=async()=>{
    const cnt=voc.filter(v=>v.practice).length;
    if(!cnt){window.alert("연습용 단어장이 없습니다.");return;}
    if(!window.confirm(`연습용 단어장 ${cnt}개를 모두 삭제합니다. 계속할까요?`))return;
    await save("voc",voc.filter(v=>!v.practice));
  };
  return(
    <div>
      <div className="flex justify-between items-center mb-3">
        <SectionTitle ko="단어장" en="Vocabulary"/>
        {!form&&<div className="flex gap-2 flex-wrap justify-end">
          {voc.some(v=>v.practice)&&<button onClick={delPractice} className="bg-red-100 text-red-600 px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1"><Trash2 className="w-4 h-4"/>연습용 삭제</button>}
          <button onClick={doLevelAdd} disabled={lvBusy} className="bg-emerald-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1 disabled:opacity-60">{lvBusy?<Loader2 className="w-4 h-4 animate-spin"/>:<Layers className="w-4 h-4"/>}레벨 단어 추가</button>
          <button onClick={()=>setGenModal(true)} className="bg-indigo-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1"><Sparkles className="w-4 h-4"/>자동생성</button>
          <button onClick={openAdd} className="bg-purple-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1"><Plus className="w-4 h-4"/>만들기</button>
        </div>}
      </div>
      {form&&<div className="bg-white rounded-xl p-4 mb-3 border-2 border-purple-200 space-y-2">
        <div className="text-xs font-bold text-purple-600">{form.id?"✏️ 수정":"➕ 새 단어장"}</div>
        <input placeholder="단어장 이름 / Set name" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-purple-400 focus:outline-none font-medium"/>
        <div className="rounded-lg border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-[28px_1fr_1fr_28px] bg-slate-50 text-xs text-slate-500 px-2 py-2 gap-1"><span>#</span><span>단어</span><span>뜻 (English)</span><span></span></div>
          {rows.map((r,i)=>(
            <div key={i} className="grid grid-cols-[28px_1fr_1fr_28px] gap-1 px-2 py-1 border-t border-slate-100 items-center">
              <span className="text-xs text-slate-400">{i+1}</span>
              <input value={r.word} onChange={e=>updRow(i,"word",e.target.value)} placeholder="단어" className="px-2 py-1 rounded border border-slate-200 text-sm focus:outline-none focus:border-purple-400"/>
              <input value={r.meaning} onChange={e=>updRow(i,"meaning",e.target.value)} placeholder="meaning" className="px-2 py-1 rounded border border-slate-200 text-sm focus:outline-none focus:border-purple-400"/>
              <button onClick={()=>rows.length>1&&setRows(rows.filter((_,j)=>j!==i))} className="text-slate-300 hover:text-red-400 flex items-center justify-center"><Trash2 className="w-3.5 h-3.5"/></button>
            </div>
          ))}
        </div>
        <button onClick={()=>setRows([...rows,{word:"",meaning:""}])} className="text-purple-600 text-sm hover:underline">+ 단어 추가</button>
        <div className="flex gap-2"><button onClick={saveForm} className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm">저장</button><button onClick={()=>setForm(null)} className="bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-sm">취소</button></div>
      </div>}
      {voc.length===0&&!form?<Empty ko="단어장이 없습니다" en="No vocabulary sets yet"/>:voc.map((s,fi,fa)=>{
        const oi=voc.findIndex(x=>x.id===s.id);
        return(
        <div key={s.id} className="bg-white rounded-xl p-4 mb-2 border border-slate-200 flex justify-between items-center">
          <div className="px-row"><PixelIcon name="voc" size={42}/><div><p className="font-bold text-slate-800">{s.name}</p><p className="text-xs text-slate-500">{s.words.length}개 단어</p></div></div>
          <div className="flex gap-0.5">
            <button onClick={()=>moveUp(oi)} disabled={fi===0} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowUp className="w-3.5 h-3.5"/></button>
            <button onClick={()=>moveDown(oi)} disabled={fi===fa.length-1} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowDown className="w-3.5 h-3.5"/></button>
            <button onClick={()=>openEdit(s)} className="text-slate-400 hover:text-indigo-500 p-1.5 rounded-lg"><Edit3 className="w-4 h-4"/></button>
            <button onClick={()=>setDelTarget(s)} className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg"><Trash2 className="w-4 h-4"/></button>
          </div>
        </div>
        );
      })}
      {genModal&&<div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={()=>setGenModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-sm" onClick={e=>e.stopPropagation()}>
          <h3 className="font-bold text-slate-800 mb-1 flex items-center gap-2"><Sparkles className="w-5 h-5 text-indigo-500"/>단어장 자동생성</h3>
          <p className="text-xs text-slate-500 mb-4">단어장 이름(주제)을 입력하면 관련 단어를 자동으로 추가합니다.<br/>이미 업로드된 단어는 제외됩니다.</p>
          <input autoFocus placeholder="예: 식당 표현, 여행 어휘, K-pop 용어..." value={genName} onChange={e=>setGenName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doAutoGen()} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-indigo-400 focus:outline-none mb-3"/>
          <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">추천 주제: 식당/외식 · 여행/관광 · 쇼핑/패션 · 연애/관계 · K-pop/연예 · 인터넷/SNS · 요리 · 집/생활 · 학교/교육 · 스포츠/운동</p>
          <div className="flex gap-2">
            <button onClick={()=>setGenModal(false)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl text-sm">취소</button>
            <button onClick={doAutoGen} className="flex-1 bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1"><Sparkles className="w-4 h-4"/>생성하기</button>
          </div>
        </div>
      </div>}
      {delTarget&&<ConfirmDelete label={delTarget.name} onConfirm={async()=>{await del(delTarget.id);setDelTarget(null);}} onCancel={()=>setDelTarget(null)}/>}
    </div>
  );
}

const wordKey = w => `${w.word}|${w.meaning}`;
const shuffleArr = arr => {
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
};

function TeacherFlash({data,save}){
  const decks=data?.voc?.length?data.voc:FLASH_DECKS;
  const [multiMode,setMultiMode]=useState(false);
  const [selectedIds,setSelectedIds]=useState([]);
  const [session,setSession]=useState(null);
  const [idx,setIdx]=useState(0);
  const [flipped,setFlipped]=useState(false);
  const [checked,setChecked]=useState(()=>new Set());
  const [done,setDone]=useState(false);
  const usingVoc=!!(data?.voc?.length);
  const moveUp=async oi=>{if(!usingVoc||oi===0)return;const a=[...data.voc];[a[oi-1],a[oi]]=[a[oi],a[oi-1]];await save("voc",a);};
  const moveDown=async oi=>{if(!usingVoc||oi>=data.voc.length-1)return;const a=[...data.voc];[a[oi],a[oi+1]]=[a[oi+1],a[oi]];await save("voc",a);};
  const toggleSel=id=>setSelectedIds(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
  const openSingle=d=>{setSession({id:d.id,name:d.name,words:d.words});setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);};
  const startMerged=()=>{
    const sel=decks.filter(d=>selectedIds.includes(d.id));
    if(!sel.length)return;
    const words=sel.flatMap(d=>d.words);
    setSession({id:"merged",name:`선택한 ${sel.length}개 단어장`,words});
    setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);
  };
  const back=()=>{setSession(null);setIdx(0);setFlipped(false);setMultiMode(false);setSelectedIds([]);setChecked(new Set());setDone(false);};
  const go=dir=>{
    if(dir===1&&idx===session.words.length-1){setDone(true);return;}
    setFlipped(false);
    setIdx(i=>(i+dir+session.words.length)%session.words.length);
  };
  const toggleCheck=w=>setChecked(prev=>{
    const next=new Set(prev);
    const key=wordKey(w);
    next.has(key)?next.delete(key):next.add(key);
    return next;
  });
  const reviewChecked=()=>{
    const words=session.words.filter(w=>checked.has(wordKey(w)));
    setSession(s=>({...s,words}));
    setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);
  };
  const restart=()=>{setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);};
  const shuffle=()=>{setSession(s=>({...s,words:shuffleArr(s.words)}));setIdx(0);setFlipped(false);};
  const stopHere=()=>setDone(true);

  if(!session){
    const selectedWordCount=decks.filter(d=>selectedIds.includes(d.id)).reduce((s,d)=>s+d.words.length,0);
    return(
      <div className="pb-16">
        <SectionTitle ko="플래시카드" en="Flashcards"/>
        <p className="text-xs text-slate-500 mb-3">단어장을 선택하고 카드를 넘기며 학습하세요. (선생님 전용)</p>
        <button onClick={()=>{setMultiMode(m=>!m);setSelectedIds([]);}} className={`mb-3 px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1 ${multiMode?"bg-indigo-500 text-white":"bg-indigo-50 text-indigo-600"}`}>
          <Layers className="w-4 h-4"/>{multiMode?"덱 여러 개 선택 중 · Tap to cancel":"여러 덱 합쳐서 학습 · Merge decks"}
        </button>
        {decks.map((d,fi,fa)=>{
          const isSel=selectedIds.includes(d.id);
          const oi=usingVoc?data.voc.findIndex(x=>x.id===d.id):fi;
          return(
            <div key={d.id} onClick={()=>multiMode&&toggleSel(d.id)} className={`bg-white rounded-xl p-4 mb-2 border flex items-center justify-between ${multiMode?`cursor-pointer ${isSel?"border-indigo-400 ring-2 ring-indigo-100":"border-slate-200"}`:"border-slate-200"}`}>
              <PixelIcon name="flash" size={42} className="mr-3"/><div className="flex-1 min-w-0 mr-2"><p className="font-bold text-slate-800 truncate">{d.name}</p><p className="text-xs text-slate-500">{d.words.length}개 단어</p></div>
              {multiMode?
                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${isSel?"bg-indigo-500 border-indigo-500":"border-slate-300"}`}>{isSel&&<CheckCircle className="w-4 h-4 text-white"/>}</div>
              :<div className="flex gap-0.5 items-center">
                {usingVoc&&<><button onClick={e=>{e.stopPropagation();moveUp(oi);}} disabled={fi===0} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowUp className="w-3.5 h-3.5"/></button>
                <button onClick={e=>{e.stopPropagation();moveDown(oi);}} disabled={fi===fa.length-1} className="text-slate-300 hover:text-indigo-500 p-1.5 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"><ArrowDown className="w-3.5 h-3.5"/></button></>}
                <button onClick={()=>openSingle(d)} className="bg-indigo-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1 ml-1"><Layers className="w-4 h-4"/>시작<span className="text-xs font-normal opacity-70"> · Start</span></button>
              </div>}
            </div>
          );
        })}
        {multiMode&&selectedIds.length>0&&
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-3 z-20">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">선택 {selectedIds.length}개 · 총 {selectedWordCount}장</span>
              <button onClick={startMerged} className="bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-1"><Layers className="w-4 h-4"/>학습 시작<span className="text-xs font-normal opacity-70"> · Start</span></button>
            </div>
          </div>
        }
      </div>
    );
  }
  if(done){
    const checkedCount=session.words.filter(w=>checked.has(wordKey(w))).length;
    const reviewed=idx+1;
    return(
      <div>
        <button onClick={back} className="text-slate-500 text-sm mb-3 hover:underline">← 목록으로<span className="opacity-70"> · Back</span></button>
        <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
          <p className="text-lg font-bold text-slate-800 mb-1">학습 완료! 🎉</p>
          <p className="text-sm text-slate-500 mb-5">{session.name} · {session.words.length}장 중 {reviewed}장 학습 · 체크 {checkedCount}개</p>
          <div className="flex flex-col gap-2">
            {checkedCount>0&&<button onClick={reviewChecked} className="bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4"/>체크한 {checkedCount}개 다시 보기<span className="text-xs font-normal opacity-70"> · Review</span></button>}
            <button onClick={restart} className="bg-indigo-50 text-indigo-600 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1"><RotateCcw className="w-4 h-4"/>처음부터 다시<span className="text-xs font-normal opacity-70"> · Start over</span></button>
          </div>
        </div>
      </div>
    );
  }
  const w=session.words[idx];
  const isChecked=checked.has(wordKey(w));
  return(
    <div>
      <button onClick={back} className="text-slate-500 text-sm mb-3 hover:underline">← 목록으로<span className="opacity-70"> · Back</span></button>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-slate-800 text-lg">{session.name}</h2>
        <span className="text-xs text-slate-400">{idx+1} / {session.words.length}{checked.size>0&&` · 체크 ${checked.size}개`}</span>
      </div>
      <div className="relative">
        <button onClick={()=>toggleCheck(w)} aria-label="체크" className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center transition ${isChecked?"bg-emerald-500 border-emerald-500 text-white":"bg-white/90 border-slate-200 text-slate-300"}`}>
          <CheckCircle className="w-4 h-4"/>
        </button>
        <div onClick={()=>setFlipped(f=>!f)} style={{perspective:"1000px",overflow:"hidden",borderRadius:"1rem",maxWidth:"480px",margin:"0 auto"}} className="cursor-pointer select-none">
          <div style={{transformStyle:"preserve-3d",transition:"transform 0.5s",transform:flipped?"rotateY(180deg)":"none",willChange:"transform"}} className="relative h-96">
            <div style={{backfaceVisibility:"hidden"}} className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex flex-col items-center justify-center p-6 text-white shadow-lg">
              <span className="text-5xl font-bold text-center leading-tight">{w.meaning}</span>
              <span className="text-xs mt-4 opacity-70">탭하여 한국어 보기 · Tap to flip</span>
            </div>
            <div style={{backfaceVisibility:"hidden",transform:"rotateY(180deg)"}} className="absolute inset-0 bg-white border-2 border-indigo-200 rounded-2xl flex flex-col items-center justify-center p-6 shadow-lg">
              <span className="text-5xl font-bold text-indigo-700 text-center leading-tight">{w.word}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 mt-5">
        <button onClick={()=>go(-1)} className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm"><ArrowLeft className="w-5 h-5"/></button>
        <button onClick={()=>setFlipped(f=>!f)} className="px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-600 text-sm font-medium flex items-center gap-1"><RotateCcw className="w-4 h-4"/>뒤집기 · Flip</button>
        <button onClick={()=>go(1)} className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm"><ArrowRight className="w-5 h-5"/></button>
      </div>
      <div className="flex items-center justify-center gap-4 mt-3">
        <button onClick={shuffle} className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1"><Shuffle className="w-3.5 h-3.5"/>섞기 · Shuffle</button>
        <button onClick={stopHere} className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1"><FlagTriangleRight className="w-3.5 h-3.5"/>여기까지 · Stop here</button>
      </div>
    </div>
  );
}

function TeacherAnn({data,save}){
  const ann=data.ann;const[text,setText]=useState("");const[delTarget,setDelTarget]=useState(null);
  const post=async()=>{if(!text.trim())return;await save("ann",[{id:Date.now()+"",text:text.trim(),createdAt:new Date().toISOString()},...ann]);setText("");};
  const del=async id=>{await save("ann",ann.filter(a=>a.id!==id));};
  return(
    <div>
      <SectionTitle ko="공지사항" en="Announcements"/>
      <div className="bg-white rounded-xl p-4 mb-3 border border-slate-200 space-y-2">
        <textarea placeholder="학생들에게 공지할 내용..." value={text} onChange={e=>setText(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-purple-400 focus:outline-none"/>
        <button onClick={post} className="bg-purple-500 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1"><Megaphone className="w-4 h-4"/>공지 올리기</button>
      </div>
      {ann.length===0?<Empty ko="아직 공지가 없습니다" en="No announcements yet"/>:ann.map(a=>(
        <div key={a.id} className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-2">
          <div className="flex justify-between gap-2"><p className="text-sm text-slate-700 whitespace-pre-wrap flex-1">{a.text}</p><button onClick={()=>setDelTarget(a)} className="text-red-400 hover:text-red-600 flex-shrink-0"><Trash2 className="w-4 h-4"/></button></div>
          <p className="text-xs text-slate-400 mt-2">{new Date(a.createdAt).toLocaleString("ko-KR")}</p>
        </div>
      ))}
      {delTarget&&<ConfirmDelete label={delTarget.text.slice(0,40)+(delTarget.text.length>40?"…":"")} onConfirm={async()=>{await del(delTarget.id);setDelTarget(null);}} onCancel={()=>setDelTarget(null)}/>}
    </div>
  );
}

function StudentAnn({ann}){
  return(<div><SectionTitle ko="공지사항" en="Announcements"/>
    {ann.length===0?<Empty ko="공지가 없습니다" en="No announcements yet"/>:ann.map(a=>(
      <div key={a.id} className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-2">
        <div className="px-row"><PixelIcon name="ann" size={42}/><div className="min-w-0"><p className="text-sm text-slate-700 whitespace-pre-wrap">{a.text}</p>
        <p className="text-xs text-slate-400 mt-2">{new Date(a.createdAt).toLocaleString("ko-KR")}</p></div></div>
      </div>
    ))}
  </div>);
}

function StudentMat({mat}){
  const [open,setOpen]=useState("");
  return(<div><SectionTitle ko="학습 자료" en="Materials"/>
    {mat.length===0?<Empty ko="자료가 없습니다" en="No materials yet"/>:mat.map((m,idx)=>{
      const mid=m.id||String(idx);
      return(
        <div key={mid} className="bg-white rounded-xl mb-2 border border-slate-200">
          <button onClick={()=>setOpen(open===mid?"":mid)} className="w-full flex items-center justify-between px-4 py-3 text-left">
            <PixelIcon name={open===mid?"matOpen":"mat"} size={36} className="mr-3"/>
            <span className="font-medium text-slate-800 text-sm flex-1 min-w-0 truncate">{m.title}</span>
            {open===mid?<ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0"/>:<ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0"/>}
          </button>
          {open===mid&&<div className="px-4 pb-4 border-t border-slate-100 pt-3"><MatContent m={m}/></div>}
        </div>
      );
    })}
  </div>);
}

function StudentTB({tb}){
  const koUrl=t=>t.ko||t.koreanUrl||"";
  const enUrl=t=>t.en||t.englishUrl||"";
  return(<div><SectionTitle ko="수업교재" en="Textbooks"/>
    <p className="text-xs text-slate-500 mb-3 italic">세종학당 교재를 다운받으세요 / View or download</p>
    {tb.map(t=>(
      <div key={t.id} className="bg-white rounded-xl p-4 mb-3 border border-slate-200">
        <div className="flex gap-2 flex-wrap items-center mb-2"><PixelIcon name="tb" size={36}/><LvBadge lv={t.lv||t.level}/>{(t.sl||t.sejongLevel)&&<span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">Sejong {t.sl||t.sejongLevel}</span>}</div>
        <p className="font-bold text-slate-800 mb-1">{t.title}</p>
        {(t.desc||t.description)&&<p className="text-xs text-slate-500 whitespace-pre-wrap mb-3">{t.desc||t.description}</p>}
        <div className="flex flex-col gap-2">
          {koUrl(t)&&<a href={koUrl(t)} target="_blank" rel="noopener noreferrer" className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white py-3 rounded-xl text-sm font-medium text-center flex items-center justify-center gap-2">🇰🇷 한국어판 열기 <ExternalLink className="w-4 h-4"/></a>}
          {enUrl(t)&&<a href={enUrl(t)} target="_blank" rel="noopener noreferrer" className="w-full border-2 border-indigo-300 text-indigo-600 py-3 rounded-xl text-sm font-medium text-center flex items-center justify-center gap-2 bg-white">🇺🇸 English Version <ExternalLink className="w-4 h-4"/></a>}
        </div>
      </div>
    ))}
  </div>);
}

function StudentVoc({voc}){
  const [sel,setSel]=useState(null);const [mode,setMode]=useState(null);
  const [ans,setAns]=useState({});const [checked,setChecked]=useState(false);
  const back=()=>{setSel(null);setMode(null);setAns({});setChecked(false);};
  const printPDF=(s, isPractice=false)=>{
    const meanCell=w=>isPractice?'<td style="height:28px">&nbsp;</td>':`<td>${w.meaning}</td>`;
    const subtitle=isPractice?'<p style="font-size:11px;color:#94a3b8;margin-bottom:12px">연습용 워크시트 · 영어 뜻을 직접 적어보세요</p>':"";
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${s.name}</title><style>body{font-family:sans-serif;padding:24px;max-width:600px;margin:auto}h1{font-size:18px;color:#4338ca;border-bottom:2px solid #e0e7ff;padding-bottom:6px;margin-bottom:12px}table{width:100%;border-collapse:collapse}th{background:#f1f5f9;font-size:12px;padding:8px 10px;text-align:left;border:1px solid #e2e8f0}td{padding:8px 10px;border:1px solid #e2e8f0;font-size:13px}tr:nth-child(even){background:#f8fafc}</style></head><body><h1>📖 ${s.name}</h1>${subtitle}<p style="font-size:11px;color:#94a3b8;margin-bottom:12px">May's Korean Class · ${new Date().toLocaleDateString("ko-KR")}</p><table><thead><tr><th>#</th><th>단어</th><th>뜻</th></tr></thead><tbody>${s.words.map((w,i)=>`<tr><td>${i+1}</td><td>${w.word}</td>${meanCell(w)}</tr>`).join("")}</tbody></table></body></html>`;
    const blob=new Blob([html],{type:"text/html"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=`${s.name}.html`;
    document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
  };
  if(!sel)return(<div><SectionTitle ko="단어장" en="Vocabulary"/>
    {voc.length===0?<Empty ko="단어장이 없습니다" en="No vocabulary sets yet"/>:voc.map(s=>(
      <div key={s.id} className="bg-white rounded-xl p-4 mb-3 border border-slate-200">
        <div className="mb-3 px-row"><PixelIcon name="voc" size={48}/><div className="min-w-0">
          <p className="font-bold text-slate-800">{s.name}</p>
          <p className="text-xs text-slate-500">{s.words.length}개 단어</p>
          <p className="text-xs text-slate-400 mt-1 truncate">{s.words.slice(0,4).map(w=>`${w.word} / ${w.meaning}`).join(" · ")}{s.words.length>4&&" ···"}</p>
        </div></div>
        <div className="flex gap-2 mb-2">
          <button onClick={()=>{setSel(s);setMode("view");}} className="flex-1 bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-medium">📖 보기</button>
          <button onClick={()=>{setSel(s);setMode("practice");}} className="flex-1 border-2 border-indigo-200 text-indigo-600 py-2.5 rounded-xl text-sm font-medium">✏️ 연습</button>
        </div>
        <button onClick={()=>printPDF(s)} className="w-full bg-purple-50 border-2 border-purple-200 text-purple-700 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2"><Download className="w-4 h-4"/>PDF 다운로드</button>
      </div>
    ))}
  </div>);
  if(mode==="view")return(<div>
    <button onClick={back} className="text-slate-500 text-sm mb-3 hover:underline">← 목록으로<span className="opacity-70"> · Back</span></button>
    <div className="flex justify-between items-center mb-3">
      <h2 className="font-bold text-slate-800 text-lg">📖 {sel.name}</h2>
      <button onClick={()=>printPDF(sel)} className="bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-sm"><Download className="w-3.5 h-3.5"/>PDF 다운로드</button>
    </div>
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <table className="w-full text-sm border-collapse">
        <thead><tr className="bg-slate-50 border-b border-slate-200">
          <th className="text-xs text-slate-400 font-medium px-2 py-2 text-left w-8">#</th>
          <th className="text-xs text-slate-500 font-medium px-3 py-2 text-left">단어</th>
          <th className="text-xs text-slate-500 font-medium px-3 py-2 text-left">뜻</th>
        </tr></thead>
        <tbody>{sel.words.map((w,i)=>(
          <tr key={i} className={`border-b border-slate-100 ${i%2===1?"bg-slate-50/50":""}`}>
            <td className="text-xs text-slate-400 px-2 py-2.5">{i+1}</td>
            <td className="font-medium text-slate-800 px-3 py-2.5">{w.word}</td>
            <td className="px-3 py-2.5 text-slate-600">{w.meaning}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  </div>);
  const score=checked?sel.words.filter((w,i)=>ans[i]?.trim().toLowerCase()===w.meaning.trim().toLowerCase()).length:0;
  return(<div>
    <button onClick={back} className="text-slate-500 text-sm mb-3 hover:underline">← 목록으로<span className="opacity-70"> · Back</span></button>
    <div className="flex justify-between items-center mb-1">
      <h2 className="font-bold text-slate-800 text-lg">✏️ {sel.name}</h2>
      <button onClick={()=>printPDF(sel,true)} className="bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-sm"><Download className="w-3.5 h-3.5"/>PDF 다운로드</button>
    </div>
    <p className="text-xs text-slate-400 italic mb-3">뜻을 영어로 입력하세요 / Fill in the English meaning</p>
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-4">
      <table className="w-full text-sm border-collapse">
        <thead><tr className="bg-slate-50 border-b border-slate-200">
          <th className="text-xs text-slate-400 font-medium px-2 py-2 text-left w-8">#</th>
          <th className="text-xs text-slate-500 font-medium px-3 py-2 text-left">단어</th>
          <th className="text-xs text-slate-500 font-medium px-3 py-2 text-left">뜻</th>
        </tr></thead>
        <tbody>{sel.words.map((w,i)=>{
          const ua=ans[i]?.trim().toLowerCase()||"";const co=w.meaning.trim().toLowerCase();
          const ok=checked&&ua===co;const bad=checked&&ua!==co;
          return(<tr key={i} className={`border-b border-slate-100 ${ok?"bg-green-50":bad?"bg-red-50":i%2===1?"bg-slate-50/50":""}`}>
            <td className="text-xs text-slate-400 px-2 py-2">{i+1}</td>
            <td className="font-medium text-slate-800 px-3 py-2 whitespace-nowrap">{w.word}</td>
            <td className="px-2 py-1.5">
              <div className="flex items-center gap-1">
                <input value={ans[i]||""} onChange={e=>setAns({...ans,[i]:e.target.value})} disabled={checked} placeholder="meaning..." className={`w-full min-w-0 px-2 py-1 rounded border text-sm focus:outline-none ${ok?"border-green-400 text-green-700":bad?"border-red-300 text-red-700":"border-slate-200 focus:border-indigo-400"}`}/>
                {ok&&<CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0"/>}
                {bad&&<XCircle className="w-4 h-4 text-red-400 flex-shrink-0"/>}
              </div>
              {bad&&<p className="text-xs text-green-600 mt-0.5">✓ {w.meaning}</p>}
            </td>
          </tr>);
        })}</tbody>
      </table>
    </div>
    {!checked
      ?<button onClick={()=>setChecked(true)} className="bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-medium w-full">채점하기 / Check</button>
      :<div className="space-y-2">
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-center"><span className="font-bold text-indigo-700 text-xl">{score}/{sel.words.length}</span><span className="text-slate-500 text-sm ml-2">정답</span></div>
        <button onClick={()=>{setAns({});setChecked(false);}} className="w-full bg-white border border-slate-200 text-slate-600 py-2.5 rounded-xl text-sm">다시 풀기 / Retry</button>
      </div>
    }
  </div>);
}

function StudentFlash({data}){
  const decks=data?.voc?.length?data.voc:FLASH_DECKS;
  const [multiMode,setMultiMode]=useState(false);
  const [selectedIds,setSelectedIds]=useState([]);
  const [session,setSession]=useState(null);
  const [idx,setIdx]=useState(0);
  const [flipped,setFlipped]=useState(false);
  const [checked,setChecked]=useState(()=>new Set());
  const [done,setDone]=useState(false);
  const toggleSel=id=>setSelectedIds(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
  const openSingle=d=>{setSession({id:d.id,name:d.name,words:d.words});setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);};
  const startMerged=()=>{
    const sel=decks.filter(d=>selectedIds.includes(d.id));
    if(!sel.length)return;
    setSession({id:"merged",name:`선택한 ${sel.length}개 단어장`,words:sel.flatMap(d=>d.words)});
    setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);
  };
  const back=()=>{setSession(null);setIdx(0);setFlipped(false);setMultiMode(false);setSelectedIds([]);setChecked(new Set());setDone(false);};
  const go=dir=>{
    if(dir===1&&idx===session.words.length-1){setDone(true);return;}
    setFlipped(false);
    setIdx(i=>(i+dir+session.words.length)%session.words.length);
  };
  const toggleCheck=w=>setChecked(prev=>{const next=new Set(prev);const key=wordKey(w);next.has(key)?next.delete(key):next.add(key);return next;});
  const reviewChecked=()=>{setSession(s=>({...s,words:s.words.filter(w=>checked.has(wordKey(w)))}));setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);};
  const restart=()=>{setIdx(0);setFlipped(false);setChecked(new Set());setDone(false);};
  const shuffle=()=>{setSession(s=>({...s,words:shuffleArr(s.words)}));setIdx(0);setFlipped(false);};
  const stopHere=()=>setDone(true);

  if(!session){
    const selWordCount=decks.filter(d=>selectedIds.includes(d.id)).reduce((s,d)=>s+d.words.length,0);
    return(
      <div className="pb-16">
        <SectionTitle ko="플래시카드" en="Flashcards"/>
        <button onClick={()=>{setMultiMode(m=>!m);setSelectedIds([]);}} className={`mb-3 px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1 ${multiMode?"bg-indigo-500 text-white":"bg-indigo-50 text-indigo-600"}`}>
          <Layers className="w-4 h-4"/>{multiMode?"덱 여러 개 선택 중 · Tap to cancel":"여러 덱 합쳐서 학습 · Merge decks"}
        </button>
        {decks.map(d=>{
          const isSel=selectedIds.includes(d.id);
          return(
            <div key={d.id} onClick={()=>multiMode&&toggleSel(d.id)} className={`bg-white rounded-xl p-4 mb-2 border flex items-center justify-between ${multiMode?`cursor-pointer ${isSel?"border-indigo-400 ring-2 ring-indigo-100":"border-slate-200"}`:"border-slate-200"}`}>
              <PixelIcon name="flash" size={42} className="mr-3"/><div className="flex-1 min-w-0 mr-2"><p className="font-bold text-slate-800 truncate">{d.name}</p><p className="text-xs text-slate-500">{d.words.length}개 단어</p></div>
              {multiMode
                ?<div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${isSel?"bg-indigo-500 border-indigo-500":"border-slate-300"}`}>{isSel&&<CheckCircle className="w-4 h-4 text-white"/>}</div>
                :<button onClick={()=>openSingle(d)} className="bg-indigo-500 text-white px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-1 ml-1"><Layers className="w-4 h-4"/>시작<span className="text-xs font-normal opacity-70"> · Start</span></button>
              }
            </div>
          );
        })}
        {multiMode&&selectedIds.length>0&&
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-3 z-20">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">선택 {selectedIds.length}개 · 총 {selWordCount}장</span>
              <button onClick={startMerged} className="bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-1"><Layers className="w-4 h-4"/>학습 시작<span className="text-xs font-normal opacity-70"> · Start</span></button>
            </div>
          </div>
        }
      </div>
    );
  }
  if(done){
    const checkedCount=session.words.filter(w=>checked.has(wordKey(w))).length;
    return(
      <div>
        <button onClick={back} className="text-slate-500 text-sm mb-3 hover:underline">← 목록으로<span className="opacity-70"> · Back</span></button>
        <div className="bg-white rounded-2xl p-6 border border-slate-200 text-center">
          <p className="text-lg font-bold text-slate-800 mb-1">학습 완료! 🎉</p>
          <p className="text-sm text-slate-500 mb-5">{session.name} · {session.words.length}장 중 {idx+1}장 학습 · 체크 {checkedCount}개</p>
          <div className="flex flex-col gap-2">
            {checkedCount>0&&<button onClick={reviewChecked} className="bg-indigo-500 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4"/>체크한 {checkedCount}개 다시 보기<span className="text-xs font-normal opacity-70"> · Review</span></button>}
            <button onClick={restart} className="bg-indigo-50 text-indigo-600 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1"><RotateCcw className="w-4 h-4"/>처음부터 다시<span className="text-xs font-normal opacity-70"> · Start over</span></button>
          </div>
        </div>
      </div>
    );
  }
  const w=session.words[idx];
  const isChecked=checked.has(wordKey(w));
  return(
    <div>
      <button onClick={back} className="text-slate-500 text-sm mb-3 hover:underline">← 목록으로<span className="opacity-70"> · Back</span></button>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold text-slate-800 text-lg">{session.name}</h2>
        <span className="text-xs text-slate-400">{idx+1} / {session.words.length}{checked.size>0&&` · 체크 ${checked.size}개`}</span>
      </div>
      <div className="relative">
        <button onClick={()=>toggleCheck(w)} aria-label="체크" className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full border-2 flex items-center justify-center transition ${isChecked?"bg-emerald-500 border-emerald-500 text-white":"bg-white/90 border-slate-200 text-slate-300"}`}>
          <CheckCircle className="w-4 h-4"/>
        </button>
        <div onClick={()=>setFlipped(f=>!f)} style={{perspective:"1000px",overflow:"hidden",borderRadius:"1rem",maxWidth:"480px",margin:"0 auto"}} className="cursor-pointer select-none">
          <div style={{transformStyle:"preserve-3d",transition:"transform 0.5s",transform:flipped?"rotateY(180deg)":"none",willChange:"transform"}} className="relative h-96">
            <div style={{backfaceVisibility:"hidden"}} className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex flex-col items-center justify-center p-6 text-white shadow-lg">
              <span className="text-5xl font-bold text-center leading-tight">{w.meaning}</span>
              <span className="text-xs mt-4 opacity-70">탭하여 한국어 보기 · Tap to flip</span>
            </div>
            <div style={{backfaceVisibility:"hidden",transform:"rotateY(180deg)"}} className="absolute inset-0 bg-white border-2 border-indigo-200 rounded-2xl flex flex-col items-center justify-center p-6 shadow-lg">
              <span className="text-5xl font-bold text-indigo-700 text-center leading-tight">{w.word}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 mt-5">
        <button onClick={()=>go(-1)} className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm"><ArrowLeft className="w-5 h-5"/></button>
        <button onClick={()=>setFlipped(f=>!f)} className="px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-600 text-sm font-medium flex items-center gap-1"><RotateCcw className="w-4 h-4"/>뒤집기 · Flip</button>
        <button onClick={()=>go(1)} className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-sm"><ArrowRight className="w-5 h-5"/></button>
      </div>
      <div className="flex items-center justify-center gap-4 mt-3">
        <button onClick={shuffle} className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1"><Shuffle className="w-3.5 h-3.5"/>섞기 · Shuffle</button>
        <button onClick={stopHere} className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1"><FlagTriangleRight className="w-3.5 h-3.5"/>여기까지 · Stop here</button>
      </div>
    </div>
  );
}

function AITutor(){
  const [msgs,setMsgs]=useState([{role:"assistant",content:"안녕하세요! 한국어 도우미입니다 😊\nHi! Ask me anything about Korean — in Korean or English!"}]);
  const [inp,setInp]=useState("");const [loading,setLoading]=useState(false);const endRef=useRef(null);
  useEffect(()=>endRef.current?.scrollIntoView({behavior:"smooth"}),[msgs]);
  const send=async()=>{
    if(!inp.trim()||loading)return;
    const um={role:"user",content:inp.trim()};const nm=[...msgs,um];setMsgs(nm);setInp("");setLoading(true);
    try{
      const apiKey=process.env.REACT_APP_ANTHROPIC_API_KEY;
      if(!apiKey){setMsgs([...nm,{role:"assistant",content:"API 키가 설정되지 않았습니다. Vercel 환경변수 REACT_APP_ANTHROPIC_API_KEY를 추가해주세요."}]);setLoading(false);return;}
      const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:"claude-haiku-4-5-20251001",max_tokens:1000,system:"You are a friendly Korean language tutor for beginners. Always answer bilingually: Korean first, then '---', then English explanation.",messages:nm.map(m=>({role:m.role,content:m.content}))})});
      const d=await r.json();
      setMsgs([...nm,{role:"assistant",content:d.content?.find(c=>c.type==="text")?.text||"다시 시도해주세요."}]);
    }catch{setMsgs([...nm,{role:"assistant",content:"오류가 발생했어요. / Error occurred."}]);}
    finally{setLoading(false);}
  };
  return(<div>
    <h2 className="text-lg font-bold text-slate-800 mb-1 flex items-center gap-2"><Sparkles className="w-5 h-5 text-purple-500"/>AI 한국어 도우미</h2>
    <p className="text-xs text-slate-500 mb-3 italic">Ask in Korean or English!</p>
    <div className="bg-white rounded-xl border border-slate-200 flex flex-col" style={{height:"60vh",minHeight:"300px"}}>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {msgs.map((m,i)=><div key={i} className={`flex ${m.role==="user"?"justify-end":"justify-start"}`}><div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm whitespace-pre-wrap ${m.role==="user"?"bg-indigo-500 text-white":"bg-slate-100 text-slate-800"}`}>{m.content}</div></div>)}
        {loading&&<div className="flex justify-start"><div className="bg-slate-100 px-3 py-2 rounded-2xl"><Loader2 className="w-4 h-4 animate-spin text-slate-500"/></div></div>}
        <div ref={endRef}/>
      </div>
      <div className="border-t border-slate-200 p-2 flex gap-2">
        <input value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="질문 입력... / Type here..." disabled={loading} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 focus:border-indigo-400 focus:outline-none text-sm"/>
        <button onClick={send} disabled={loading||!inp.trim()} className="bg-indigo-500 text-white px-3 py-2 rounded-lg disabled:opacity-50"><Send className="w-4 h-4"/></button>
      </div>
    </div>
  </div>);
}
