/**
 * Colour names, as `rrggbbName` separated by `|`.
 *
 * Source: the xkcd color survey, https://xkcd.com/color/rgb.txt, released under CC0 1.0.
 * Left out: rude names, brands, misspellings, bare adjectives, repeats, and every name that CSS defines.
 * "Grey" is spelled "gray", to match CSS.
 */
export const SURVEY_NAMES = `
8ffe09Acid green|bd6c48Adobe|54ac68Algae|21c36fAlgae green|070d0dAlmost black|feb308Amber|9b5fc0Amethyst|6ecb3cApple|76cd26Apple green|ffb16dApricot|
02d8e9Aqua blue|12e193Aqua green|4b5d16Army green|77ab56Asparagus|3d0734Aubergine|9a3001Auburn|90b134Avocado|87a922Avocado green|1d5decAzul|
a2cffeBaby blue|8cff9eBaby green|ffb7ceBaby pink|ca9bf7Baby purple|ffff7eBanana|fafe4bBanana yellow|6b7c85Battleship gray|990f4bBerry|
fe4b03Blood orange|980002Blood red|607c8eBlue gray|137e6dBlue green|5729ceBlue purple|464196Blueberry|748b97Bluish gray|10a674Bluish green|
703be7Bluish purple|f29e8eBlush|fe828cBlush pink|7b002cBordeaux|044a05Bottle green|a03623Brick|c14a09Brick orange|8f1402Brick red|0bf9eaBright aqua|
0165fcBright blue|41fdfeBright cyan|01ff07Bright green|c760ffBright lavender|c95efbBright lilac|87fd05Bright lime|65fe08Bright lime green|
ff08e8Bright magenta|9cbb04Bright olive|ff5b00Bright orange|fe01b1Bright pink|be03fdBright purple|ff000dBright red|05ffa6Bright sea green|
02ccfeBright sky blue|01f9c6Bright teal|0ffef9Bright turquoise|ad0afdBright violet|fffd01Bright yellow|9dff00Bright yellow green|
05480dBritish racing green|a87900Bronze|8d8468Brown gray|706c11Brown green|b96902Brown orange|922b05Brown red|b29705Brown yellow|86775fBrownish gray|
6a6e09Brownish green|cb7723Brownish orange|c27e79Brownish pink|76424eBrownish purple|9e3623Brownish red|c9b003Brownish yellow|ff6cb5Bubblegum|
fe83ccBubblegum pink|fef69eBuff|610023Burgundy|c04e01Burnt orange|9f2305Burnt red|b04e0fBurnt sienna|a0450eBurnt umber|d5ab09Burnt yellow|
ffff81Butter|fffd74Butter yellow|fdb147Butterscotch|c69f59Camel|7f8f4eCamo|526525Camo green|4b6113Camouflage green|fdff63Canary|fffe40Canary yellow|
ff63e9Candy pink|af6f09Caramel|9d0216Carmine|fd798fCarnation|ff7fa7Carnation pink|8ab8feCarolina blue|befdb7Celadon|c1fd95Celery|a5a391Cement|
de0c62Cerise|0485d1Cerulean|056eeeCerulean blue|343837Charcoal|3c4142Charcoal gray|cf0234Cherry|f7022aCherry red|742802Chestnut|411900Chocolate brown|
ac4f06Cinnamon|680018Claret|b66a50Clay|b2713dClay brown|247afdClear blue|acc2d9Cloudy blue|1e488fCobalt|030aa7Cobalt blue|875f42Cocoa|a6814cCoffee|
4984b8Cool blue|95a3a6Cool gray|33b864Cool green|b66325Copper|ff6163Coral pink|6a79f7Cornflower|9e003aCranberry|ffffc2Cream|ffffb6Creme|fffd78Custard|
fedf08Dandelion|05696bDark aqua|017371Dark aquamarine|ac9362Dark beige|1f3b4dDark blue gray|005249Dark blue green|341c02Dark brown|cf524eDark coral|
fff39aDark cream|002d04Dark forest green|9d0759Dark fuchsia|b59410Dark gold|388004Dark grass green|29465bDark gray blue|1f6357Dark green blue|
d90166Dark hot pink|1f0954Dark indigo|856798Dark lavender|9c6da5Dark lilac|84b701Dark lime|7ebd01Dark lime green|3c0008Dark maroon|874c62Dark mauve|
48c072Dark mint|20c073Dark mint green|a88905Dark mustard|000435Dark navy|00022eDark navy blue|373e02Dark olive|56ae57Dark pastel green|
de7e5dDark peach|665fd1Dark periwinkle|cb416bDark pink|3f012cDark plum|35063eDark purple|b5485dDark rose|02066fDark royal blue|598556Dark sage|
a88f59Dark sand|1fb57aDark seafoam|3eaf76Dark seafoam green|448ee4Dark sky blue|af884aDark tan|7f684eDark taupe|014d4eDark teal|d5b60aDark yellow|
728f02Dark yellow green|08787fDeep aqua|040273Deep blue|410200Deep brown|02590fDeep green|8d5eb7Deep lavender|966ebdDeep lilac|a0025cDeep magenta|
dc4d01Deep orange|36013fDeep purple|9a0200Deep red|c74767Deep rose|015482Deep sea blue|00555aDeep teal|017374Deep turquoise|490648Deep violet|
3b638cDenim|3b5b92Denim blue|ccad60Desert|8a6e45Dirt|836539Dirt brown|3f829dDirty blue|667e2cDirty green|c87606Dirty orange|ca7b80Dirty pink|
734a65Dirty purple|cdc50aDirty yellow|828344Drab|749551Drab green|c3fbf4Duck egg blue|49759cDull blue|876e4bDull brown|74a662Dull green|
d8863bDull orange|d5869dDull pink|84597eDull purple|bb3f3fDull red|5f9e8fDull teal|eedc5bDull yellow|4e5481Dusk|26538dDusk blue|475f94Dusky blue|
cc7a8bDusky pink|895b7bDusky purple|ba6873Dusky rose|b2996eDust|5a86adDusty blue|76a973Dusty green|ac86a8Dusty lavender|f0833aDusty orange|
d58a94Dusty pink|825f87Dusty purple|b9484eDusty red|c0737aDusty rose|4c9085Dusty teal|a2653eEarth|8cfd7eEaster green|c071feEaster purple|feffcaEcru|
380835Eggplant|430541Eggplant purple|ffffd4Eggshell|c4fff7Eggshell blue|0652ffElectric blue|21fc0dElectric green|a8ff04Electric lime|
ff0490Electric pink|aa23ffElectric purple|01a049Emerald|028f1eEmerald green|05472aEvergreen|658cbbFaded blue|7bb274Faded green|f0944dFaded orange|
de9dacFaded pink|916e99Faded purple|d3494eFaded red|feff7fFaded yellow|cfaf7bFawn|63a950Fern|548d44Fern green|fe0002Fire engine red|3c73a8Flat blue|
699d4cFlat green|08ff08Fluorescent green|90fda9Foam green|0b5509Forest|436badFrench blue|69d84fFresh green|58bc08Frog green|f5bf03Golden|
b27a01Golden brown|fec615Golden yellow|6c3461Grape|5d1451Grape purple|fd5956Grapefruit|5cac2dGrass|3f9b0bGrass green|419c03Grassy green|
6b8ba4Gray blue|7f7053Gray brown|789b73Gray green|c3909bGray pink|826d8cGray purple|5e9b8aGray teal|5e819dGrayish blue|7a6a4fGrayish brown|
82a67dGrayish green|c88d94Grayish pink|887191Grayish purple|719f91Grayish teal|5edc1fGreen apple|06b48bGreen blue|544e03Green brown|77926fGreen gray|
0cb577Green teal|c9d179Greenish beige|0b8b87Greenish blue|696112Greenish brown|2afeb7Greenish cyan|96ae8dGreenish gray|bccb7aGreenish tan|
32bf84Greenish teal|00fbb0Greenish turquoise|cdfd02Greenish yellow|536267Gunmetal|8e7618Hazel|a484acHeather|d94ff5Heliotrope|1bfc06Highlighter green|
25ff29Hot green|f504c9Hot magenta|cb00f5Hot purple|0b4008Hunter green|d6fffaIce|d7fffeIce blue|3a18b1Indigo blue|6258c4Iris|019529Irish green|
1fa774Jade|2baf6aJade green|048243Jungle green|02ab2eKelly green|aeff6eKey lime|728639Khaki green|9cef43Kiwi|8ee53fKiwi green|8b88f8Lavender blue|
dd85d7Lavender pink|71aa34Leaf|5ca904Leaf green|51b73bLeafy green|ac7434Leather|fdff52Lemon|adf802Lemon green|bffe28Lemon lime|fdff38Lemon yellow|
8fb67bLichen|8cffdbLight aqua|7bfdc7Light aquamarine|fffeb6Light beige|b7c9e2Light blue gray|7efbb3Light blue green|76fda8Light bluish green|
ad8150Light brown|a8415bLight burgundy|894585Light eggplant|4f9153Light forest green|fddc5cLight gold|9af764Light grass green|9dbcd4Light gray blue|
b7e1a1Light gray green|56fca2Light green blue|63f7b4Light greenish blue|6d5acfLight indigo|e6f2a2Light khaki|dfc5feLight lavender|
cafffbLight light blue|edc8ffLight lilac|aefd6cLight lime|b9ff66Light lime green|fa5ff7Light magenta|a24857Light maroon|c292a1Light mauve|
b6ffbbLight mint|a6fbb2Light mint green|a6c875Light moss green|f7d560Light mustard|155084Light navy|2e5a88Light navy blue|4efd54Light neon green|
acbf69Light olive|a4be5cLight olive green|fdaa48Light orange|b2fba5Light pastel green|c4fe82Light pea green|ffd8b1Light peach|c1c6fcLight periwinkle|
9d5783Light plum|bf77f6Light purple|ff474cLight red|ffc5cbLight rose|3a2efeLight royal blue|bcecacLight sage|a0febfLight seafoam|
a7ffb5Light seafoam green|fbeeacLight tan|90e4c1Light teal|7ef4ccLight turquoise|d6b4fcLight violet|ccfd7fLight yellow green|
c2ff89Light yellowish green|cea2fdLilac|d0fe1dLime yellow|d5174eLipstick|c0022fLipstick red|efb435Macaroni and cheese|4a0100Mahogany|f4d054Maize|
ffa62bMango|fffa86Manila|fcc006Marigold|042e60Marine|01386aMarine blue|ae7181Mauve|7f5112Medium brown|7d7f7cMedium gray|39ad48Medium green|
f36196Medium pink|ff7855Melon|730039Merlot|4f738eMetallic blue|276ab3Mid blue|50a747Mid green|03012dMidnight|280137Midnight purple|
667c3eMilitary green|7f4e1eMilk chocolate|9ffeb0Mint|8fff9fMint green|0bf77dMinty green|9d7651Mocha|769958Moss|658b38Moss green|638b27Mossy green|
735c12Mud|60460fMud brown|606602Mud green|886806Muddy brown|657432Muddy green|bfac05Muddy yellow|920a4eMulberry|6c7a0eMurky green|ba9e88Mushroom|
ceb301Mustard|ac7e04Mustard brown|a8b504Mustard green|d2bd0aMustard yellow|3b719fMuted blue|5fa052Muted green|d1768fMuted pink|805b87Muted purple|
001146Navy blue|35530aNavy green|04d9ffNeon blue|0cff0cNeon green|fe019aNeon pink|bc13feNeon purple|ff073aNeon red|cfff04Neon yellow|040348Night blue|
017b92Ocean|03719cOcean blue|3d9973Ocean green|bf9005Ochre|5684aeOff blue|6ba353Off green|ffffe4Off white|f1f33fOff yellow|c77986Old pink|
c87f89Old rose|645403Olive brown|677a04Olive green|c2b709Olive yellow|be6400Orange brown|ff6f52Orange pink|ffad01Orange yellow|b25f03Orangish brown|
f43605Orangish red|b8ffebPale aqua|d0fefePale blue|b1916ePale brown|b7fffaPale cyan|fdde6cPale gold|fdfdfePale gray|eecffePale lavender|
b1fc99Pale light green|e4cbffPale lilac|befd73Pale lime|b1ff65Pale lime green|d767adPale magenta|fed0fcPale mauve|b9cc81Pale olive|
b1d27bPale olive green|ffa756Pale orange|ffe5adPale peach|ffcfdcPale pink|b790d4Pale purple|d9544dPale red|fdc1c5Pale rose|ffb19aPale salmon|
bdf6fePale sky blue|82cbb2Pale teal|ceaefaPale violet|ffff84Pale yellow|fefcafParchment|a2bffePastel blue|b0ff9dPastel green|ff964fPastel orange|
ffbacdPastel pink|caa0ffPastel purple|db5856Pastel red|fffe71Pastel yellow|a4bf20Pea|8eab12Pea green|929901Pea soup|94a617Pea soup green|ffb07cPeach|
ff9a8aPeachy pink|016795Peacock blue|cbf85fPear|8e82fePeriwinkle|8f99fbPeriwinkle blue|005f6aPetrol|2b5d34Pine|0a481ePine green|db4bdaPink purple|
f5054fPink red|b17261Pinkish brown|c8aca9Pinkish gray|ff724cPinkish orange|d648d7Pinkish purple|f10c45Pinkish red|d99b82Pinkish tan|c0fa8bPistachio|
4e0550Plum purple|40fd14Poison green|ffb2d0Powder pink|0804f9Primary blue|004577Prussian blue|a57e52Puce|e17701Pumpkin|fb7d07Pumpkin orange|
0203e2Pure blue|632de9Purple blue|673a3fPurple brown|866f85Purple gray|e03fd8Purple pink|990147Purple red|601ef9Purplish blue|6b4247Purplish brown|
7a687fPurplish gray|ce5daePurplish pink|b0054bPurplish red|beae8aPutty|014600Racing green|2cfa1fRadioactive green|b00149Raspberry|9a6200Raw sienna|
a75e09Raw umber|8b2e16Red brown|fd3c06Red orange|fa2a55Red pink|820747Red purple|9e0168Red violet|8c0034Red wine|7f2b0aReddish brown|
997570Reddish gray|f8481cReddish orange|fe2c54Reddish pink|910951Reddish purple|021bf9Rich blue|720058Rich purple|6dedfdRobin's egg|
98eff9Robin's egg blue|fe86a4Rosa|cf6275Rose|f7879aRose pink|be013cRose red|f6688eRosy pink|ab1239Rouge|4b006eRoyal purple|ca0147Ruby|a13905Russet|
a83c09Rust|8b3103Rust brown|c45508Rust orange|aa2704Rust red|cd5909Rusty orange|af2f0dRusty red|feb209Saffron|87ae73Sage|88b378Sage green|
fe7b7cSalmon pink|e2ca76Sand|cba560Sand brown|fce166Sand yellow|c9ae74Sandstone|f1da7aSandy|fdee73Sandy yellow|5c8b15Sap green|2138abSapphire|
be0119Scarlet|3c9992Sea|047495Sea blue|80f9adSeafoam|78d1b6Seafoam blue|7af9abSeafoam green|18d17bSeaweed|35ad6bSeaweed green|985e2bSepia|
01b44cShamrock|02c14dShamrock green|fe02a2Shocking pink|82cafcSky|516572Slate|658d6dSlate green|99cc04Slime green|6488eaSoft blue|6fc276Soft green|
fdb0c0Soft pink|a66fb5Soft purple|1ef876Spearmint|0a5f38Spruce|f2ab15Squash|738595Steel|6f828aSteel gray|ada587Stone|507b9cStormy blue|fcf679Straw|
fb2943Strawberry|0c06f7Strong blue|ff0789Strong pink|ffdf22Sun yellow|ffc512Sunflower|ffda03Sunflower yellow|fff917Sunny yellow|fffd37Sunshine yellow|
698339Swamp|748500Swamp green|ab7e4cTan brown|a9be70Tan green|ff9408Tangerine|b9a281Taupe|65ab7cTea|bdf8a3Tea green|01889fTeal blue|25a36fTeal green|
0cdc73Tealish green|ca6641Terracotta|ec2d01Tomato red|13bbafTopaz|61de2aToxic green|2a7e19Tree green|010fccTrue blue|089404True green|
06b1c4Turquoise blue|04f489Turquoise green|75b84fTurtle green|4e518bTwilight|0a437aTwilight blue|2000b1Ultramarine|1805dbUltramarine blue|b26400Umber|
750851Velvet|f4320cVermilion|000133Very dark blue|1d0200Very dark brown|062e03Very dark green|2a0134Very dark purple|d5ffffVery light blue|
d3b683Very light brown|d1ffbdVery light green|fff4f2Very light pink|f6cefcVery light purple|d6fffeVery pale blue|cffdbcVery pale green|
0339f8Vibrant blue|0add08Vibrant green|ad03deVibrant purple|510ac9Violet blue|fb5ffcViolet pink|a50055Violet red|1e9167Viridian|152effVivid blue|
2fef10Vivid green|9900faVivid purple|4b57dbWarm blue|964e02Warm brown|978a84Warm gray|fb5581Warm pink|952e8fWarm purple|bcf5a6Washed out green|
0e87ccWater blue|fd4659Watermelon|80013fWine|7b0323Wine red|20f986Wintergreen|a87dc2Wisteria|b79400Yellow brown|cb9d06Yellow ochre|
fcb001Yellow orange|ffe36eYellow tan|9b7a01Yellowish brown|b0dd16Yellowish green|ffab0fYellowish orange|fcfc81Yellowish tan`

/** The names CSS defines, with spaces added. Their values come from culori. `Aqua` and `Fuchsia` repeat `Cyan` and `Magenta`. */
export const CSS_NAMES = `
Alice blue|Antique white|Aquamarine|Azure|Beige|Bisque|Black|Blanched almond|Blue|Blue violet|Brown|Burlywood|Cadet blue|Chartreuse|Chocolate|Coral|
Cornflower blue|Cornsilk|Crimson|Cyan|Aqua|Dark blue|Dark cyan|Dark goldenrod|Dark gray|Dark green|Dark khaki|Dark magenta|Dark olive green|Dark orange|
Dark orchid|Dark red|Dark salmon|Dark sea green|Dark slate blue|Dark slate gray|Dark turquoise|Dark violet|Deep pink|Deep sky blue|Dim gray|Dodger blue|
Firebrick|Floral white|Forest green|Gainsboro|Ghost white|Gold|Goldenrod|Gray|Green|Green yellow|Honeydew|Hot pink|Indian red|Indigo|Ivory|Khaki|
Lavender|Lavender blush|Lawn green|Lemon chiffon|Light blue|Light coral|Light cyan|Light goldenrod yellow|Light gray|Light green|Light pink|Light salmon|
Light sea green|Light sky blue|Light slate gray|Light steel blue|Light yellow|Lime|Lime green|Linen|Magenta|Fuchsia|Maroon|Medium aquamarine|Medium blue|
Medium orchid|Medium purple|Medium sea green|Medium slate blue|Medium spring green|Medium turquoise|Medium violet red|Midnight blue|Mint cream|Misty rose|
Moccasin|Navajo white|Navy|Old lace|Olive|Olive drab|Orange|Orange red|Orchid|Pale goldenrod|Pale green|Pale turquoise|Pale violet red|Papaya whip|
Peach puff|Peru|Pink|Plum|Powder blue|Purple|Rebecca purple|Red|Rosy brown|Royal blue|Saddle brown|Salmon|Sandy brown|Sea green|Seashell|Sienna|Silver|
Sky blue|Slate blue|Slate gray|Snow|Spring green|Steel blue|Tan|Teal|Thistle|Tomato|Turquoise|Violet|Wheat|White|White smoke|Yellow|Yellow green`
