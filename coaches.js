/*  coaches.js — hover-bio tooltips for head coaches on every season page
 *  One database, works on all 72 season pages automatically.
 *  Matches coach name in .coach-row to show tooltip on hover.
 */
var coachBios = {
  "Cletus Blegen": "Orin 'Clet' Cletus Blegen. Born 1933, Decorah, Iowa. Graduated Faribault High School (1951) and Mankato State (1955). K-M's founding wrestling coach — started the program from scratch in 1956. Led the KoMets to their first-ever win over Spring Valley 33-20. Taught PE and math. Also coached in Byron, Benson, and Slayton. Retired 1993. Deceased 2021.",

  "Paul Ehrhard": "Born 1933, Montgomery, MN. College of St. Thomas — three-time All-Conference football player. His first coaching job was at K-M (1956-57), coaching football, wrestling, and baseball. Left after one year for Albert Lea, where he became a legend: 234-25-6 wrestling record, 20 years as head coach, three state team championships, 13 individual state champions, 102 consecutive road dual wins. National Wrestling Hall of Fame (Lifetime Service, 2006). Bartelma Hall of Fame. Deceased 2023.",

  "Jack Lewison": "John 'Jack' Lewison. Attended University of Minnesota and Mankato State, where he wrestled three years. Graduated MSU with a degree in industrial education. Coached wrestling at K-M, Clarion (Iowa), Alexander Ramsey, St. Anthony Village, and Mora. Deceased 2023.",

  "Marv Tenhoff": "Born 1927, Minneapolis. Raised at Owatonna State School. Navy veteran. St. Olaf College (B.A. in history and PE, 1952). University of Minnesota (M.A. in Educational Administration, 1963). Head coach at K-M 1957-1963 — six seasons. Led K-M to its first conference championship (HVL, 1963) and developed the program's first state-level wrestlers. Left K-M in 1963 to become a school administrator, eventually serving as superintendent of Dodge Center Schools for 15 years. Deceased 2007.",

  "Lance Peterson": "Head coach late 1960s through early 1970s. Guided the program through a growth period that saw roster sizes reach 40+ wrestlers.",

  "Perry King": "Head coach 1972-1985. Founded the K-M youth wrestling program in 1972 — 76 elementary kids in the first year. His youth program became the pipeline that produced K-M's state-level wrestlers for decades. Coached Brett Rasmussen to 3rd at state (1983) and the Alberts dynasty's early years.",

  "Michael Roberts": "Head coach late 1970s through early 1980s. Coached during the era of the Berge family's first appearance in K-M wrestling (Jon Berge, Steve Berge) and Mark Brannan.",

  "Rick Gabrych": "K-M wrestling head coach during a transitional period in the program's history.",

  "Ron Prigge": "University of Minnesota-Morris wrestler (3rd in conference as a senior, NAIA national qualifier). Majored in Biology and PE. Moved to Kasson-Mantorville in 1980. Head wrestling coach 1981-1991 — also taught special education, PE, and American History. Led Kevin Berge to 6th at state (1991), Mike Bradford to Region 1A Championship, and multiple teams to conference titles. Also coached volleyball (led K-M to its first state volleyball tournament, 1983) and softball. Named MN History Teacher of the Year (1993). MN Volleyball Coaches Hall of Fame. Deceased 2022.",

  "John Hoehn": "Assistant and co-head coach with Ron Prigge. Part of the Hoehn wrestling family — his father Paul coached in the early 1970s, and BJ Hoehn later wrestled for K-M (2002-2008). The Hoehn name spans three decades of K-M wrestling.",

  "Mike Buringa": "Head coach 1992-1998. Former 98-pound state champion from Plainview. Took over at age 23 while teaching 4th grade at Mantorville Elementary. Led K-M to Chad Morrow's historic first state championship (1997), the first state team tournament appearance (1997), and five state qualifiers in back-to-back years (1997-98). His record at K-M included an 18-3 season (1997) — the best dual record in program history at that time. Coaching record: 96-28-1.",

  "Jon Buchanan": "K-M Class of 1989. State qualifier at 130 pounds (22-6-1 as a senior). Head coach 1999 and interim head coach 2010-11. Previously head coach at Winona High before returning to K-M. As assistant coach under Buringa, he was part of Chad Morrow's championship staff. Named Section 1AA Assistant Coach of the Year (1997).",

  "Chris Litecky": "Head coach 2001-2003. Guided K-M through a rebuilding period while developing future stars Jason Rhoten (state champion 2002), the Bailey brothers, and Spencer Garness. Later coached at Columbia Heights and Rogers. Pioneer in Minnesota girls' wrestling development. Worked with 40 state qualifiers across his career.",

  "Paul Mann": "Head coach 2004-2014. 208 dual-meet victories. Led K-M to its first state team championship (2013) and first state tournament appearance (2005). Bartelma Minnesota Wrestling Hall of Fame inductee (2013). MWCA Coach of the Year in Class AA. Produced twelve individual state champions during his tenure. Father of Dominic and Damon Mann — both K-M wrestlers. Now an assistant on the 2027 staff.",

  "Jamie Heidt": "From Humboldt, Iowa. Wrestled at the University of Iowa under Dan Gable. 1999 Big Ten Champion at 157 pounds. NCAA All-American. Part of Iowa's 1999 NCAA championship team. K-M head coach 2011-2022, producing eleven individual state champions and four state team titles (2013, 2016, 2017, 2018). Stepped down in November 2022 to focus on mat coaching as an assistant. The architect of K-M's golden era. Now an assistant on the 2027 staff.",

  "Jamie Heidt & Paul Mann": "Co-head coaches 2011-2014. Heidt (Iowa, Big Ten Champion, NCAA All-American) and Mann (208 dual wins, Bartelma Hall of Fame) combined to produce the most dominant era in K-M history — including three state champions on one day (2012), the first state team championship (2013), and Brady Berge's 50-0 undefeated season (2014).",

  "Jon Buchanan & Jamie Heidt": "Co-head coaches 2010-11. Buchanan served as interim head coach while Mann was on leave, with Heidt joining the staff. This season produced five state placers including Broc Berge's first state championship and Garrett Garness's 3rd place finish in his farewell season.",

  "Ron Prigge & John Hoehn": "Co-head coaches in the late 1980s through 1991. Prigge and Hoehn led K-M to conference titles and produced multiple state qualifiers, including Kevin Berge (6th at state, 1991) and the Three Musketeers — Todd Morrow, Jon Buchanan, and Kevin Berge — all state qualifiers in 1989.",

  "Michael Roberts/Ron Prigge": "Coaching transition period in the early 1980s when Roberts handed the program to Prigge.",

  "Kevin Berge": "K-M Class of 1991. Placed 6th at state at 189 pounds. Long-time K-M assistant coach (2005-2019). Father of Broc Berge (2x state champion), Brady Berge (4x state champion, 282-5 career), and Bennett Berge (5x state champion). The Berge family has won eleven state championships — more than most programs produce in their entire history.",

  "Ryan Hill": "Former Wartburg College wrestler. Moved to SE Minnesota in 2012 and joined K-M as an assistant after a call from Jamie Heidt. Spent a decade as Heidt's right hand before being hand-picked to take over as head coach for the 2022-23 season. Under Hill, K-M has won four consecutive Section 1AA championships and reached the state team finals twice (runner-up 2024, 2025). Now in his fourth year as head coach."
};

/* Auto-attach tooltips to coach rows on page load */
document.addEventListener('DOMContentLoaded', function() {
  var style = document.createElement('style');
  style.textContent = [
    '.coach-row { position:relative; }',
    '.coach-row b[data-bio] { cursor:default; border-bottom:1px dashed #aaa; }',
    '.coach-bio-tip { display:none; position:absolute; left:0; top:100%; margin-top:4px; z-index:100; background:#fff; border:1px solid #ddd; border-radius:8px; box-shadow:0 4px 16px rgba(0,0,0,.15); padding:14px 16px; width:380px; max-width:85vw; font-size:13px; line-height:1.6; color:#333; pointer-events:none; }',
    '.coach-row:hover .coach-bio-tip { display:block; }',
    '@media(max-width:600px) { .coach-bio-tip { position:fixed; left:5%; top:auto; bottom:10%; width:90%; max-width:none; } }'
  ].join('\n');
  document.head.appendChild(style);

  var rows = document.querySelectorAll('.coach-row');
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var nameEl = row.querySelector('b');
    if (!nameEl) continue;
    var name = nameEl.textContent.trim();
    var bio = coachBios[name];
    if (!bio) continue;
    nameEl.setAttribute('data-bio', '1');
    var tip = document.createElement('div');
    tip.className = 'coach-bio-tip';
    tip.textContent = bio;
    row.appendChild(tip);
  }
});
