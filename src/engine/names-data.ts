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

/**
 * More colour names, in the same form.
 *
 * Source: the "best of" list of color-names by David Aerne, https://github.com/meodai/color-names, under the MIT
 * license in public/licenses.txt. That license asks for its notice in every copy, so the two belong together.
 * Chosen by hand from its 5,000 names. Left out: brands, rude names, words that say nothing about a colour, names
 * that say another colour than their own, and colours that look the same as one that is already here.
 * American spelling, and only the first word has a capital.
 */
export const MORE_NAMES = `
005765Abyssal waters|48295bAcai|7f5e50Acorn|f8e2caAcropolis|bb1133Active volcano|50647fAdmiral blue|1b416fAegean blue|3c3535After dark|
33616aAfter the storm|6e544bAfternoon coffee|656874Alley cat|eddcc8Almond|8a9480Aloe tip|678779Aloe vera|f9ede2Alpaca|a9b4a9Alpine air|
848789Aluminum|ab6f60Amaretto|c09856Amaretto sour|756f6bAnchovy|99522bAncient chest|665b4eAncient oak|444b43Ancient pine|abcdeeAndromeda blue|
f3dfd7Angel wing|f6dd34Angel's trumpet|8c5341Annatto|28282dAnthracite|6c461fAntique brass|98211aAntique port wine|fbcd9fApricot sherbet|
96e2e1Aqua fiesta|2db0ceAquarius|99c1ccAquatic|bfd6d1Aquatic edge|b6bdd0Arctic ice|345c61Arctic nights|98c945Aromatic herbs|8f9779Artichoke|
37393eArtist's charcoal|75ad5bArugula|bebaa7Ash|646b7aAshen whisper|867ba9Aster|13336fAtlantic navy|336172Atlantis|5ca0a7Atlas cedar|
f88605Atomic orange|fb7efdAtomic pink|ff9966Atomic tangerine|ccbca9Attic linen|c44e4fAutumn fire|4e3e1fAvocado stone|eebb88Baba ganoush|
6f5944Baby bear|ab9078Bakery brown|f2cfdcBallerina|f7d5d4Ballet|fca2adBallet slippers|279d9fBaltic|b1a979Bamboo forest|ffcf73Banana bread|
fff7adBanana milk|fdd630Banana pepper|c26157Barbecue|8b031cBarbera|ee1133Barberry|5f5854Bark|71000eBarolo|8b6945Barrel aged|879f84Basil|
ee6730Basketball|7e7466Bat wing|e6f2eaBath bubbles|88eeeeBath water|6a819eBay view|96dfceBeach glass|4f7694Beach view|f6e491Beekeeper|
e9d7abBeeswax|7e203fBeet red|d33376Beetroot purple|fa6e79Begonia|bbc199Beige and sage|5d66aaBellflower|f4c9b1Bellini|0a2f7cBelow the surface|
95c703Bergamot|1b7d8dBermuda|9d5a8fBermuda onion|655883Berry jam|00af9fBilliard|e8dbbdBiscuit dough|6e4f3aBison|4f2923Bitter chocolate|
669841Bitter leaf|d2db32Bitter lemon|262926Bitter licorice|cfd1b2Bitter melon|fea051Bittersweet|2c1620Black cherry|441100Black chocolate|
1e2e24Black Forest|010203Black hole|3b3c36Black olive|525463Black orchid|1e272cBlack pearl|0e191cBlack stallion|463d3eBlack truffle|
222233Black velvet|43182fBlackberry|e5bddfBlackberry yogurt|fbe8a8Bleached sunflower|a3e3edBlizzard blue|faf0beBlond|619ad6Blue bay|
309cd0Blue burst|bdbaceBlue haze|0034abBlue hour|5588ddBlue jay|52b4d3Blue martini|3992a8Blue moon|009dc4Blue ocean|d0dce8Blue silk|
0d6183Blue velvet|1e3442Blue whale|333399Bluebell|ff6f91Blush hour|ebd5caBlushing coconut|d9b1d6Blushing sky|bccab3Bok choy|bb4400Bolognese|
e0d7c6Bone|f78058Bonfire|787b54Bonsai|9e9e7cBonsai garden|d9b1aaBorlotti bean|4d6e2fBotanical|44aa11Botanical garden|12403cBotanical night|
af6c3eBourbon|ec842fBourbon peach|dcb68aBrandy|b5a642Brass|dfac4cBrass buttons|ffd182Bread and butter|e4d4beBread crumb|aec9eaBreeze|
0075b3Brilliant blue|6e4534Brisket|bbddffBroad daylight|87b364Broccoli|4b5338Broccoli green|dd6633Bronzed|b86d29Brown alpaca|ab764eBrown sugar|
cf7a4bBrown sugar glaze|964b00Brownie|785441Brownstone|3b1921Bruised plum|b2654eBruschetta|e8e0e9Bubble bath|ffbadfBubblegum heart|674834Buckeye|
79b465Bud green|8a966aBullfrog|b9030aBullseye|ffc82aBumblebee|ffe3f4Bunny tail|dbbc4bBuried gold|ffb162Burning flame|ff7124Burning orange|
271b10Burnt coffee|c88849Butter bronze|efe0cdButtercream|f1f458Buttercup glow|fff0a4Buttered popcorn|fffee4Buttermilk|fc7604Butternut squash|
602f6bByzantine robe|80442fCacao nibs|5b6f55Cactus|a57c5bCafé au lait|c79685Café crème|d6c6b4Café latte|4b3621Café noir|6a4928Café royale|
e7fafaCalm waters|f6685aCamellia|f2debcCameo|747f71Camo clay|3473b7Campanula|ce5f38Campfire|cab266Canadian maple|ffe8c3Candle glow|
e9aef2Candy dreams|e8a7e2Candy floss|7755eeCandy grape fizz|33cc00Candy green|e3b982Cane sugar|ffd479Cantaloupe|dd8869Canyon sunset|897a3eCapers|
704a3aCappuccino|bb7711Caramel coating|c39355Caramel crumb|e3af64Caramel essence|c58d4bCaramel macchiato|e5caa4Caramel mousse|333333Carbon|
2e2e2eCarbon fiber|aaaa77Cardamom|c19a6cCardboard|c41e3aCardinal|caf0e5Caribbean|1ac1ddCaribbean blue|816c5eCaribou|fd6f3bCarrot|ee4433Cascara|
edccb3Cashew nut|d1b399Cashmere|cda291Cashmere clay|00ff55Cathode green|80aa95Catnip|ebe5d0Cauliflower|2b2c30Caviar|941100Cayenne|
c95a49Cedar chest|7ebea5Celadon porcelain|007894Celestial|7c94b3Celestial horizon|f9cba0Chai latte|a97b2dChai tea|81777fChain mail|
e9d2acChampagne|ffc66eChanterelle|f5ad75Charming peach|ee9a09Cheddar|fffcdaCheesecake|f0e093Cheesy frittata|9f4d65Cherry berry|
f5c1d5Cherry blossom|c71414Cherry crush|c92435Cherry sangria|ff0044Cherry soda|e10646Cherry velvet|b22743Cherryade|e6b0afChewing gum|
dd2222Chicken comb|cc8822Chicken masala|e93a0eChili crab|ac1e3aChili pepper|e3d1ccChina silk|cfa14aChipmunk|ab4231Chocolate chili|
3c1421Chocolate kiss|60504bChocolate pretzel|612e32Chocolate truffle|c7bca1Chopped almonds|aa0011Chorizo|b01b2eChristmas red|9f5e4eChutney|
9c5736Cinnamon sparkle|9fb70aCitrus|8eccfeClear sky|e96e00Clementine|f3efcdClotted cream|f6f1feCloud break|628468Clouded pine|d6eafcCloudless|
b1c6d6Cloudy valley|008f00Clover|965a3eCoconut|eeebe2Coconut milk|df9d5bCoffee whip|d48c46Cognac|3c2f23Cola|88ddddCold blue|
785736Cold brew coffee|6c2e09Cold press coffee|c2e2e3Cold wave|d2d1cdConcrete|999988Concrete jungle|5c606eConcrete landscape|b94e41Conker|
b19778Cookie crumb|e3b258Cookie crust|006c8dCopacabana|da8a67Copper coin|9db4a0Copper patina|d68755Copperhead|ffddc7Coral kiss|
e76682Coral paradise|008aadCorfu waters|fbec5dCorn|da244bCosmic red|ffbcd9Cotton candy|c2e1ecCotton clouds|a4a404Countryside|ffe29bCouscous|
dc9b68Coyote|eb9f9fCozy summer sunset|da5265Cranberry splash|3e6f87Crashing waves|ffbb99Cream puff|b79c94Creamed caramel|d8f19cCreamy avocado|
debccdCreamy berry|fff0b2Creamy lemon|aaffaaCreamy mint|f4a384Creamy peach|f7c34cCreamy sweet corn|f2e5bfCreamy vanilla|ffe39bCrème brûlée|
d4bc94Crepe|c32f40Crimson cloud|c13939Crimson glow|e2bd67Crisps|c4ab86Croissant|180614Crow|946dadCrown jewels|a7d8deCrystal|88b5c4Crystal lake|
c2f177Cucumber milk|a58459Cumin|d6a332Curry|be9e6fCurry sauce|ddaa33Currywurst|585d40Cypress|ffff31Daffodil|ffcdb9Dainty peach|1c4d8fDancing sea|
624a49Dark chocolate|005588Dark denim|112244Dark eclipse|556962Dark forest|0018a8Dark galaxy|110101Dark matter|4a2d2fDark roast|45362bDark rum|
082567Dark sapphire|223311Darkest forest|d82c0dDazzling red|3c463eDeep forest|4c567aDeep indigo|005a6fDeep lagoon|494c55Deep night|
014420Deep pond|ff9932Deep saffron|255c61Deep sea diver|ba8759Deer|dddfe8Delicate cloud|b7d2e3Delicate ice|ffefddDelicate seashell|
b5ab9cDesert dune|a9a450Desert locust|cac0e1Digital lavender|e2ca73Dijon mustard|6f7755Dill|bcc8ccDistant hills|813533Dockside red|faeae2Dogwood|
85bb65Dollar bill|95bce1Double denim|b3ada7Dove|d75969Dragon fruit|e7e04eDragon's gold|314a76Dragonfly|cc99eeDream vapor|ab6057Dried tomatoes|
dbe0e1Drifting cloud|5b4276Drifting violet|a67a45Driftwood|aaddffDroplet|f7ddaaDumpling|d5c0a1Dune|eace6aDune crest|e7d3b7Dust storm|
888899Dusty chimney|a26c36Eagle|c3816eEarthworm|bfffcfEau de Nil|313337Ebony|3f3939Eclipse|9ca389Edamame|ffce81Egg yolk|fdea9fEggnog|
998e83Eiffel Tower|6600ffElectric indigo|80c872Emerald rain|007b75Emperor jade|7ed89aEnchanted emerald|5c821aEnchanted forest|
166d29Enchanted glen|bfa3d9Enchanted lavender|a893c1Enchanted lilac|315955Enchanting ivy|cee1c8Endive|b1dbf5Endless horizon|567aadEndless river|
3e2b23English walnut|f8faeeEnoki|ff5ec4Eosin pink|4e312dEspresso|5b3f34Espresso bar|d09c43Espresso crema|4f4744Espresso macchiato|
f7e504Eternal summer|9cfaffEternal winter|b0b8ccEthereal mist|3e5e4eEthereal woods|fdd792Evening glow|363e7dEvening magic|264334Everglade|
55bb33Exit light|d198b5Exotic lilac|442266Fading horizon|3377ccFading night|ebc9c6Fairy floss|88cc55Fairy tale green|aa7711Falafel|
edb2c4Fallen blossoms|b53389Fandango|7fa2bfFar horizons|afcbe5Featherbed|a5d785Feijoa|77aaffFennel flower|3b593aFicus|f0531cFiery glow|
d8caa9Fiji sands|cc4411Fire bolt|ce2029Fireball|f2643aFirecracker|e8eff8First snow|86c8edFish pond|f7bc5cFizzy peach|4b5a62Fjord|
f73d37Flamboyant|e25822Flame|ce0644Flame lily|ea8645Flamenco|d4202aFlaming cherry|f6e3b4Flan|b090c7Fleur-de-lis|989493Flint rock|
eaf5e7Floaty bubble|73fa79Flora|ff6f01Flush orange|787489Flying carpet|024acaFlying fish blue|d6d7d2Fog|cfcbe5Foggy plateau|b7a5adFoggy plum|
95b388Foliage|fdf5c4Fondue|cad175Fool's gold|336644Forest serenade|2f441fForestry|0087bdForget-me-not|afa696Forgotten sandstone|
e0c5a1Fortune cookie|e3ddccFossil stone|738f5dFour leaf clover|ca4e33Fox|e40058Framboise|ceae99Frappé|ebc263French fry|bb9e7cFrench oak|
efe1a7French vanilla|ac1e44French wine|991133French winery|a6e7ffFresh air|beeddcFresh breeze|91cb7dFresh cut grass|ffaaddFresh gum|
e9c180Freshly baked|663322Freshly roasted coffee|73b683Frog pond|bbcfefFrost fairy|b4d5bdFrosted fir|cfe8b6Frozen forest|aee4ffFrozen landscape|
c9d1efFrozen periwinkle|fea993Frozen salmon|53f6ffFrozen turquoise|56accaFrozen wave|7722aaFuchsia nebula|ee5533Fuego|dd4124Furnace|
3311bbGalactic highway|472e97Galactic purple|2d5284Galaxy blue|cdb1abGarden snail|f1e8dfGardenia|abb39eGargoyle|e2d7c1Garlic clove|
dddd88Garlic toast|947e68Gazelle|9d913cGecko|312297Gentian blue|c10102Ghost pepper|f8eacaGin fizz|b06500Ginger|c9a86aGinger ale|
c27f38Ginger beer|ffffaaGinger lemon tea|8c4a2fGingerbread|9c5e33Gingerbread crumble|ca994eGingerbread house|78b1bfGlacier|b3e8c2Glaucous green|
967217Glazed chestnut|f6ba25Glistening dawn|44bbffGlitter lake|bed565Glow worm|fbb736Glowing lantern|ee4400Glowing meteor|ffe8bbGold buttercup|
c4a777Gold rush|d6b956Gold vein|fcd975Golden coin|ebde31Golden fizz|e2b31bGolden frame|f9f525Golden ginkgo|ffd34eGolden goose|
cccc11Golden harvest|f1b457Golden hour|f3ca6cGolden lion|d4c990Golden mist|f8e462Goldfinch|f2ad62Goldfish|5a9e4bGolf course|ffba80Goose bill|
bb852fGothic gold|a05d4dGrand Canyon|c38d87Grand sunset|746a5eGranite|905284Grape candy|a8e4a0Grape green|82476fGrape kiss|f4daf1Grape taffy|
714a8bGrapes of Italy|383428Graphite|77824aGrasshopper|ec834fGravlax|b9b4b1Gray marble|616669Gray web|b7b9b5Graystone|a08650Greek olive|
7c754cGreek oregano|228800Green bell pepper|00bb00Green glimmer|dcf1c7Green glint|76ad83Green goddess|8d8b55Green olive|b5b68fGreen tea|
90a96eGreen tea mochi|bda928Greenfinch|3e6334Greenhouse|885818Grizzly|95986bGuacamole|eec0d2Guava glow|acc9b2Gum leaf|fe653cHalloween|
65dcd6Hammam blue|417491Harbor blue|88aaaaHarbor mist|eab76aHarvest gold|cf875fHarvest time|032e0eHaunted forest|003311Haunted hills|
00bbffHawaii morning|ff0051Hawaiian raspberry|cfac47Haystack|a8715aHazelnut|7b3f00Hazelnut chocolate|e75480Heather berry|6b90b3Heavenly sky|
ddffccHerbal vapors|119900Herbalist's garden|3a5f49Herbes de Provence|6a6887Heron|b6316cHibiscus|b7a28eHickory|6fd1c9Hidden sea glass|
59b9ccHigh dive|bbdd00High grass|7dabd8High seas|85a6c8High tide|eeff11High voltage|c07765Himalayan salt|dfeadeHint of green|dff1d6Hint of mint|
f1e4e1Hint of pink|f6dfe0Hint of red|7736d9Hokkaido lavender|f89851Holland tulip|ffee44Hollandaise|f0e5f5Holographic lavender|ae8934Honey|
fcdfa4Honey bee|e8b447Honey glow|ddaa11Honeycomb|e4cf99Honeycomb glow|efc488Honeyed glow|ffc863Honeypot|e8ed69Honeysuckle|948e90Hong Kong mist|
a8102aHong Kong taxi|007fbfHonolulu blue|648894Horizon|e69d00Hot butter|a5694fHot cacao|cc6e3bHot caramel|b7513aHot chili|683939Hot chocolate|
815b28Hot curry|5e2912Hot fudge|d4a359Hot sand|ab4f41Hot sauce|e3cdc2Humble blush|eecc99Hummus|0000eeHyperlink blue|f4b3c2Ibis|b2f8f8Ice citadel|
d2eaf1Ice cold|afe3d6Ice cube|11ffeeIce temple|dae4eeIceberg|aa895dIced coffee|d9e7e3Icelandic winter|c4ecf0Icy breeze|cfdafbIcy plains|
878757Iguana|a99fcfImperial lilac|5b3167Imperial purple|ec2938Imperial red|b2ec5dInchworm|2f1064Infinite inkwell|071037Infinite night|
94d4e4Infinity pool|fe486cInfrared|252024Ink black|393f4bInkblot|7c939dInland waters|f4d493Instant noodles|002fa6International Klein blue|
001155Interstellar blue|4f7ba7Into the blue|53734cIrish clover|b5c0b3Irish moor|5e5e5eIron|d8877aIsland coral|5f6957Italian basil|
413d4bItalian grape|221111Italian roast|ebd999Ivory buff|67614fIvy topiary|247e81Jade jewel|d0eed7Jade palace|b8e0d0Jade sea|9a8d3fJalapeño|
f7b572Jambalaya|fff4bbJasmine|8cc90bJewel beetle|b1cf5dJuicy lime|d99290Juicy peach|bdda57June bud|416858June ivy|00a466Jungle|648251Kale|
4d503cKelp|448811Kelp forest|6c322eKenyan copper|9a382dKetchup|ed4b00Kimchi|ead665King's yellow|583580Kingfisher daisy|7bc027Kiwi crush|
eef9c1Kiwi kiss|6d6c5fKnit cardigan|d2663bKoi|d89f66Kombucha|4b9b93Lagoon|36a5c9Laguna|689db7Lake Lucerne|e6bf95Laksa|dc5226Langoustine|
c5a582Latte|cf1020Lava|e46f34Lava pit|535e64Lava rock|3c4151Lava stone|9998a7Lavender ash|cec3ddLavender bliss|212121Lead|aacc11Leafy canopy|
c0f000Leafy lemon|aabb11Leafy woodland|98d98eLeek|ffee11Lemon curd|f6e199Lemon meringue|f9d857Lemon zest|efe499Lemonade|0a0502Licorice|
740900Licorice red|e50000Lifeguard|e9c4ccLight blush|efde74Lightning bug|c6a1cfLilac lace|6db083Lily pads|cfe838Lime fizz|ddffaaLime mist|
c6d624Lime twist|ddff00Lime zest|195905Lincoln green|c19a62Lion|2d3796Liquid denim|7b6943Lizard|bb240cLobster|ec9079Lox|008400Lucky clover|
bc6f37Lucky penny|9d4542Lumberjack|9b959cLunar light|afbb33Lush bamboo|88aa77Lush fields|468d45Lush grass|2e7d32Lush paradise|22bb22Lush plains|
ab8d3fLuxor gold|e1ccafMacadamia|f3d085Macaroni|b38b71Macaroon|ed24edMagenta fizz|9488beMagic carpet|525054Magnet|fff9e4Magnolia|
f3d3bfMaiden's blush|f3bc80Majestic dune|7d8878Majestic evergreen|66b7e1Malibu|254855Mallard|ddcfbcMalt|f37a48Mandarin|f1903dMandarin rind|
f5b9d8Manga pink|ffbb4dMango latte|ff8243Mango tango|757461Mangrove|74c365Mantis|bb9351Maple syrup|ff2600Maraschino|e2dcd7Marble quarry|
5a88c8Marina|ad6242Mars|c6d8c7Marsh fog|2b2e26Marshland|f0eee4Marshmallow|ece6d4Mascarpone|151515Matte black|2c6fbbMatte blue|dec6d3Matte lilac|
4c9141May green|f6eed1Mayonnaise|663311Meatloaf|2e3858Medieval blue|1682b9Mediterranean blue|1e8cabMediterranean sea|3c2005Medium roast|
f8de7fMellow dandelion|ddedbdMellow mint|f3e4b3Meringue|712735Merlot fields|babfbcMetal|babcc0Microchip|002233Midnight dreams|
2c2e47Midnight masquerade|001f3fMidnight mirage|0f2d4dMidnight ocean|17240bMidnight pines|41434eMidnight serenade|424753Midnight sky|
2a2243Midnight velvet|fdfff5Milk|f6ffe8Milk foam|6bb3dbMilky waves|efc87dMille-feuille|f6c8c1Millennial pink|c72616Minestrone|98cbbaMint twist|
d2f2e7Minty fresh|8aa282Mistletoe|83bbc1Misty cold sea|65769aMisty harbor|d3e1d3Misty marsh|b2c8bdMisty morning|c0d0e6Misty mountains|
8e664eMocha delight|945200Mochaccino|e4f3e0Mojito|574a47Molasses|392d2bMole|bb7a39Molten caramel|e8c690Molten gold|839ab0Monsoon season|
5f674bMonstera|9eb6d8Mont Blanc|ad5c34Monument Valley|f5f3ceMoon glow|897d76Moon rock|8d99b1Moon veil|444b4aMoonless sky|f6eed5Moonlight|
ca83a7Moonlight mauve|3e6d6aMoonlit forest|37525fMoonlit sonata|806b77Moonscape|a6ab9bMoorland|73645cMorel|e5edf1Morning mist|
115674Moroccan blue|768b59Moss gardens|779966Mosslands|cbc1a2Moth|e9e0d4Mountain peak|394c3bMountain view|4b5d46Muddy olive|e2beb4Muddy rose|
9e7e53Muesli|827b77Mule|a18162Mulled cider|0093afMunsell blue|efcc00Munsell yellow|8e8062Mushroom forest|dbd0caMushroom risotto|
c69f26Mustard seed|91788cMuted berry|cf8a78Muted clay|d0c678Muted lime|21421eMyrtle|3e7a85Mysterious blue|060929Mysterious depths|
27454aMysterious waters|48a8d0Mystic blue|4b2c74Mystic nights|1c2e63Mythical night|ffcb5dNacho|ffbb00Nacho cheese|fada5fNaples yellow|
2e4a7dNautical|273c5aNautilus|384b6bNaval blue|011c39Naval night|a104c3Nebula|ff8656Nectarine|aaffccNeo mint|ff0080Neon rose|007dacNeptune|
7fbb9eNeptune green|003368Neptune's dream|ead151New gold|929292Nickel|20586dNight edition|4c6177Night market|aaccffNight snow|43535eNightfall|
27426bNightlife|afb982Nile|c8c8ccNimbus cloud|394d78Noble knight|871f78Noble plum|344d58Nocturne|7a4b56Nocturne red|317362Nordic forest|
003344Nordic noir|5e7b7fNorth Atlantic|ae8a78Nougat|bc9229Nugget|7e4a3bNutmeg|715636Oak barrel|bda58bOakwood|0092a3Oasis|dedacdOat milk|
c9c1b1Oatmeal|eadac6Oatmeal cookie|d3e5ebOcean breeze|306a78Ocean's embrace|1d5c83Oceanic motion|172b36Oceanic noir|cfb53bOld gold|
848482Old silver|ddaa55Old whiskey|5f5537Olive bark|4e4b35Olive leaf|aba77cOlive tree|464544Onyx|aee0e4Opal|e95c4bOpal flame|157954Opal green|
83afbcOpen seas|ff550eOrange clown fish|ffc355Orange delight|ff7f00Orange juice|fa5b3dOrange soda|ff8008Oriole|a55af4Orion nebula|c9a375Outback|
314e64Outer space|88dd00Overgrown|116611Overgrown temple|88cc33Overgrowth|800020Oxblood|001b2eOxford by night|e3d3bfOyster|24646bPacific|
1ca9c9Pacific blue|004488Pacific depths|ba9b5dPacking paper|dcc61fPaella|f9f2dePainter's canvas|f1efa6Pale canary|afaf5ePalm|36482fPalm leaf|
f7d788Pancake|009b7dPaolo Veronese green|fe985cPapaya|ff8c55Paradise bird|5aa7a0Paradise island|e4445eParadise pink|c8a6a1Parfait|
7d9b89Parisian patina|f89882Parma ham|ffffddParmesan|3d7049Parsley sprig|6f5698Passion flower|836953Pastel brown|f2c975Pastel de nata|
cfcfc4Pastel gray|bdb0d0Pastel lilac|f49ac2Pastel magenta|cef0ccPastel mint|bee7a5Pastel pea|99c5c4Pastel turquoise|cb99c9Pastel violet|
e87175Pastrami|66d0c0Patina|fdb2abPeach bud|ffa883Peach fizz|ffc7b9Peach fuzz|f59997Peach punch|ffbcbcPeach scone|f3b68ePeach taffy|
f7b28bPeach velour|006663Peacock pride|be893fPeanut butter|f7b565Peanut butter biscuit|eae0c8Pearl|377b70Pearl green|f3f2edPearl white|
ee99ccPearly pink|5a3d29Peat brown|9d9880Pebble|a67253Pecan|d7e7d0Peppermint|d35d7dPeppermint swirl|aa4400Pepperoni|e2c9cePerfume cloud|
f3e9f7Perfume haze|c62d2cPeri peri|733c8ePerkin mauve|206874Persian mosaic|cc3333Persian red|e59b34Persimmon|bb3333Pesto rosso|c17c54Pheasant|
e2725bPhoenix red|00aa00Phosphor green|17171aPiano black|f1d99fPie crust|a9afaaPigeon|dc5d47Pimento|334d41Pine needle|ead988Pineapple whip|
e3abcePink bliss|f4acb6Pink blush|fddfdaPink glitter|ff1476Pink ink|ffeaebPink lemonade|eaacc6Pink macaroon|f4b6d1Pink marshmallow|
ef586cPink pepper|605258Pinot noir|ddca69Pirate treasure|cfc5afPistachio shell|bf8d3cPizza|eaeaeaPlaster|e5e4e2Platinum|9b4b80Plum passion|
00ffccPlunge pool|f5d893Poached egg|077f1bPoblano|00ad43Poison ivy|eae9e0Polar bear|5097fcPolar glow|b4dfedPolar wind|efc47fPolenta|
862a2ePolished apple|cd7f32Polished bronze|eeaa55Polished gold|eeeeaaPollen|b53d45Pomegranate|a82a38Pompeian red|039578Pool table|
2188ffPool water|f7d07aPopcorn|c23c47Poppy|ec5800Poppy flower|dd3845Poppy red|f0dbd5Porcelain blush|d9ae86Porcini|f6cd23Pot of gold|
d8948bPowder blush|e2cc9cPrairie land|f42c93Prickly pink|6fa77aPrimavera|f0a1bfPrism pink|e0b4a4Prosciutto|fad6a5Prosecco|701c11Prune|
dd00ffPsychedelic purple|ffcbeePuff of pink|d2def2Puffy cloud|6c462dPumpernickel|e99e56Pumpkin pie|dc4333Punch|6633bbPurple emperor|
9a2ca0Purple ink|322c56Purple noir|784674Purple passion|581a57Purple velour|442244Purple void|436b95Queen blue|e5b03dQuercitron|ac9884Quicksand|
160435Quiet abyss|5a789aQuiet harbor|b1e2cbQuiet jade|aaad94Quiet thicket|cbc9c0Quill gray|d4cb60Quince|c21727Racing red|659c35Radiant foliage|
e0e6f0Radiant moon|e31b5dRadiant raspberry|eebe1bRadiant sunrise|ff355eRadical red|a42e41Radish|009a70Rainforest|4499aaRainy mood|
7b645aRanch house|e06f8bRaspberry mousse|0b0b0bRaven|bc2026Red carpet|ff4040Red coral|c34b1bRed panda|ee3344Red radish|ed0a3fRed ribbon|
ef7d16Retro nectarine|f48101Romesco|9ead92Rooftop garden|81544aRoot beer|e9a1b8Rose elegance|ecc5c0Rose haze|e0adc4Roseate spoonbill|
405e5cRosemary|f6dbd8Rosewater|65000bRosewood|d9788cRoyal blush|4f325eRoyal crown|7b5867Royal fig|7851a9Royal lavender|f7cfb4Royal milk tea|
2b3191Royal night|654161Royal plum|614a7bRoyal robe|5930a9Royalty|facf58Rubber ducky|f20769Ruby fire|b0063dRuby queen|ad6961Rustling leaves|
ff6600Safety orange|fdae44Safflower|445780Sailor|dfb1b6Sakura|f1c9ccSalmon flush|ebb9afSalmon glow|f9906fSalmon nigiri|ee7777Salmon poké bowl|
cec754Salsa verde|efede6Salt|d3934dSalt caramel|a69151Salted capers|145c78Saltwater denim|cce2f3Salty ice|e3d2c0Sand dune|c1b7b0Sand ripples|
e5d7c4Sandcastle|ecd540Sandstorm|6c110eSanguine|a3c05aSapling|9e3d3fSappanwood|0033ccSapphire glitter|773344Satin chocolate|babc72Savannah grass|
d19c97Savory salmon|4b61d1Savoy blue|eed5eeScented spring|cbdce2Sea foam mist|a0e5d9Sea glass teal|7f8793Sea lion|0b334dSea of stars|
5087bdSea salt rivers|4bc7cfSea serpent|204d68Seafarer|a6bcbeSeafoam slate|b0efceSeafoam splashes|66a4b0Seaside|e1d2d5Secret blush|
11aa66Secret garden|737054Secret path|c0cba1Seedling|78a7c3Serene sea|556600Serrano pepper|e1d9b8Sesame seed|4a5c6aSeven seas|
2a4f61Shadow of night|4e334eShadow purple|6b6d6aShadows|9ab8c2Shallow sea|8af1feShallow water|daeee6Shattered ice|a5988aShiitake|4f6f85Shipyard|
81d5c6Shore|f5e6d3Shortbread|e29a86Shrimp|f7c5a0Shrimp toast|3a4a63Silent sea|0f084bSilent twilight|b77d5fSilken chocolate|11a39eSilken jade|
e81320Silken ruby|d7ecd9Silky mint|d2cfc4Silver birch|e1ddbfSilver fern|b8b1a5Silver lining|8d95aaSilverfish|dedfc9Sip of mint|a7c2ebSky high|
60bfd3Skydive|804741Sly fox|003399Smalt|34282cSmoky charcoal|cabab1Smooth pebbles|eff0f0Snowflake|d6f0cdSnowy mint|c5d8e9Snowy summit|
e3bcbcSoft blush|efb6d8Soft cashmere|dc8e31Soft pumpkin|e67c41Solar flare|ffc16cSolar storm|161e34Somber night|aaee22Sour apple candy|
e24736Sour cherry|c1e613Sour green|acc326Sour lime|ce243fSovereign red|ceece7Spa|1d2951Space cadet|222255Spacescape|b84823Spice market|
cc3366Spicy berry|a85624Spicy cinnamon|44ddffSplashing wave|041330Squid's ink|b4bdc7Stainless steel|ddd3aeStardust|b8bfdcStardust evening|
414549Stargazing|3b476bStarlit night|286492Starry night|9ea4a5Statuary|ccd0daSteam bath|b2b2adSteam engine|c6cedaSteel mist|90979bSteely gray|
74819aStonewash|dd1111Stoplight|9aafafStormy bay|777799Stormy horizon|372354Stormy night|6e8082Stormy sea|84a9b0Stormy waters|
ffdadcStrawberry blonde|ffebfaStrawberry bonbon|fa8383Strawberry field|d2adb5Strawberry latte|ffd9e7Strawberry milk|d47186Strawberry milkshake|
cf5570Strawberry moon|f7cdceStrawberry ripple|a86f48Stroopwafel|4a7d82Submerged|b5d2d8Subtle breeze|007744Succulents|f2e2a4Sugar cookie|
e8cfb1Sugar cookie crust|c0e2c5Sugar mint|eeaa44Summer glow|8bb6b8Summit|deab9bSun-kissed beach|ea6777Sun-kissed coral|f5edb2Sunbeam|
f5b57bSunburst|ffcd01Sunflower island|1c3d44Sunken harbor|10252aSunken ship|ebcd95Sunlight|e3ab57Sunray|e95e2aSunset blaze|f6c362Sunset gold|
fd5e53Sunset orange|f5160bSweet chili|f9e176Sweet corn|eccee5Sweet dreams|e8b5ceSweet lilac|bbee99Sweet mint pesto|d87c3bSweet potato|
9b856bTahini brown|bb5c4dTandoori|dac9b9Tapioca|ab8953Teak|8d7e6dTeakwood|accb35Tender shoot|dfff4fTennis ball|ce0001Thai chili|
698589Thundercloud|e1583fTiger lily|bd5620Titian red|748d70Toad|b8282fToadstool|d2ad84Toast and butter|ed8a53Toasted husk|a34631Toasted paprika|
755139Toffee|e6e5d6Tofu|d15915Tomato bisque|d6201aTomato burst|edac36Tonkatsu|ffc985Torchlight|efdba7Tortilla|303543Total eclipse|
d66352Track and field|b7c5c6Trade winds|ff1c1cTraffic red|fedc39Traffic yellow|726854Treasure chest|d0bb9dTreasure map|91b6acTreetop|
2f4a15Treetop cathedral|4dbbafTropical escape|cbcab6Tropical fog|024a43Tropical forest|cae8e8Tropical mist|447777Tropical rain|
00755eTropical rainforest|4c5356Trout|f75300Trout caviar|e9b413Trumpet gold|ff878dTulip|46494eTuna|415b36Turf|2b888dTurkish jade|
bb9ecdTurnip crown|89f5e3Turquoise pearl|523f31Turtle|ffd84dTuscan sun|3f3c43Tuxedo|51a5a4Twilight meadow|fbd8ccTwinkle pink|7eba4dUltra green|
a3efb8Ultra mint|770088Ultraberry|4488aaUnderwater moonlight|657f7aUnderwater world|dbd8daUrban snowfall|664228Van Dyke brown|f3e5abVanilla|
fcf0caVanilla cake|22ddffVaporwave blue|c5b358Vegas gold|5ccd97Vegetation|441144Velvet cosmos|d39ed2Velvet horizon|9a435dVelvet wine|
df73ffVenus slipper orchid|7a6dc0Venus violet|28615dVerdant forest|7fb383Verde|43b3aeVerdigris|d1062bVermilion scarlet|d1902eVibrant amber|
ffbd31Vibrant honey|00ffe5Vibrant mint|ff6216Vibrant orange|efdaaeVinaigrette|9d5f46Vintage copper|bf8fc4Violaceous|cdb7faViolet heaven|
f0a0d1Violet kiss|e5dae1Violet vapor|b19cd9Violet velvet|e2dcabVirgin olive oil|ff9900Vitamin C|ff006cVivid raspberry|9f00ffVivid violet|
6f7678Volcanic ash|605244Volcanic island|e2c779Waffle cone|218ba0Waikiki|11cc44Walled garden|773f1aWalnut|999b9bWalrus|73a4c6Wandering river|
cfc9c7Warm ashes|c1b19dWarm neutral|efebd8Warm white|afd77fWasabi|d4f1f9Water|b6ecdeWater leaf|dde3d5Water lily|81d0dfWater nymph|
54af9cWater park|3ab0a2Waterfall|fbe0e8Watermelon mousse|eb4652Watermelonade|a5ced5Wave|cbe4e7Wave splash|7dc4cdWavelet|eeb39eWax flower|
f8b500Waxy corn|90614aWeathered leather|c4c5c6Weathered stone|b19c86Weathered wood|f2f0e7Whipped cream|a5d8cdWhirlpool|d29062Whiskey|
96745bWhiskey barrel|cbcecfWhisper of smoke|919c81Whispering willow|eceabeWhite asparagus|f6f4f1White chalk|f0e3c7White chocolate|
f5ebd8White sand|7e3a3cWild berry|665134Wild chocolate|38914aWild forest|63209bWild violet|8f886cWilderness|ff8833Wildfire|a1a46dWillow leaf|
62a5dfWindjammer|aba9a0Windless morning|6d98c4Windstorm|70403dWine cellar|941751Wine grape|492a34Wine tasting|663366Wineberry|5c97cfWinter lake|
becedbWinter scene|4b7079Winter storm|94d2bfWintermint|84a2d4Wisteria blue|fbf073Witch hazel|78776fWolf pack|302621Wood bark|996633Woodgrain|
475c5dWoodland night|c9c0bbWorn silver|76856aWreath|f5f9adYellow chalk|eec701Yolk|bac3ccYorkshire cloud|75978fYucca|ffd766Yuzu marmalade|
d1dac0Zen garden|445533Zen garden olive|bab8adZen pebble|92898aZinc|17462eZucchini`
