// Tape index. Each deep link uses the same chapter/scene coordinates as the film and reader.
window.watchlist=(()=>{
  const disney="https://www.disneyplus.com/explore/articles/countdown-to-avengers-doomsday";
  const director="https://www.gamesradar.com/entertainment/marvel-movies/what-to-watch-before-avengers-doomsday/";
  const extras=[
    ["Disney · The directors on Endgame Encore","https://thewaltdisneycompany.com/news/russo-brothers-avengers-endgame-doomsday/"],
    ["D23 · The premise and cast","https://d23.com/what-to-know-before-avengers-doomsday-premieres/"],
    ["The HoloFiles · VisionQuest credits","https://theholofiles.com/2026/11/11/visionquest-post-credits-scene-avengers-doomsday/"],
    ["Variety · Brand New Day re-release","https://au.variety.com/2026/film/news/spider-man-brand-new-day-doctor-strange-doom-x-men-43252/"]
  ];
  const reading=[
    ["Books of Doom","Victor tells his own origin story. Look at what he blames on Reed and what he takes credit for.", "https://www.penguinrandomhouse.com/books/786091/doctor-doom-books-of-doom-by-ed-brubaker/"],
    ["Avengers: Time Runs Out","What if saving your Earth meant destroying someone else’s? This is the moral problem behind an incursion.","https://www.penguinrandomhouse.com/books/801987/avengers-time-runs-out-marvel-premier-collection-by-jonathan-hickman/"],
    ["Secret Wars (2015)","Doom rules Battleworld, built from fragments of destroyed realities. Read for his rivalry with Reed. The film can tell a different story.","https://www.penguinrandomhouse.com/books/833740/avengers-secret-wars-marvel-premier-collection-by-jonathan-hickman/9781302970291/"],
    ["Avengers: In the Hand of Doom","An illustrated novel for younger readers. The team investigates a disappearance in Doom’s country, Latveria. A side trip for anyone curious about his home.","https://www.penguinrandomhouse.com/books/823907/avengers-in-the-hand-of-doom-marvel-by-tehlor-mejia-illustrated-by-alba-glez/"]
  ];
  const animation=[
    ["What If…?","Start with season 1, episode 1. Peggy takes the serum instead of Steve. One changed decision makes an alternate history easy to picture.","https://investors.thewaltdisneycompany.com/files/doc_events/2019/04/Disney_Investor_Day_2019_transcript.pdf#page=39"],
    ["X-Men ’97","Magneto leading Xavier’s school makes their disagreement personal. This continues the 1990s cartoon and has its own continuity.","https://thewaltdisneycompany.com/news/x-men-97-executive-producer-disney-plus/"]
  ];
  const additions=[
    [5,["Disney+ · The X-Men and Deadpool & Wolverine",disney]],
    [3,extras[0]],[9,extras[0]],[9,extras[1]],[9,extras[2]],[9,extras[3]],
    ...reading.slice(0,3).map(([label,,url])=>[9,["Comics · "+label,url]])
  ];
  additions.forEach(([n,[label,url]])=>guide[n].sources.push({label,url}));
  const path=[
    [0,"The original Avengers","Tony, Steve and Thor each make a choice that explains what they do later."],
    [1,"The split","Ultron, the Accords and Bucky explain why the team is divided when Thanos arrives."],
    [2,"The Snap","See who disappeared, who died earlier and why that difference matters."],
    [3,"Endgame","Follow the time heist, Steve’s retirement and the escape that creates another Loki."],
    [4,"Loki • both seasons","Find out who was deleting alternate histories and why one person now holds them together."],
    [5,"Worlds & mutants","Three Spider-Men, two Logans, the X-Men and Monica help explain variants, crossings and collisions."],
    [6,"Earth’s new protectors","Meet Sam, Shang-Chi, Shuri and Namor. Track the signal and the fragile peace."],
    [7,"Thunderbolts*","Learn why two groups call themselves Avengers and why Bob fears his powers."],
    [8,"The Fantastic Four: First Steps","Remember what the family refused to give up and who visited Franklin."],
    [9,"Doom and the added scenes","Separate the casting, the bonus footage and the comics from guesses about Doom’s plan."]
  ];
  function listing(records){
    return records.map(([name,why,url])=>'<p>'+ext(url,name+" ↗","link")+'<br>'+why+'</p>').join("");
  }
  function menu(){
    const core=Cinema.stamp(episodes[3].duration+episodes[4].duration);
    return `<div class="routes"><p class="copy">New here? Watch the full story in ${Cinema.stamp(Cinema.total)}. Expect spoilers for earlier films and series. The story stops before Doomsday.</p>
    <div class="routeActions"><button class="solid" data-watch="all">${icon("play")} Play all</button><button class="outline" data-watch="quick">Endgame + Loki · ${core}</button></div>
    <details><summary>What matters before Doomsday?</summary>
      <p>${ext(director,"Director Joe Russo","link")} singled out Endgame and Loki. The short route follows those two stories. If you’ve never met the Avengers, start at chapter one so the time heist makes sense.</p>
      <p>${ext(disney,"Disney’s 15-title list","link")} covers the wider cast. We’ve grouped those films and shows by the questions they answer. Select a scene below to jump straight to the relevant moment.</p>
      <p>Seen the original releases? Chapter ten collects later footage from Endgame Encore, VisionQuest and the Brand New Day re-release.</p>
    </details>
    <details><summary>Optional cartoons, comics &amp; books</summary>
      <p>You can follow the recap without any outside reading. These stories explore similar ideas in their own worlds.</p>
      <h4>Animation</h4>${listing(animation)}
      <h4>Comics &amp; illustrated fiction</h4>${listing(reading)}
    </details>
    <div class="mini"><button data-action="start">${icon("book")} Guided reading · 60 min</button><button data-panel="sources">Sources &amp; artwork</button></div>
    ${path.map(([n,name,why])=>`<div class="routeItem">
      <button class="row" data-watch="${n}" aria-label="Watch ${guide[n].title}"><img src="${thumbnail(guide[n].cover)}" alt=""><span><strong>${num(n+1)} &nbsp; ${guide[n].title}</strong><small>${why}</small></span><time>${Cinema.stamp(episodes[n].duration)} ${icon("play")}</time></button>
      <div class="routeMore"><details><summary>4 scenes · ${name}</summary>${episodes[n].scenes.map((s,k)=>`<button data-watch="${n}" data-cut="${k}"><b>${Cinema.stamp(s.at)} · ${s.title}</b><small>${s.film}</small><span>${s.reason}</span></button>`).join("")}</details>
      ${jumpButton(n*5,"Read","link")}</div>
    </div>`).join("")}
    <button class="link" data-panel="review">Review key takeaways</button></div>`
  }
  return {menu}
})();
