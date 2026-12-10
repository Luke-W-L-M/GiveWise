// GiveWise prototype data store (2 Nov). One shared store in localStorage, seeded on first load.
// Prototype only: the live site keeps this in Supabase. Every read and write is wrapped, so the pages still work when storage is blocked.
(function(){
const KEY='dapper-store-v1'; const V=3; // v2 (28 Nov): offers, skill tags, most senior role, 16 experts; v3 (6 Dec): 22 experts with the six film marketers
const D=86400000, H=3600000;
const EX=[
 {n:'Ewan Sinclair',top:'Founder, Broom Bay Seaweed',cur:'Founder, Broom Bay Seaweed',loc:'Ullapool, Scotland',yrs:27,ind:['Food, Agriculture & Fisheries','Environment & Sustainability'],spec:['Seaweed farming','Marine licensing','Aquaculture','Coastal communities'],
  about:"I spent ten years as a site manager at Summer Isles Salmon, where I learned how marine licensing, water quality and coastal communities really work. Before that, five years as a deckhand and then mate on fisheries survey vessels taught me to read the sea and the weather. In 2012 I founded Broom Bay Seaweed, growing sugar kelp and dulse on longlines in Loch Broom; it now supplies food, cosmetics and fertiliser makers across the UK.",
  jobs:[['Founder, Broom Bay Seaweed','2012 – now · 14 years','Sugar kelp and dulse on longlines in Loch Broom; supplies food, cosmetics and fertiliser makers.'],['Site manager, Summer Isles Salmon','2002 – 2012 · 10 years','Daily operations, marine licensing, water quality, community relations.'],['Deckhand, then mate, fisheries survey vessels','1997 – 2002 · 5 years','Survey work at sea.']],
  edu:'BSc Marine Biology, University of Aberdeen',lang:'English, Scottish Gaelic',senior:'Founder, Broom Bay Seaweed',skills:['Seaweed farming','Marine licensing'],offers:{call:'£250–£400',talk:'£800'},ch:'Loch Broom Lifeboat Fund',chd:'Funds the volunteer lifeboat crew serving Loch Broom and the Summer Isles.',why:"The crew came out for our boat in a winter gale in 2004. I've supported them ever since.",don:'£250–£400',donk:'per hour for calls'},
 {n:'Alejandro Ruiz Cárdenas',top:'Former CMO, Petrosur Energía · 24 years',cur:'Senior Strategy Officer, Golfo Infraestructura',loc:'Villahermosa, Mexico',yrs:31,ind:['Energy & Natural Resources','Property & Infrastructure'],spec:['Oil plant infrastructure','Southern Mexico','Energy marketing','Government relations'],
  about:"For 24 years I led marketing at Petrosur Energía, selling refinery capacity and building the relationships that keep big plants running in southern Mexico. I now advise Golfo Infraestructura on where to build next, which means knowing the land, the permits and the people in Tabasco and Campeche.",
  jobs:[['Senior Strategy Officer, Golfo Infraestructura','2019 – now · 7 years','Site selection and strategy for energy infrastructure in the Gulf of Mexico.'],['Chief Marketing Officer, Petrosur Energía','1995 – 2019 · 24 years','Marketing for refinery and storage capacity; partner and government relations.']],
  edu:'MBA, IPADE Business School',lang:'Spanish, English',senior:'Former CMO, Petrosur Energía',skills:['Oil plant infrastructure','Government relations'],offers:{call:'£500',advisory:'£1,500',talk:'£1,500'},ch:'Bridges to Literacy',chd:'Runs reading clubs for children in under-served communities.',why:'',don:'£500',donk:'suggested per hour'},
 {n:'Aino Väisänen',top:'Head of Forestry, Lappi Woodlands · 18 years',cur:'Independent woodland adviser',loc:'Rovaniemi, Finland',yrs:26,ind:['Environment & Sustainability'],spec:['Northern forestry','Woodland carbon','Sustainable harvesting'],
  about:"I ran forestry at Lappi Woodlands for 18 years, managing slow-growing northern forests where every harvest decision lasts a century. I now advise landowners and investors on woodland carbon and how to harvest without harming the forest.",
  jobs:[['Independent woodland adviser','2020 – now · 6 years','Advice on woodland carbon and sustainable harvesting.'],['Head of Forestry, Lappi Woodlands','2002 – 2020 · 18 years','Managed 40,000 hectares of northern forest.']],
  edu:'MSc Forest Sciences, University of Helsinki',lang:'Finnish, English, Swedish',senior:'Former Head of Forestry, Lappi Woodlands',skills:['Woodland carbon','Northern forestry'],offers:{call:'Open'},ch:'Northern Woodland Trust',chd:'Plants and protects native woodland across northern Europe.',why:'',don:'Open',donk:'the firm decides'},
 {n:'Isla Morrow',top:'Founder, Kelpwell',cur:'Founder and CEO, Kelpwell',loc:'Oban, Scotland',yrs:15,ind:['Food, Agriculture & Fisheries','Consumer, Retail & Hospitality'],spec:['Fermented seaweed drinks','Drinks start-ups','Retail listings'],
  about:"I founded Kelpwell in 2016 to make fermented seaweed drinks, and took it from a kitchen in Oban to shelves in three national supermarkets. I know what it takes to launch a new drink and win retail buyers.",
  jobs:[['Founder and CEO, Kelpwell','2016 – now · 10 years','Fermented seaweed drinks sold in UK supermarkets.'],['Brand manager, Highland Springs Co.','2011 – 2016 · 5 years','Launched two soft drink lines.']],
  edu:'BA Marketing, University of Stirling',lang:'English',senior:'Founder and CEO, Kelpwell',skills:['Drinks start-ups','Retail listings'],offers:{call:'£150–£200',mentorship:'£600',talk:'£500'},ch:'Oban Food Bank',chd:'Provides emergency food parcels across Argyll.',why:'',don:'£150–£200',donk:'per hour for calls'},
 {n:'Priya Raman',top:'Former COO, Northbridge Shipping · 22 years',cur:'Non-executive director, Tidewater Ports',loc:'London, England',yrs:30,ind:['Shipping, Transport & Logistics','Finance & Investment'],spec:['Ship sale and purchase','Fleet operations','Port investment'],
  about:"I spent 22 years at Northbridge Shipping, ending as chief operating officer of a 60-vessel fleet. I've bought, sold and run ships through three market cycles, and now sit on the board of Tidewater Ports.",
  jobs:[['Non-executive director, Tidewater Ports','2021 – now · 5 years','Board oversight of UK port investments.'],['Chief Operating Officer, Northbridge Shipping','1999 – 2021 · 22 years','Fleet operations, vessel sale and purchase.']],
  edu:'BSc Economics, London School of Economics',lang:'English, Tamil',senior:'Former COO, Northbridge Shipping',skills:['Ship sale and purchase','Port investment'],offers:{call:'£500',advisory:'£1,500',mentorship:'£2,000'},ch:'Seafarers Support Network',chd:'Helps merchant seafarers and their families in hardship.',why:'',don:'£500',donk:'suggested per hour'},
 {n:'Tom Achterberg',top:'Former Director of Clinical Operations, Westvale Health · 16 years',cur:'Hospital operations consultant',loc:'Leeds, England',yrs:28,ind:['Health & Life Sciences'],spec:['Hospital operations','Waiting lists','Clinical staffing'],
  about:"I ran clinical operations at Westvale Health for 16 years, responsible for theatres, wards and waiting lists across four hospitals. I now help hospitals cut waiting times without burning out their staff.",
  jobs:[['Hospital operations consultant','2021 – now · 5 years','Waiting-list and staffing projects.'],['Director of Clinical Operations, Westvale Health','2005 – 2021 · 16 years','Theatres, wards and waiting lists across four hospitals.']],
  edu:'MSc Healthcare Management, University of Leeds',lang:'English, Dutch',senior:'Former Director of Clinical Operations, Westvale Health',skills:['Hospital operations','Waiting lists'],offers:{call:'£250–£400',talk:'£900'},ch:'Yorkshire Carers Trust',chd:'Supports unpaid carers across Yorkshire.',why:'',don:'£250–£400',donk:'per hour for calls'},
 // added 28 Nov for the marketplace homepage: 10 more invented experts, so 4 industries have a full row of 4
 {n:'Callum Fraser',top:'Former Commercial Director, Meridian Gas Carriers · 19 years',cur:'Independent LNG shipping adviser',loc:'Glasgow, Scotland',yrs:32,ind:['Shipping, Transport & Logistics','Energy & Natural Resources'],spec:['LNG shipping','Charter contracts','Gas carrier newbuilds','Freight markets'],
  about:"I spent 19 years at Meridian Gas Carriers, ending as commercial director of a fleet of 22 LNG carriers. I negotiated long-term charters with energy majors, ordered newbuilds in Korea and steered the fleet through two freight booms and a bust. I now advise owners, charterers and lenders on where LNG shipping is heading.",
  jobs:[['Independent LNG shipping adviser','2020 – now · 6 years','Charter strategy and newbuild decisions for owners and lenders.'],['Commercial Director, Meridian Gas Carriers','2001 – 2020 · 19 years','Long-term charters, newbuild orders and freight strategy for 22 LNG carriers.'],['Chartering broker, Clyde Shipbrokers','1994 – 2001 · 7 years','Gas and tanker chartering.']],
  edu:'BSc Naval Architecture, University of Strathclyde',lang:'English',senior:'Former Commercial Director, Meridian Gas Carriers',skills:['LNG shipping','Charter contracts'],offers:{call:'£400–£500',advisory:'£1,500',talk:'£1,200'},ch:"Clydeside Sailors' Fund",chd:'Supports retired seafarers and their families along the Clyde.',why:'My father sailed out of Greenock for forty years.',don:'£400–£500',donk:'per hour for calls'},
 {n:'Helen Okonjo-Price',top:'Former Supply Chain Director, Greenhill Supermarkets · 14 years',cur:'Non-executive director, Fairfield Foods',loc:'Leicester, England',yrs:29,ind:['Consumer, Retail & Hospitality','Food, Agriculture & Fisheries'],spec:['UK grocery supply chains','Supplier negotiation','Chilled distribution','Food waste'],
  about:"For 14 years I ran the supply chain at Greenhill Supermarkets: 600 stores, 9 depots and more than 2,000 suppliers. I rebuilt chilled distribution after the 2021 driver shortage and halved food waste in five years. I now sit on the board of Fairfield Foods and help suppliers understand how supermarket buying really works.",
  jobs:[['Non-executive director, Fairfield Foods','2022 – now · 4 years','Board member for a family-owned chilled food maker.'],['Supply Chain Director, Greenhill Supermarkets','2008 – 2022 · 14 years','Depots, distribution and supplier terms for 600 stores.'],['Logistics manager, Midshire Distribution','1997 – 2008 · 11 years','Running regional depots.']],
  edu:'BSc Logistics, Aston University',lang:'English, Yoruba',senior:'Former Supply Chain Director, Greenhill Supermarkets',skills:['UK grocery supply chains','Supplier negotiation'],offers:{call:'£300–£400',advisory:'£1,200',mentorship:'£1,500',talk:'£1,000'},ch:'Midlands Community Larder',chd:'Shares surplus food with families across Leicester and Nottingham.',why:'',don:'£300–£400',donk:'per hour for calls'},
 {n:'Siobhan Kerr',top:'Former Head of Offshore Projects, Northwind Renewables · 12 years',cur:'Offshore wind consultant',loc:'Aberdeen, Scotland',yrs:24,ind:['Energy & Natural Resources','Environment & Sustainability'],spec:['Offshore wind','Grid connections','Seabed leasing','Supply chain'],
  about:"I led offshore projects at Northwind Renewables for 12 years, taking three North Sea wind farms from seabed lease to first power. Before that I worked on oil and gas platforms, which taught me how hard the sea is on equipment and people. I now help developers and investors plan grid connections and avoid the delays that sink projects.",
  jobs:[['Offshore wind consultant','2022 – now · 4 years','Grid connections and project planning for developers and investors.'],['Head of Offshore Projects, Northwind Renewables','2010 – 2022 · 12 years','Three North Sea wind farms from lease to first power.'],['Subsea engineer, Granite Offshore','2002 – 2010 · 8 years','Platform and pipeline work.']],
  edu:'MEng Mechanical Engineering, University of Edinburgh',lang:'English',senior:'Former Head of Offshore Projects, Northwind Renewables',skills:['Offshore wind','Grid connections'],offers:{call:'£300–£450',advisory:'£1,200',mentorship:'£1,400'},ch:'Orkney Young Engineers',chd:'Runs engineering clubs and taster days for teenagers in Orkney.',why:'',don:'£300–£450',donk:'per hour for calls'},
 {n:'Richard Ashworth',top:'Former Chief Investment Officer, Ashcombe Family Office · 15 years',cur:'Investment committee chair, Wessex Foundation',loc:'Winchester, England',yrs:35,ind:['Finance & Investment'],spec:['Family office investing','Private markets','Endowment strategy','Manager selection'],
  about:"I was chief investment officer at Ashcombe Family Office for 15 years, looking after a fourth-generation family's wealth across property, private equity and listed markets. Before that I picked fund managers for a large pension scheme. I now chair the investment committee of the Wessex Foundation and help families and charities set up investment governance that lasts.",
  jobs:[['Investment committee chair, Wessex Foundation','2021 – now · 5 years','Oversees a £400 million endowment.'],['Chief Investment Officer, Ashcombe Family Office','2006 – 2021 · 15 years','Multi-generation family wealth across private and public markets.'],['Head of Manager Selection, Albion Pensions','1995 – 2006 · 11 years','Chose and monitored external fund managers.']],
  edu:'MA Economics, University of Cambridge',lang:'English, French',senior:'Former Chief Investment Officer, Ashcombe Family Office',skills:['Family office investing','Private markets'],offers:{call:'£500+',advisory:'£2,000',mentorship:'£2,500',talk:'£1,500'},ch:'Hampshire Hospice at Home',chd:'Nurses people at the end of life in their own homes across Hampshire.',why:'They cared for my mother in her last weeks.',don:'£500+',donk:'per hour for calls'},
 {n:'Anand Mehta',top:'Former Group Treasurer, Calder Bank · 11 years',cur:'Audit committee chair, Pennine Building Society',loc:'Manchester, England',yrs:30,ind:['Finance & Investment'],spec:['Bank treasury','Interest rate risk','Liquidity','Regulation'],
  about:"I was group treasurer at Calder Bank for 11 years, managing liquidity and interest rate risk on a £30 billion balance sheet through the 2008 crisis and its aftermath. I now chair the audit committee of Pennine Building Society and explain bank balance sheets to boards, investors and fintech founders in plain English.",
  jobs:[['Audit committee chair, Pennine Building Society','2020 – now · 6 years','Board oversight of risk and audit.'],['Group Treasurer, Calder Bank','2009 – 2020 · 11 years','Liquidity, funding and interest rate risk.'],['Deputy Treasurer, Calder Bank','2001 – 2009 · 8 years','Funding and capital planning.']],
  edu:'BSc Mathematics, University of Warwick',lang:'English, Gujarati, Hindi',senior:'Former Group Treasurer, Calder Bank',skills:['Bank treasury','Interest rate risk'],offers:{call:'£400–£500',advisory:'£1,500',mentorship:'£1,800'},ch:'Manchester Reading Partners',chd:'Volunteers read one-to-one with primary school children who are falling behind.',why:'',don:'£400–£500',donk:'per hour for calls'},
 {n:'Fiona MacLeod',top:'Former Managing Director, Hebridean Shellfish Co. · 16 years',cur:'Food export adviser',loc:'Stornoway, Scotland',yrs:27,ind:['Food, Agriculture & Fisheries'],spec:['Shellfish export','Food safety','Island businesses','Export to Asia'],
  about:"I ran Hebridean Shellfish Co. for 16 years, sending langoustine and scallops from the Western Isles to restaurants in Paris, Madrid and Hong Kong. I know what it takes to keep live seafood safe across long supply chains, and how to grow a business from an island. I now help small food producers start exporting.",
  jobs:[['Food export adviser','2021 – now · 5 years','Helps small producers win their first export customers.'],['Managing Director, Hebridean Shellfish Co.','2005 – 2021 · 16 years','Live and chilled shellfish exports to Europe and Asia.'],['Quality manager, Minch Seafoods','1999 – 2005 · 6 years','Food safety and audits.']],
  edu:'BSc Food Science, University of Glasgow',lang:'English, Scottish Gaelic',senior:'Former Managing Director, Hebridean Shellfish Co.',skills:['Shellfish export','Food safety'],offers:{call:'£200–£300',talk:'£700'},ch:'Western Isles Youth Sail',chd:'Takes island teenagers sailing and teaches them seamanship.',why:'',don:'£200–£300',donk:'per hour for calls'},
 {n:'Gareth Pryce',top:'Former Chief Engineer, Severn Grid Networks · 13 years',cur:'Energy storage adviser',loc:'Cardiff, Wales',yrs:33,ind:['Energy & Natural Resources','Property & Infrastructure'],spec:['Power grids','Energy storage','Network planning'],
  about:"I was chief engineer at Severn Grid Networks for 13 years, responsible for the electricity network serving two million homes in south Wales and the West Country. I planned the connections for the region's first big batteries and solar farms. I now advise storage developers and councils on getting connected to the grid.",
  jobs:[['Energy storage adviser','2021 – now · 5 years','Grid connections for battery and solar projects.'],['Chief Engineer, Severn Grid Networks','2008 – 2021 · 13 years','Planning and safety for a regional electricity network.'],['Network planner, Severn Grid Networks','1993 – 2008 · 15 years','Substation and line upgrades.']],
  edu:'BEng Electrical Engineering, Cardiff University',lang:'English, Welsh',senior:'Former Chief Engineer, Severn Grid Networks',skills:['Power grids','Energy storage'],offers:{call:'£300–£400',talk:'£900'},ch:'Valleys Warm Homes',chd:'Insulates and heats the homes of older people on low incomes in the south Wales valleys.',why:'',don:'£300–£400',donk:'per hour for calls'},
 {n:'Oliver Brandt',top:'Former Managing Partner, Kestrel Private Equity · 12 years',cur:'Chair, Larkspur Brands',loc:'London, England',yrs:31,ind:['Finance & Investment','Consumer, Retail & Hospitality'],spec:['Private equity','Consumer brands','Exits','Board governance'],
  about:"I was managing partner at Kestrel Private Equity for 12 years, backing and growing consumer brands from craft beer to children's clothing, and selling them on to larger owners. I've sat on more than 20 boards. I now chair Larkspur Brands and mentor founders preparing to raise money or sell.",
  jobs:[['Chair, Larkspur Brands','2022 – now · 4 years','Chairs a group of British home and garden brands.'],['Managing Partner, Kestrel Private Equity','2010 – 2022 · 12 years','Led a £900 million consumer fund.'],['Partner, Kestrel Private Equity','2002 – 2010 · 8 years','Deals and board seats.']],
  edu:'MBA, London Business School',lang:'English, German',senior:'Former Managing Partner, Kestrel Private Equity',skills:['Private equity','Consumer brands'],offers:{call:'£500+',advisory:'£2,000',mentorship:'£2,500'},ch:'East London Youth Boxing Trust',chd:'Runs free boxing and mentoring clubs for young people in east London.',why:'',don:'£500+',donk:'per hour for calls'},
 {n:'Catherine Lowe',featured:true,top:'Former Chief Executive, Thameside Ports Group · 9 years',cur:'Chair, Solent Freight Partnership',loc:'Rochester, England',yrs:36,ind:['Shipping, Transport & Logistics','Property & Infrastructure'],spec:['Port strategy','Port investment','Freight logistics','Board leadership'],
  about:"I was chief executive of Thameside Ports Group for nine years, running four ports on the Thames and Medway with 3,000 staff. I led a £600 million expansion, a sale to new owners and a lot of hard conversations with unions, councils and shipping lines. I now chair the Solent Freight Partnership and mentor first-time chief executives.",
  jobs:[['Chair, Solent Freight Partnership','2021 – now · 5 years','Chairs a partnership of ports, rail and road hauliers on the south coast.'],['Chief Executive, Thameside Ports Group','2012 – 2021 · 9 years','Four ports, 3,000 staff and a £600 million expansion.'],['Operations Director, Thameside Ports Group','2004 – 2012 · 8 years','Container and bulk terminals.']],
  edu:'BA Geography, University of Durham',lang:'English',senior:'Former Chief Executive, Thameside Ports Group',skills:['Port strategy','Board leadership'],offers:{call:'£500+',advisory:'£2,000',mentorship:'£2,500',talk:'£2,000'},ch:'Medway Sea Scouts Trust',chd:'Gives young people on the Medway their first experience of the water.',why:'I learned to sail with the Sea Scouts at 11.',don:'£500+',donk:'per hour for calls'},
 {n:'Daniel Osei',top:'Former Head of Rail Freight, Northern Freightways · 10 years',cur:'Logistics consultant',loc:'Leeds, England',yrs:25,ind:['Shipping, Transport & Logistics'],spec:['Rail freight','Logistics planning','Intermodal terminals'],
  about:"I ran rail freight at Northern Freightways for ten years, moving containers and building materials between ports and inland terminals across the north of England. I know how to move goods off the road and onto rail without losing time or money. I now advise retailers and builders' merchants on their logistics.",
  jobs:[['Logistics consultant','2021 – now · 5 years','Logistics planning for retailers and builders’ merchants.'],['Head of Rail Freight, Northern Freightways','2011 – 2021 · 10 years','Rail services between ports and inland terminals.'],['Planner, Northern Freightways','2001 – 2011 · 10 years','Train and terminal planning.']],
  edu:'BSc Geography, University of Leeds',lang:'English, Twi',senior:'Former Head of Rail Freight, Northern Freightways',skills:['Rail freight','Logistics planning'],offers:{call:'£250–£350',talk:'£800'},ch:'Leeds Community Kitchens',chd:'Cooks and shares hot meals with people in need across Leeds.',why:'',don:'£250–£350',donk:'per hour for calls'},
 // 6 Dec 2026: the six marketing experts from the homepage search film join the samples, so a real "marketing" search matches the film
 {n:'Martin Hale',top:'Former Chief Marketing Officer, Larchmont Insurance · 8 years',cur:'Non-executive director and adviser',loc:'Bristol, England',yrs:29,ind:['Finance & Investment','Law & Professional Services'],spec:['Marketing leadership','Brand strategy','Customer acquisition','Insurance'],
  about:"I was chief marketing officer at Larchmont Insurance for eight years, with a team of 120 and a £40 million budget. I rebuilt the brand after a difficult merger and moved most of our sales online. I now sit on two boards and help finance firms that need their marketing to earn trust, not just attention.",
  jobs:[['Non-executive director and adviser','2023 – now · 3 years','Boards of a building society and a fintech lender.'],['Chief Marketing Officer, Larchmont Insurance','2015 – 2023 · 8 years','Brand, digital sales and customer marketing for 4 million customers.'],['Marketing Director, Larchmont Insurance','2009 – 2015 · 6 years','Home and motor insurance.']],
  edu:'BA Economics, University of Exeter',lang:'English',senior:'Former Chief Marketing Officer, Larchmont Insurance',skills:['Marketing leadership','Brand strategy'],offers:{call:'£400–£500',advisory:'£1,800'},ch:'Bristol Hospice Trust',chd:'Cares for people with terminal illness in their own homes across Bristol.',why:'The hospice nurses looked after my father in 2019.',don:'£400–£500',donk:'per hour for calls'},
 {n:'Sofia Marchetti',top:'Brand Director, Corvo Coffee Roasters · 6 years',cur:'Brand Director, Corvo Coffee Roasters',loc:'Leeds, England',yrs:17,ind:['Consumer, Retail & Hospitality','Food, Agriculture & Fisheries'],spec:['Brand building','Marketing','Packaging','Retail launches'],
  about:"I run brand and marketing at Corvo Coffee Roasters, a Leeds roaster now in 900 shops. I took the brand from farmers' markets to supermarket shelves without losing what made people love it. I enjoy helping small food and drink brands with their first big retail launch.",
  jobs:[['Brand Director, Corvo Coffee Roasters','2020 – now · 6 years','Brand, packaging and marketing; launch into three supermarket chains.'],['Brand Manager, Dales Dairy','2013 – 2020 · 7 years','Yoghurt and cheese brands.'],['Marketing Assistant, Harrow & Bell Bakeries','2009 – 2013 · 4 years','Shop marketing and local campaigns.']],
  edu:'BA Graphic Design, Leeds Arts University',lang:'English, Italian',senior:'Brand Director, Corvo Coffee Roasters',skills:['Brand building','Retail launches'],offers:{call:'£250–£350',mentorship:'£1,200'},ch:'Leeds Refugee Kitchen',chd:'Cooks with and for refugees and people seeking asylum in Leeds.',why:'My grandparents came to Leeds with nothing in 1956.',don:'£250–£350',donk:'per hour for calls'},
 {n:'Kwame Boateng',top:'Former Head of Digital Marketing, Tessera Bank · 7 years',cur:'Growth adviser',loc:'London, England',yrs:19,ind:['Finance & Investment','Technology & Telecoms'],spec:['Digital marketing','Performance marketing','CRM','Marketing analytics'],
  about:"I led digital marketing at Tessera Bank for seven years. My team ran search, social, app and email for current accounts and savings, and I built the bank's first in-house analytics team. I now advise fintech start-ups on how to grow without burning money on ads.",
  jobs:[['Growth adviser','2023 – now · 3 years','Advises fintech start-ups on acquisition and retention.'],['Head of Digital Marketing, Tessera Bank','2016 – 2023 · 7 years','Search, social, app and email marketing; in-house analytics.'],['Digital Marketing Manager, Cobalt Mobile','2010 – 2016 · 6 years','Online sales for phone contracts.']],
  edu:'BSc Mathematics, University of Warwick',lang:'English, Twi',senior:'Former Head of Digital Marketing, Tessera Bank',skills:['Digital marketing','Marketing analytics'],offers:{call:'£300–£400',talk:'£900'},ch:'Croydon Youth Coding Club',chd:'Free after-school coding clubs for young people in Croydon.',why:'',don:'£300–£400',donk:'per hour for calls'},
 {n:'Eleanor Price',top:'Former Marketing Director, Holloway Hotels · 9 years',cur:'Hospitality marketing consultant',loc:'Truro, England',yrs:26,ind:['Consumer, Retail & Hospitality'],spec:['Hotel marketing','Loyalty programmes','Partnerships','Marketing'],
  about:"I was marketing director at Holloway Hotels for nine years, across 34 hotels in the UK and Ireland. I launched the group's loyalty programme and grew direct bookings from a third to over half. I now help independent hotels and visitor attractions in the South West fill their rooms.",
  jobs:[['Hospitality marketing consultant','2022 – now · 4 years','Independent hotels and attractions in Cornwall and Devon.'],['Marketing Director, Holloway Hotels','2013 – 2022 · 9 years','34 hotels; loyalty programme; direct bookings.'],['Head of Partnerships, Seaview Holidays','2005 – 2013 · 8 years','Travel partners and airline deals.']],
  edu:'BA Tourism Management, University of Surrey',lang:'English, French',senior:'Former Marketing Director, Holloway Hotels',skills:['Hotel marketing','Loyalty programmes'],offers:{call:'£300'},ch:'Cornwall Sea Rescue Fund',chd:'Equips and trains volunteer sea rescue crews around the Cornish coast.',why:'',don:'£300',donk:'per hour for calls'},
 {n:'Nadia Brennan',top:'Head of Marketing, Juniper & Vale · 5 years',cur:'Head of Marketing, Juniper & Vale',loc:'Manchester, England',yrs:22,ind:['Media, Entertainment & Games','Consumer, Retail & Hospitality'],spec:['Campaigns','Brand launches','Marketing','Agency leadership'],
  about:"I lead marketing at Juniper & Vale, a brand and campaigns agency, where I've run launches for food, retail and travel clients for 14 years. I've built campaigns from a single poster to national TV. I like helping in-house teams brief agencies well and judge creative work with confidence.",
  jobs:[['Head of Marketing, Juniper & Vale','2021 – now · 5 years','Leads campaigns for food, retail and travel clients.'],['Campaign Director, Juniper & Vale','2012 – 2021 · 9 years','National launches across TV, outdoor and social.'],['Account Manager, Northern Light Advertising','2004 – 2012 · 8 years','Retail and travel accounts.']],
  edu:'BA English Literature, University of Manchester',lang:'English',senior:'Head of Marketing, Juniper & Vale',skills:['Campaigns','Brand launches'],offers:{call:'£300–£400',advisory:'£1,200',mentorship:'£1,500',talk:'£900'},ch:'Ancoats Young Writers',chd:'Free writing workshops for young people in north Manchester.',why:'A teacher believed in my writing when I was 14.',don:'£300–£400',donk:'per hour for calls'},
 {n:'Gavin Moore',top:'Marketing Partner, Redfern Consulting · 6 years',cur:'Marketing Partner, Redfern Consulting',loc:'Inverness, Scotland',yrs:24,ind:['Law & Professional Services'],spec:['Marketing strategy','B2B marketing','Go-to-market','Pricing'],
  about:"I'm the partner for marketing at Redfern Consulting, where I help engineering and software firms sell to other businesses. I've taken more than 30 products to market, from industrial sensors to accounting software. I'm happiest working on pricing and on who to sell to first.",
  jobs:[['Marketing Partner, Redfern Consulting','2020 – now · 6 years','B2B marketing and go-to-market for engineering and software firms.'],['Marketing Director, Strathmore Instruments','2011 – 2020 · 9 years','Industrial sensors sold in 40 countries.'],['Product Marketing Manager, Cairn Software','2004 – 2011 · 7 years','Accounting software for small firms.']],
  edu:'MA Business Studies, University of Edinburgh',lang:'English',senior:'Marketing Partner, Redfern Consulting',skills:['B2B marketing','Go-to-market'],offers:{call:'£400'},ch:'Highland Mountain Rescue Fund',chd:'Supports the volunteer mountain rescue teams of the Highlands.',why:'',don:'£400',donk:'per hour for calls'}
];
const EMAILS=['ewan@example.co.uk','alejandro.ruiz@example.mx','aino.vaisanen@example.fi','isla@kelpwell.example.com','priya.raman@example.co.uk','tom.achterberg@example.co.uk',
  'callum.fraser@example.co.uk','helen.okonjo-price@example.co.uk','siobhan.kerr@example.co.uk','richard.ashworth@example.co.uk','anand.mehta@example.co.uk','fiona.macleod@example.co.uk','gareth.pryce@example.co.uk','oliver.brandt@example.co.uk','catherine.lowe@example.co.uk','daniel.osei@example.co.uk','martin.hale@example.co.uk','sofia.marchetti@example.co.uk','kwame.boateng@example.co.uk','eleanor.price@example.co.uk','nadia.brennan@example.co.uk','gavin.moore@example.co.uk'];
const FMTS=['Phone or video call','Written advice','Site visit','Talk or presentation','Mentoring'];
const EMAIL={request:['A firm would like your knowledge','Read the request'],reply:['An update on your request','Open the request'],message:['You have a new message','Read and reply'],
  meeting:['About your meeting','See the meeting'],donation:['An update on a donation','See the donation'],hand:['An expert raised their hand','See who'],question:['A new question in your field','See the question'],other:['News from GiveWise','Open GiveWise']};
function seed(){
  const now=Date.now(), at=ms=>new Date(now+ms).toISOString();
  // meeting slots on the hour: slot(2,11) is 11:00 the day after tomorrow
  const t0=new Date(); t0.setHours(0,0,0,0); const slot=(d,hr)=>new Date(t0.getTime()+d*D+hr*H).toISOString();
  const experts=EX.map((e,i)=>Object.assign({},e,{id:'e'+(i+1),email:EMAILS[i],status:'live',fmts:FMTS.slice(0,3),avail:'Up to 5 hours a month',showTotal:false,notify:{requests:true,messages:true,questions:true},created:at(-(200-i*10)*D)}));
  const firms=[
    {id:'f1',name:'Harbourline Capital',type:'Investor',size:'51–250',site:'harbourline.example.com',reliable:true,namedOnCerts:true,team:[{name:'James Okafor',title:'Partner',email:'james.okafor@harbourline.example.com'},{name:'Mei Tanaka',title:'Analyst',email:'mei.tanaka@harbourline.example.com'}]},
    {id:'f2',name:'Northgate Foods',type:'Company',size:'251–1,000',site:'northgatefoods.example.com',reliable:false,namedOnCerts:false,team:[{name:'Sarah Lindqvist',title:'Head of Strategy',email:'sarah.lindqvist@northgatefoods.example.com'}]},
    {id:'f3',name:'Fenwick Events',type:'Event organiser',size:'11–50',site:'fenwickevents.example.com',reliable:false,namedOnCerts:false,team:[{name:'Tom Reyes',title:'Programme Director',email:'tom.reyes@fenwickevents.example.com'}]}
  ];
  const users=experts.map(e=>({id:'u-'+e.id,role:'expert',email:e.email,name:e.n.replace(/^The Hon\. /,''),ref:e.id}))
    .concat(firms.map(f=>({id:'u-'+f.id,role:'firm',email:f.team[0].email,name:f.team[0].name,title:f.team[0].title,ref:f.id})));
  const pledge=(f,amt,ch,ago)=>({name:f.team[0].name,title:f.team[0].title,company:f.name,amount:amt,charity:ch,at:at(-ago)});
  const msg=(from,text,ago,read)=>({from,text,at:at(-ago),read:read!==false});
  const LB='Loch Broom Lifeboat Fund';
  const req=(o)=>Object.assign({fmt:'Video call',length:'1 hour',times:[],conf:false,messages:[],meeting:null,donation:{stage:1},declined:null,attendees:'',known:'',docs:''},o);
  const requests=[
    // new: waiting for the expert
    req({id:'r1',firmId:'f2',expertId:'e1',state:'sent',created:at(-5*H),topic:'Adding seaweed to our ready-meals range',goal:'We are deciding whether to launch a seaweed line in 2027 and need to know if UK supply can keep up.',questions:['Which seaweeds are reliable enough to build a product on?','What does a realistic supply contract look like?','What would you watch out for in year one?'],times:[slot(3,10),slot(4,14),slot(6,9)],amount:300,pledge:pledge(firms[1],300,LB,5*H),attendees:'Sarah Lindqvist and our product lead',messages:[msg('firm','Thanks for considering this. Happy to share our shortlist of suppliers beforehand.',5*H,false)]}),
    // suggested another time: waiting for the firm
    req({id:'r2',firmId:'f3',expertId:'e1',state:'suggested',created:at(-2*D),topic:'Talk at the Coastal Food Summit',fmt:'Talk or presentation',length:'Half a day',goal:'A 30-minute talk for 200 food buyers on farming seaweed in Scotland.',questions:['What makes Scottish seaweed different?','Where is the market going?'],times:[slot(20,10)],suggested:slot(21,14),amount:800,pledge:pledge(firms[2],800,LB,2*D),messages:[msg('expert','The 21st works better for me; the boat is out on the 20th.',1*D)]}),
    // accepted, meeting booked
    req({id:'r3',firmId:'f1',expertId:'e1',state:'booked',created:at(-4*D),topic:'Seaweed farming as an investment',goal:'We are looking at a minority stake in a Scottish seaweed farm and want a practitioner\'s view of the risks.',questions:['How variable are yields year to year?','What licences can block expansion?','Who are the serious buyers?'],times:[slot(2,11)],amount:400,pledge:pledge(firms[0],400,LB,4*D),meeting:{at:slot(2,11),join:{}},messages:[msg('firm','Looking forward to it. I\'ll send our short memo the day before.',3*D),msg('expert','Thanks, James. Talk on Thursday.',3*D-2*H)]}),
    // declined
    req({id:'r4',firmId:'f3',expertId:'e2',state:'declined',created:at(-9*D),topic:'Panel on Gulf energy projects',fmt:'Talk or presentation',goal:'A panel seat at our energy forum.',questions:['Where will new plants be built?'],amount:500,pledge:pledge(firms[2],500,'Bridges to Literacy',9*D),declined:{reason:'No time right now',note:'Thank you for thinking of me. I\'m travelling that month.'}}),
    // done: waiting for the expert to press Send
    req({id:'r5',firmId:'f1',expertId:'e1',state:'done',created:at(-12*D),topic:'Marine licensing for a new site',goal:'Understand the licensing timeline for a second farm.',questions:['How long do licences take?','What do regulators look at first?'],amount:350,pledge:pledge(firms[0],350,LB,12*D),meeting:{at:slot(-2,10),join:{expert:at(-2*D-3*60000),firm:at(-2*D-1*60000)}},messages:[msg('firm','Thank you, that was exactly what we needed.',2*D-H)]}),
    // sent to charity: waiting for the firm to donate
    req({id:'r6',firmId:'f2',expertId:'e1',state:'done',created:at(-20*D),topic:'Sourcing dulse at scale',goal:'Find out whether dulse can be sourced year-round.',questions:['Is dulse seasonal?','Who else grows it?'],amount:250,pledge:pledge(firms[1],250,LB,20*D),meeting:{at:slot(-8,10),join:{expert:at(-8*D-2*60000),firm:at(-8*D)}},donation:{stage:2,sent:at(-7*D)}}),
    // completed donations, with certificates
    req({id:'r7',firmId:'f1',expertId:'e1',state:'done',created:at(-60*D),topic:'Coastal community relations',goal:'Learn how to win local support for a new farm.',questions:['Who do we talk to first?'],amount:500,pledge:pledge(firms[0],500,LB,60*D),meeting:{at:slot(-50,10),join:{expert:at(-50*D),firm:at(-50*D)}},donation:{stage:4,sent:at(-49*D),paid:at(-48*D),received:at(-47*D),receipt:'Harbourline-receipt.pdf'}}),
    req({id:'r8',firmId:'f2',expertId:'e1',state:'done',created:at(-40*D),topic:'Kelp for cosmetics',goal:'Judge whether kelp extract is worth a pilot.',questions:['What grade of kelp do cosmetics makers need?'],amount:300,pledge:pledge(firms[1],300,LB,40*D),meeting:{at:slot(-30,10),join:{expert:at(-30*D),firm:at(-30*D)}},donation:{stage:4,sent:at(-29*D),paid:at(-27*D),received:at(-26*D),receipt:'Northgate-receipt.pdf'}}),
    // other experts, so every dashboard has something
    req({id:'r9',firmId:'f1',expertId:'e5',state:'sent',created:at(-1*D),topic:'Second-hand bulk carrier prices',goal:'Decide whether to buy two vessels this year.',questions:['Where are prices heading?','What should we inspect first?'],times:[slot(5,10)],amount:500,pledge:pledge(firms[0],500,'Seafarers Support Network',1*D)})
  ];
  const questions=[
    {id:'q1',firmId:'f2',title:'Which seaweeds suit UK ready meals?',field:'Food, Agriculture & Fisheries',desc:'We want to add seaweed to three ready meals. Which species hold up in cooking and freezing, and who can supply them?',pledge:'£200–£400',created:at(-3*D),status:'open',hands:[{expertId:'e4',note:'I make fermented seaweed drinks and know the UK suppliers.\nHappy to compare species with you.',at:at(-2*D)}]},
    {id:'q2',firmId:'f1',title:'Port investment outlook for the North Sea',field:'Shipping, Transport & Logistics',desc:'We are weighing a stake in a UK east-coast port. We would like a view on traffic, wind-farm work and competition.',pledge:'£400–£600',created:at(-6*D),status:'open',hands:[]},
    {id:'q3',firmId:'f3',title:'Speaker on cutting hospital waiting lists',field:'Health & Life Sciences',desc:'A 20-minute talk at our health leaders conference in March, with questions afterwards.',pledge:'£500',created:at(-1*D),status:'open',hands:[]},
    {id:'q4',firmId:'f1',title:'Woodland carbon credits: what should we check?',field:'Environment & Sustainability',desc:'We are being offered woodland carbon credits in Scotland and Finland. What makes a project trustworthy?',pledge:'£250–£400',created:at(-4*D),status:'open',hands:[{expertId:'e3',note:'I ran 40,000 hectares of northern forest.\nI can walk you through what to check.',at:at(-3*D)}]}
  ];
  const alerts=[
    {id:'a1',to:'u-e1',kind:'request',text:'New request from Northgate Foods: Adding seaweed to our ready-meals range',link:'expert-dashboard.html#requests',at:at(-5*H),read:false},
    {id:'a2',to:'u-e1',kind:'message',text:'Sarah Lindqvist sent you a message',link:'expert-dashboard.html#requests',at:at(-5*H),read:false},
    {id:'a3',to:'u-e1',kind:'meeting',text:'Reminder: Harbourline Capital, Thursday',link:'expert-dashboard.html#meetings',at:at(-1*D),read:true},
    {id:'a4',to:'u-f1',kind:'reply',text:'Ewan marked "Marine licensing for a new site" as done',link:'firm-dashboard.html#donations',at:at(-2*D),read:false},
    {id:'a5',to:'u-f2',kind:'hand',text:'Isla Morrow raised her hand on "Which seaweeds suit UK ready meals?"',link:'firm-dashboard.html#questions',at:at(-2*D),read:false},
    {id:'a6',to:'u-f2',kind:'donation',text:'Ewan sent your £250 donation to Loch Broom Lifeboat Fund',link:'firm-dashboard.html#donations',at:at(-7*D),read:true}
  ];
  const emails=alerts.map((a,i)=>{ const u=users.find(x=>x.id===a.to), M=EMAIL[a.kind]||EMAIL.other; return {id:'m'+(i+1),to:u.email,toName:u.name,role:u.role,kind:a.kind,subject:a.text,heading:M[0],body:a.text+'.',button:M[1],link:a.link,at:a.at}; });
  return {v:V,seq:100,session:null,experts,firms,users,requests,questions,saved:{f1:['e1','e5']},alerts,emails};
}
let mem=null;
// Film mode (9 Dec 2026): the homepage films (home-reel.js) play the real pages inside frames named "gwfilm|<film>|<user id or out>".
// The name stays with the frame when its page changes, so every page in a film frame is in film mode. Its data lives only in
// memory on the homepage (window.parent.__GW_FILM[film]), shared by that film's frames, so a request sent on one page shows up
// on the next. Nothing is read from or written to this browser's saved data.
const FILM=(()=>{ try{ const m=/^gwfilm\|([^|]+)\|(.+)$/.exec(window.name||''), G=m&&window.parent!==window&&window.parent.__GW_FILM; if(!G) return null;
  return {as:m[2],P:G[m[1]]||(G[m[1]]={json:null,v:0})}; }catch(e){ return null; } })();
let fver=-1;
function load(){
  if(FILM){ const P=FILM.P;
    if(!mem||fver!==P.v){ if(P.json){ mem=JSON.parse(P.json); fver=P.v; } else { mem=seed(); P.json=JSON.stringify(mem); P.v=(P.v||0)+1; fver=P.v; } }
    mem.session=FILM.as==='out'?null:FILM.as; return mem; }
  if(mem) return mem;
  // 10 Dec 2026: the seaweed farmer is now Ewan Sinclair. Browsers that saved the old name get it swapped once, with nothing else lost.
  try{ const raw=localStorage.getItem(KEY); if(raw){ const was=/(The Hon\. )?Inglebert( Montgomery-Smythe)?/g, now=raw.replace(was,(m,t,s)=>s?'Ewan Sinclair':'Ewan').replace(/inglebert@/g,'ewan@');
    mem=JSON.parse(now); if(now!==raw) localStorage.setItem(KEY,now); } }catch(e){}
  if(!mem||mem.v!==V){ mem=seed(); save(); }
  return mem;
}
function save(){ if(FILM){ FILM.P.json=JSON.stringify(mem); FILM.P.v++; fver=FILM.P.v; return; } try{ localStorage.setItem(KEY,JSON.stringify(mem)); }catch(e){} }
// another tab changed the store: pick it up
addEventListener('storage',e=>{ if(!FILM&&e.key===KEY){ try{ mem=e.newValue?JSON.parse(e.newValue):null; }catch(er){ mem=null; } } });
const DS={
  get:load, save, film:!!FILM, seed:()=>seed(), // seed: a fresh copy of the sample data, for the homepage films
  update(fn){ const s=load(); const r=fn(s); save(); return r; },
  reset(){ mem=seed(); save();
    try{ ['dapper-profile-step'].forEach(k=>localStorage.removeItem(k)); ['dapper-firm','dapper-expert','dapper-lastreq','dapper-signup-expert'].forEach(k=>sessionStorage.removeItem(k)); }catch(e){} },
  id(p){ return DS.update(s=>p+(++s.seq)); },
  me(){ const s=load(); return s.session?s.users.find(u=>u.id===s.session)||null:null; },
  signIn(userId){ DS.update(s=>{ s.session=userId; }); },
  signOut(){ DS.update(s=>{ s.session=null; }); },
  userByEmail(email){ const e=String(email||'').trim().toLowerCase(); return load().users.find(u=>u.email.toLowerCase()===e)||null; },
  expert(id){ return load().experts.find(x=>x.id===id)||null; },
  firm(id){ return load().firms.find(x=>x.id===id)||null; },
  home(u){ u=u||DS.me(); return !u?'index.html':(u.role==='expert'?'expert-dashboard.html':'firm-dashboard.html'); },
  // a new firm account from the sign-up flow (or the existing one, if that email already has an account)
  addFirm(o){ const known=DS.userByEmail(o.email); if(known) return known;
    return DS.update(s=>{ const fid='f'+(++s.seq);
      s.firms.push({id:fid,name:o.org,type:o.type,size:o.size,site:o.site,reliable:false,namedOnCerts:false,team:[{name:o.name,title:o.title,email:o.email}],created:new Date().toISOString()});
      const u={id:'u-'+fid,role:'firm',email:o.email,name:o.name,title:o.title,ref:fid}; s.users.push(u); return u; }); },
  // alerts for the bell (the email previews are added in stage 5)
  // every alert also creates an email preview (shown on emails.html), unless the expert has turned that kind of email off
  alert(to,kind,text,link){ DS.update(s=>{ const at=new Date().toISOString();
    s.alerts.unshift({id:'a'+(++s.seq),to,kind,text,link,at,read:false});
    const u=s.users.find(x=>x.id===to); if(!u) return;
    const ex=u.role==='expert'?s.experts.find(x=>x.id===u.ref):null, pref={request:'requests',reply:'requests',message:'messages',question:'questions'}[kind];
    if(ex&&ex.notify&&pref&&ex.notify[pref]===false) return;
    const M=EMAIL[kind]||EMAIL.other;
    s.emails.unshift({id:'m'+(++s.seq),to:u.email,toName:u.name,role:u.role,kind,subject:text,heading:M[0],body:text+'.',button:M[1],link,at}); }); },
  // alert every user on a firm account, or the expert
  alertFirm(firmId,kind,text,link){ load().users.filter(u=>u.role==='firm'&&u.ref===firmId).forEach(u=>DS.alert(u.id,kind,text,link)); },
  alertExpert(expertId,kind,text,link){ load().users.filter(u=>u.role==='expert'&&u.ref===expertId).forEach(u=>DS.alert(u.id,kind,text,link)); },
  // dates, e.g. "Thu 5 Nov, 11:00" and "5 Nov 2026"
  when(iso){ const d=new Date(iso); return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+', '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}); },
  day(iso){ return new Date(iso).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); },
  // "Add to calendar": a .ics file for the meeting
  ics(o){ const f=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const end=new Date(new Date(o.start).getTime()+(o.mins||60)*60000);
    const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//GiveWise//Prototype//EN','BEGIN:VEVENT','UID:'+o.uid+'@nestorly.co.uk','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(o.start),'DTEND:'+f(end),'SUMMARY:'+o.title.replace(/[,;]/g,'\\$&'),'DESCRIPTION:'+(o.desc||'').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&'),'END:VEVENT','END:VCALENDAR'].join('\r\n');
    DS.download(txt,'text/calendar','givewise-meeting.ics'); },
  download(text,type,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); },
  // the charity confirms a donation about 5 seconds after the firm uploads its receipt (prototype only)
  tick(){ const now=Date.now(); let changed=false;
    load().requests.forEach(r=>{ const d=r.donation; if(d&&d.stage===3&&d.confirmAt&&now>=d.confirmAt){
      DS.update(s=>{ const x=s.requests.find(y=>y.id===r.id).donation; x.stage=4; x.received=new Date().toISOString(); delete x.confirmAt; });
      const f=DS.firm(r.firmId)||{name:'The firm'};
      DS.alertExpert(r.expertId,'donation',r.pledge.charity+' confirmed the £'+Number(r.amount).toLocaleString('en-GB')+' donation from '+f.name+'. Your certificate is ready','expert-dashboard.html#donations');
      DS.alertFirm(r.firmId,'donation',r.pledge.charity+' confirmed your £'+Number(r.amount).toLocaleString('en-GB')+' donation. Your certificate is ready','firm-dashboard.html#donations');
      changed=true; } });
    // meeting reminders: once, when a booked meeting is less than 24 hours away
    load().requests.forEach(r=>{ if(r.state==='booked'&&r.meeting&&!r.meeting.reminded){ const t=new Date(r.meeting.at).getTime(); if(t-now<24*3600000&&t>now){
      DS.update(s=>{ s.requests.find(y=>y.id===r.id).meeting.reminded=true; });
      const f=DS.firm(r.firmId)||{name:'the firm'}, x=DS.expert(r.expertId)||{n:'the expert'};
      DS.alertExpert(r.expertId,'meeting','Reminder: your call with '+f.name+' is '+DS.when(r.meeting.at),'expert-dashboard.html#request-'+r.id);
      DS.alertFirm(r.firmId,'meeting','Reminder: your call with '+x.n+' is '+DS.when(r.meeting.at),'firm-dashboard.html#request-'+r.id);
      changed=true; } } });
    if(changed) dispatchEvent(new Event('dapper-change'));
    return changed; },
  myAlerts(){ const u=DS.me(); return u?load().alerts.filter(a=>a.to===u.id):[]; }
};
// Offers (28 Nov; 8 Dec 2026: advisory leads, Talk is shown as Speaking (key stays 'talk' so saved data still works), Workshop added)
DS.OFFERS=[['advisory','Advisory','per month'],['mentorship','Mentorship','per programme'],['call','Call','per hour'],['talk','Speaking','per engagement'],['workshop','Workshop','per workshop']];
// what each offer is: who it's for, how it runs, what you get. The same words on every page (Ways to work, sign-up, request).
DS.OFFER_INFO={
  advisory:{for:'Your organisation',shape:'A few hours a month, for 3 to 6 months',get:'Better decisions, with someone senior on your side',line:'Ongoing advice for your organisation, a few hours a month.'},
  mentorship:{for:'One person in your team',shape:'4 to 6 one-to-one sessions over about 3 months',get:'Someone in your team grows, and the expert learns too',line:'One-to-one sessions that help one person grow.'},
  call:{for:'One question',shape:'One call, usually an hour, by phone or video',get:'A straight answer from someone who has done it',line:'One call for one question, by phone or video.'},
  talk:{for:'An audience',shape:'A talk, a panel, a fireside chat or judging, at your event',get:'Insight and credibility for your event',line:'A talk, a panel or judging at your event.'},
  workshop:{for:'A team',shape:'A hands-on half day with your team',get:'A team that can do it themselves',line:'A hands-on half day with your team.'}};
DS.offerName=k=>(DS.OFFERS.find(o=>o[0]===k)||[k,k])[1];
DS.offerUnit=k=>(DS.OFFERS.find(o=>o[0]===k)||[k,k,''])[2];
// the expert's offers in the fixed order, e.g. [['call','£250–£400'],['talk','£800']]; older profiles without offers count as Call
DS.offersOf=e=>{ const o=(e&&e.offers)||{call:(e&&e.don)||'Open'}; return DS.OFFERS.filter(x=>x[0] in o).map(x=>[x[0],o[x[0]]||'Open']); };
DS.donText=(k,v)=>(!v||v==='Open')?'Open: the firm decides':v+' '+DS.offerUnit(k);
DS.amountOf=v=>{ const m=String(v||'').match(/\d[\d,]*/); return m?+m[0].replace(/,/g,''):null; };
window.DS=DS;
// Film frames (9 Dec 2026): nothing inside a film may touch the homepage around it. No downloads, pop-ups or dialogs, no moving
// the keyboard focus, no scrolling the homepage (scrollIntoView would), and links only change the page when the film says so.
if(FILM&&typeof document!=='undefined'){
  DS.download=()=>{}; window.alert=()=>{}; window.confirm=()=>true; window.prompt=()=>null; window.open=()=>null;
  HTMLElement.prototype.focus=function(){};
  Element.prototype.scrollIntoView=function(o){ const r=this.getBoundingClientRect(), b=(o&&o.block)||(o===false?'end':'start');
    let y=scrollY+r.top; if(b==='center') y-=(innerHeight-r.height)/2; else if(b==='end') y-=innerHeight-r.height; else if(b==='nearest'&&r.top>=0&&r.bottom<=innerHeight) return;
    scrollTo(0,Math.max(0,y)); };
  document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href]'); if(a&&!/^#/.test(a.getAttribute('href'))) e.preventDefault(); },true);
  document.addEventListener('submit',e=>{ const f=e.target; if(f&&f.getAttribute('action')) e.preventDefault(); },true);
}
if(typeof setInterval==='function'&&typeof document!=='undefined'){ DS.tick(); setInterval(()=>DS.tick(),1000); }
// another tab changed the store: let the page redraw
addEventListener('storage',e=>{ if(e.key===KEY) setTimeout(()=>dispatchEvent(new Event('dapper-change')),0); });
})();
