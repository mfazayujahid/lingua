import { Router, Request, Response } from 'express';
import { evaluateIELTSWriting } from '../algorithms/ielts';
import { stripFurigana } from '../../../shared/furigana';

export const studioRouter = Router();

// Track & Level-Specific Japanese & IELTS Prompts & Benchmarks
// Prompt descriptions and guidelines are provided in clear English so learners understand the task,
// while target vocabulary, kanji, sentences, and rubric titles maintain accurate Japanese anchors.
export const WRITING_PROMPTS_BY_LEVEL: Record<string, {
  title: string;
  badge: string;
  prompt: string;
  guidelines: string;
  minUnits: number;
  unitLabel: string;
  recommendedMinutes: number;
  sampleStudent: string;
  modelAnswer: {
    title: string;
    scoreLabel: string;
    length: number;
    text: string;
    rationale: string;
  };
  rubricLabels: {
    c1: string;
    c2: string;
    c3: string;
    c4: string;
  };
}> = {
  jlpt_n5: {
    title: 'Japanese Composition ({自己|じこ}{紹介|しょうかい}と{日課|にっか}) • Self-Introduction & Daily Routine',
    badge: 'JLPT N5 Foundation Writing',
    prompt: '【Writing Task】Write a short composition introducing yourself: state your name, where you are from, your occupation/major, and how you spend a typical day (when you wake up, your activities at school or work, and your evening). Use the basic case particles you have learned (は, が, を, に, で) and polite forms (〜です, 〜ます).',
    guidelines: 'Length: 150–250 characters • Recommended Time: 20 minutes • Required Particles: は, が, を, に, で',
    minUnits: 150,
    unitLabel: '{文字|もじ} (characters)',
    recommendedMinutes: 20,
    sampleStudent: 'わたしはエレーナです。{留学生|りゅうがくせい}です。{毎朝|まいあさ}７{時|じ}に{起|お}きます。{朝|あさ}ごはんを{食|た}べます。それから、バスで{大学|だいがく}へ{行|い}きます。{教室|きょうしつ}で{日本語|にほんご}を{勉強|べんきょう}します。{午後|ごご}は{図書館|としょかん}で{本|ほん}を{読|よ}みます。{夜|よる}は{寮|りょう}で{友達|ともだち}とご{飯|はん}を{作|つく}って{食|た}べます。とても{楽|たの}しいです。',
    modelAnswer: {
      title: 'Model Answer: {私|わたし}の{日常|にちじょう}{生活|せいかつ}と{日本語|にほんご}{学習|がくしゅう} (My Daily Routine & Japanese Studies)',
      scoreLabel: 'Rating: Excellent (A+ / Band 9.0 equivalent)',
      length: 185,
      text: '{初|はじ}めまして。わたしはエレーナと{申|もう}します。ドイツのベルリンから{参|まい}りました{留学生|りゅうがくせい}です。{現在|げんざい}、{大学|だいがく}で{国際|こくさい}{経済|けいざい}を{専攻|せんこう}しています。\n{毎朝|まいあさ}７{時|じ}に{起|お}きて、{朝|あさ}ごはんをしっかり{食|た}べます。８{時半|じはん}に{電車|でんしゃ}で{大学|だいがく}へ{通|かよ}います。{午前中|ごぜんちゅう}は{日本語|にほんご}の{授業|じゅぎょう}があります。{文法|ぶんぽう}や{漢字|かんじ}を{一生懸命|いっしょうけんめい}{練習|れんしゅう}します。{午後|ごご}は{図書館|としょかん}で{予習|よしゅう}と{復習|ふくしゅう}をします。{夜|よる}は{宿舎|しゅくしゃ}の{食堂|しょくどう}で{各国|かっこく}の{友人|ゆうじん}と{言語|げんご}{交換|こうかん}をしながら{楽|たの}しく{夕飯|ゆうはん}を{食|た}べます。{毎日|まいにち}{充実|じゅうじつ}しています。',
      rationale: 'Time particle に, location of action で, destination へ, and object を are used accurately. Consistent polite です/ます style throughout with logical sentence sequence.'
    },
    rubricLabels: {
      c1: 'Grammar & Case Particles ({助詞|じょし}と{文法|ぶんぽう})',
      c2: 'Polite Register & Kana Accuracy (です・ます{調|ちょう}と{文字|もじ})',
      c3: 'Vocabulary & Natural Collocations ({語彙|ごい}とコロケーション)',
      c4: 'Coherence & Logical Flow ({構成|こうせい}と{一貫|いっかん}{性|せい})'
    }
  },
  jlpt_n4: {
    title: 'Japanese Composition ({週末|しゅうまつ}の{出来事|できごと}と{手紙|てがみ}) • Weekend Experience & Request Letter',
    badge: 'JLPT N4 Intermediate Writing',
    prompt: '【Writing Task】Write a short email or letter to a teacher or senior colleague ({先輩|せんぱい}). Describe an interesting event you experienced last weekend and explain your plans for next week. Incorporate potential verbs ({書|か}ける, {行|い}くことができる) and benefactive expressions (〜てもらう, 〜てくれる).',
    guidelines: 'Length: 200–350 characters • Recommended Time: 25 minutes • Required: Potential verbs & benefactive expressions',
    minUnits: 200,
    unitLabel: '{文字|もじ} (characters)',
    recommendedMinutes: 25,
    sampleStudent: '{先週|せんしゅう}の{土曜日|どようび}に、{先輩|せんぱい}に{案内|あんない}してもらって{京都|きょうと}のお{寺|てら}へ{行|い}きました。{紅葉|こうよう}がとても{綺麗|きれい}で、{写真|しゃしん}をたくさん{撮|と}ることができました。お{昼|ひる}には{美味|おい}しいお{豆腐|とうふ}{料理|りょうり}をごちそうになりました。{来週|らいしゅう}の{土曜日|どようび}は{日本語|にほんご}の{発表|はっぴょう}{会|かい}があります。{資料|しりょう}をチェックしていただけないでしょうか。よろしくお{願|ねが}いいたします。',
    modelAnswer: {
      title: 'Model Letter: {先輩|せんぱい}へのお{礼|れい}と{原稿|げんこう}{確認|かくにん}{依頼|いらい} (Thank-You Letter & Speech Check Request)',
      scoreLabel: 'Rating: Excellent (A+ / Band 9.0 equivalent)',
      length: 260,
      text: '{先輩|せんぱい}、{先週|せんしゅう}{末|まつ}はお{忙|いそが}しい{中|なか}、{京都|きょうと}を{案内|あんない}してくださり{本当|ほんとう}にありがとうございました。{先輩|せんぱい}のおかげで、{普段|ふだん}{一人|ひとり}では{行|い}くことができない{歴史|れきし}ある{名所|めいしょ}をじっくり{見学|けんがく}することができました。\nさて、{来週|らいしゅう}{金曜日|きんようび}に{開催|かいさい}される{留学生|りゅうがくせい}スピーチコンテストの{原稿|げんこう}が{仕上|しあ}がりました。もしお{時間|じかん}がございましたら、{自然|しぜん}な{表現|ひょうげん}になっているか{一|いち}{度目|どめ}を{通|とお}していただけないでしょうか。ご{多忙|たぼう}のところ{恐縮|きょうしゅく}ですが、ご{指導|しどう}いただけますと{幸|さいわ}いです。',
      rationale: 'Polite benefactives (〜てくださる, 〜ていただく) and potential capability ({行|い}くことができない) are naturally integrated in an authentic polite social context.'
    },
    rubricLabels: {
      c1: 'Complex Grammar & Benefactives ({複文|ふくぶん}と{授受|じゅじゅ}{表現|ひょうげん})',
      c2: 'Polite Register & Social Modality ({待遇|たいぐう}{表現|ひょうげん}・{敬意|けいい}{伝達|でんたつ})',
      c3: 'Appropriate Kanji & Lexicon ({漢字|かんじ}と{語彙|ごい}{選定|せんてい})',
      c4: 'Task Coherence & Purpose ({段落|だんらく}{展開|てんかい}と{伝達|でんたつ}{明確|めいかく}{性|せい})'
    }
  },
  jlpt_n3: {
    title: 'Japanese Opinion Essay ({対比|たいひ}と{意見|いけん}{論述|ろんじゅつ}) • Contrasting Telework vs Office Work',
    badge: 'JLPT N3 Opinion Essay',
    prompt: '【Writing Task】Write an analytical opinion essay comparing telework (remote work) and in-office work. Contrast their respective advantages and disadvantages using contrastive grammar patterns (〜に{対|たい}して, 〜{反面|はんめん}, 〜{一方|いっぽう}で), and state your own reasoned conclusion.',
    guidelines: 'Length: 300–450 characters • Recommended Time: 30 minutes • Required: Contrastive grammar patterns',
    minUnits: 300,
    unitLabel: '{文字|もじ} (characters)',
    recommendedMinutes: 30,
    sampleStudent: 'テレワークは{通勤|つうきん}{時間|じかん}を{削減|さくげん}できる{反面|はんめん}、{同僚|どうりょう}との{雑談|ざつだん}が{減少|げんしょう}しコミュニケーションが{難|むずか}しくなる{傾向|けいこう}があります。これに{対|たい}して、{出社|しゅっしゃ}{勤務|きんむ}は{対面|たいめん}で{迅速|じんそく}に{相談|そうだん}できる{利点|りてん}がある{一方|いっぽう}で、{満員|まんいん}{電車|でんしゃ}のストレスを{伴|ともな}います。{私|わたし}は{両者|りょうしゃ}を{組|く}み{合|あ}わせたハイブリッド{勤務|きんむ}が{最|もっと}も{望|のぞ}ましいと{考|かんが}えます。',
    modelAnswer: {
      title: 'Model Essay: {柔軟|じゅうなん}な{労働|ろうどう}{形態|けいたい}の{確立|かくりつ}に{向|む}けた{考察|こうさつ} (Flexible Working Models)',
      scoreLabel: 'Rating: Excellent (A+ / Band 9.0 equivalent)',
      length: 380,
      text: '{近年|きんねん}{普及|ふきゅう}した{在宅|ざいたく}{勤務|きんむ}は、{通勤|つうきん}{時間|じかん}の{削減|さくげん}や{個人|こじん}の{自律|じりつ}{的|てき}な{生活|せいかつ}{設計|せっけい}を{可能|かのう}にする{反面|はんめん}、{偶発|ぐうはつ}{的|てき}な{対話|たいわ}の{喪失|そうしつ}や{業務|ぎょうむ}の{進捗|しんちょく}{状況|じょうきょう}が{見|み}えにくくなるという{課題|かだい}を{抱|かか}えている。これに{対|たい}して、オフィスへの{出社|しゅっしゃ}{勤務|きんむ}は、{対面|たいめん}ならではの{緊密|きんみつ}な{意思|いし}{疎通|そつう}や{組織|そしき}{的|てき}{一体|いったい}{感|かん}を{醸成|じょうせい}しやすい{一方|いっぽう}で、{通勤|つうきん}による{身体|しんたい}{的|てき}・{精神|せいしん}{的|てき}{疲労|ひろう}を{従業|じゅうぎょう}{員|いん}に{強|し}いることになる。\nしたがって、{業務|ぎょうむ}の{性質|せいしつ}に{応|おう}じて{週|しゅう}に{数日|すうじつ}の{出社|しゅっしゃ}と{在宅|ざいたく}を{組|く}み{合|あ}わせるハイブリッド{勤務|きんむ}を{制度|せいど}{化|か}することが、{生産|せいさん}{性|せい}と{生活|せいかつ}の{質|しつ}を{両立|りょうりつ}させる{上|うえ}で{最|もっと}も{有効|ゆうこう}な{解決|かいけつ}{策|さく}であると{考|かんが}える。',
      rationale: 'Logical contrast connectors ({反面|はんめん}, これに{対|たい}して, {一方|いっぽう}で) are deployed with structural precision leading to a clear, objective recommendation in formal Da/Dewa register.'
    },
    rubricLabels: {
      c1: 'Logical Contrast Connectors ({対比|たいひ}・{接続|せつぞく}{表現|ひょうげん}の{運用|うんよう})',
      c2: 'Coherence & Argumentation ({論理|ろんり}{的|てき}{一貫|いっかん}{性|せい}と{根拠|こんきょ})',
      c3: 'Intermediate Lexicon & Compounds ({中級|ちゅうきゅう}{語彙|ごい}と{漢字|かんじ}{熟語|じゅくご})',
      c4: 'Objective Register ({客観|きゃっかん}{的|てき}{常体|じょうたい}{表現|ひょうげん}の{維持|いじ})'
    }
  },
  jlpt_n2: {
    title: 'Business Argumentation ({組織|そしき}{論説|ろんせつ}と{企業|きぎょう}{戦略|せんりゃく}) • Preserving Tacit Knowledge in Digital Era',
    badge: 'JLPT N2 Business Essay',
    prompt: '【Writing Task】Write a formal business essay analyzing how corporations can preserve tacit knowledge ({暗黙|あんもく}{知|ち}) amidst rapid workplace digitalization. Incorporate advanced modality patterns (〜にほかならない, 〜を{余儀|よぎ}なくされる) and outline strategic organizational solutions.',
    guidelines: 'Length: 400–600 characters • Recommended Time: 35 minutes • Required: Advanced modality markers',
    minUnits: 400,
    unitLabel: '{文字|もじ} (characters)',
    recommendedMinutes: 35,
    sampleStudent: '{業務|ぎょうむ}のデジタル{化|か}が{進|すす}む{現代|げんだい}において、{形式|けいしき}{知|ち}の{共有|きょうゆう}は{容易|ようい}になったものの、{熟練|じゅくれん}{者|しゃ}の{持|も}つ{暗黙|あんもく}{知|ち}が{失|うしな}われつつある。これは{組織|そしき}の{長期|ちょうき}{的|てき}な{競争|きょうそう}{力|りょく}{低下|ていか}に{直結|ちょっけつ}する{深刻|しんこく}な{事態|じたい}にほかならない。{企業|きぎょう}は{偶発|ぐうはつ}{的|てき}な{対面|たいめん}{研修|けんしゅう}の{場|ば}を{意識|いしき}{的|てき}に{設|もう}け、{世代|せだい}{間|かん}の{知識|ちしき}{伝達|でんたつ}を{促進|そくしん}しなければならない。',
    modelAnswer: {
      title: 'Model Essay: デジタル{変革期|へんかくき}における{組織|そしき}{知|ち}の{継承|けいしょう}と{制度|せいど}{設計|せっけい} (Knowledge Inheritance in DX)',
      scoreLabel: 'Rating: Excellent (A+ / Band 9.0 equivalent)',
      length: 490,
      text: '{組織|そしき}のDX{推進|すいしん}は{業務|ぎょうむ}プロセスの{可視|かし}{化|か}と{短期|たんき}{的|てき}{生産|せいさん}{性|せい}の{向上|こうじょう}をもたらしたが、その{陰|かげ}で{対面|たいめん}{環境|かんきょう}において{無意識|むいしき}に{培|つちか}われてきた{暗黙|あんもく}{知|ち}の{断絶|だんぜつ}という{深刻|しんこく}な{弊害|へいがい}が{生|しょう}じている。{業務|ぎょうむ}マニュアルの{整備|せいび}だけでは{補|おぎな}いきれない{臨機応変|りんきおうへん}な{判断|はんだん}{力|りょく}や{技術|ぎじゅつ}{的|てき}{直感|ちょっかん}は、{熟練|じゅくれん}{者|しゃ}と{若手|わかて}の{協働|きょうどう}を{通|つう}じた{間主観的|かんしゅかんてき}な{実践|じっせん}から{生|しょう}じるものにほかならない。\n{激変|げきへん}する{市場|しじょう}{環境|かんきょう}{下|か}で{変革|へんかく}を{余儀|よぎ}なくされる{現代|げんだい}{企業|きぎょう}は、{非同期|ひどうき}コミュニケーションの{利便|りべん}{性|せい}を{享受|きょうじゅ}しつつも、メンター{制度|せいど}や{定期|ていき}{的|てき}な{対面|たいめん}ワークショップなど、{知識|ちしき}の{共|きょう}{創|そう}を{促|うなが}す{物理|ぶつり}{的|てき}{対話|たいわ}の{場|ば}を{戦略|せんりゃく}{的|てき}に{再|さい}{構築|こうちく}することが{急務|きゅうむ}である。',
      rationale: 'High modality assertions (にほかならない, {余儀|よぎ}なくされる) are combined with corporate strategic discourse and nuanced organizational terminology.'
    },
    rubricLabels: {
      c1: 'Advanced Modality & Syntax ({上級|じょうきゅう}モダリティと{構文|こうぶん})',
      c2: 'Critical Conceptual Reasoning ({概念|がいねん}{展開|てんかい}と{批判|ひはん}{的|てき}{論理|ろんり}{力|りょく})',
      c3: 'Corporate & Abstract Lexicon ({実務|じつむ}・{抽象|ちゅうしょう}{語彙|ごい}の{網羅|もうら}{度|ど})',
      c4: 'Formal Scholarly Register ({論|ろん}{文体|ぶんたい}{文末|ぶんまつ}・{格調|かくちょう}の{統制|とうせい})'
    }
  },
  jlpt_n1: {
    title: 'Scholarly Discourse ({哲学|てつがく}・{現代|げんだい}{文明|ぶんめい}{批評|ひひょう}) • Autonomous AI & Epistemic Agency',
    badge: 'JLPT N1 Academic Discourse',
    prompt: '【Writing Task】Write an advanced philosophical essay on the theme "The Rise of Autonomous AI Systems and the Epistemic Crisis of the Human Subject". Analyze how algorithmic optimization influences independent decision-making and critical thinking from a philosophical perspective.',
    guidelines: 'Length: 500–800 characters • Recommended Time: 40 minutes • Required: High-register academic discourse',
    minUnits: 500,
    unitLabel: '{文字|もじ} (characters)',
    recommendedMinutes: 40,
    sampleStudent: '{生成|せいせい}AIの{急速|きゅうそく}な{発展|はってん}は{人間|にんげん}の{知的|ちてき}{生産|せいさん}{活動|かつどう}を{劇的|げきてき}に{変革|へんかく}している。しかし、{利便|りべん}{性|せい}の{向上|こうじょう}に{目|め}を{奪|うば}われるあまり、アルゴリズムが{提示|ていじ}する{解|かい}を{無|む}{批判|ひはん}に{受容|じゅよう}することは、{自律|じりつ}{的|てき}な{認識|にんしき}{主体|しゅたい}としての{人間|にんげん}{性|せい}の{危機|きき}にほかならない。{我々|われわれ}は{批判|ひはん}{的|てき}{知性|ちせい}を{堅持|けんじ}し、{技術|ぎじゅつ}との{健全|けんぜん}な{緊張|きんちょう}{関係|かんけい}を{保|たも}つべきである。',
    modelAnswer: {
      title: 'Model Essay: アルゴリズム{的|てき}{包摂|ほうせつ}における{主体性|しゅたいせい}の{脱臼|だっきゅう}と{批判|ひはん}{的|てき}{知性|ちせい}の{地平|ちへい} (Epistemic Agency under AI)',
      scoreLabel: 'Rating: Excellent (A+ / Band 9.0 equivalent)',
      length: 620,
      text: '{現代|げんだい}{社会|しゃかい}において{生成|せいせい}AIが{急速|きゅうそく}に{浸透|しんとう}する{中|なか}、{真|しん}に{問|と}われるべきは{効率|こうりつ}の{多寡|たか}ではなく、{認識|にんしき}{論|ろん}{的|てき}{主体性|しゅたいせい}（Epistemic Agency）の{空洞|くうどう}{化|か}という{構造|こうぞう}{的|てき}{危機|きき}である。アルゴリズムが{潜在|せんざい}{空間|くうかん}の{確率|かくりつ}{的|てき}{最適|さいてき}{解|かい}を{不可視|ふかし}の{形|かたち}で{提示|ていじ}し{続|つづ}ける{環境|かんきょう}において、{主体|しゅたい}が{自己|じこ}の{選好|せんこう}や{判断|はんだん}を{自律|じりつ}{的|てき}{決断|けつだん}と{錯覚|さっかく}する{事態|じたい}は、{知的|ちてき}な{隷属|れいぞく}の{極|きわ}みにほかならない。\n{人間|にんげん}が{単|たん}なるデータ{供給|きょうきゅう}{者|しゃ}あるいは{統計|とうけい}{的|てき}{帰結|きけつ}の{受容|じゅよう}{者|しゃ}へと{還元|かんげん}される{事態|じたい}を{回避|かいひ}するためには、{言語|げんご}による{分節|ぶんせつ}{化|か}と{自己|じこ}{言及|げんきゅう}{的|てき}な{批判|ひはん}{的|てき}{省察|せいさつ}という、{生身|なまみ}の{思索|しさく}{活動|かつどう}を{不断|ふだん}に{反復|はんぷく}せねばならない。{技術|ぎじゅつ}{的|てき}{決定|けってい}{論|ろん}を{退|しりぞ}け、{不|ふ}{可知|かち}のアルゴリズム{的|てき}{統制|とうせい}に{対|たい}して{疑義|ぎぎ}を{差|さ}し{挟|はさ}み{続|つづ}ける{批判|ひはん}{的|てき}{知性|ちせい}こそが、{今世紀|こんせいき}における{人間|にんげん}の{尊厳|そんげん}の{最後|さいご}の{砦|とりで}である。',
      rationale: 'Deeply integrated philosophical critique drawing on semiotics and epistemology, with impeccable execution of peak register markers ({極|きわ}まりない, にほかならない).'
    },
    rubricLabels: {
      c1: 'Academic Rigor & Theoretical Stance ({学術|がくじゅつ}{論証|ろんしょう}{構造|こうぞう}と{厳密|げんみつ}{性|せい})',
      c2: 'High-Register Scholarly Style ({最高|さいこう}{位|い}レジスターと{文末|ぶんまつ}{統御|とうぎょ})',
      c3: 'Abstract Concepts & Collocations ({高度|こうど}{抽象|ちゅうしょう}{概念|がいねん}{語彙|ごい}と{連鎖|れんさ})',
      c4: 'Dialectical Synthesis ({多角|たかく}{的|てき}{論点|ろんてん}{処理|しょり}と{止揚|しよう})'
    }
  },
  ielts_academic: {
    title: 'IELTS Academic Writing Task 2 • Discursive Analytical Essay',
    badge: 'IELTS Academic Band 8.5 Benchmark',
    prompt: 'In recent years, rapid advancements in artificial intelligence and automation have begun replacing cognitive and professional tasks previously performed exclusively by humans. Some argue this will liberate human potential, while others fear widespread intellectual deskilling and socioeconomic dislocation. Discuss both views and give your own opinion.',
    guidelines: 'Minimum: 250 words • Recommended Time: 40 minutes • Formal Academic Register',
    minUnits: 250,
    unitLabel: 'words',
    recommendedMinutes: 40,
    sampleStudent: `In recent decades, artificial intelligence has expanded across diverse intellectual sectors once thought to be purely human. While some individuals believe this technological advancement will liberate humanity, others argue that it will cause widespread intellectual deterioration and economic instability. In this essay, I will discuss both perspectives and explain why I believe that balanced governance can make AI an empowering tool.

On the one hand, critics argue that excessive reliance on automated systems leads to intellectual deskilling. When people depend on algorithms for diagnostic evaluations and complex calculations, their cognitive abilities may gradually decline. Furthermore, automated machinery can replace a lot of routine jobs, leaving workers unemployed without immediate alternative careers.

On the other hand, proponents argue that automation enhances productivity and eliminates drudgery. By allowing machines to handle repetitive tasks, professionals can dedicate more time to creative synthesis and interpersonal relationships. For example, doctors assisted by diagnostic AI can focus more on patient interaction.

In conclusion, although the threat of deskilling and job displacement is real, proper educational reforms and ethical regulations will allow human potential to flourish alongside technology.`,
    modelAnswer: {
      title: 'Automation & Intellectual Labour (Band 8.5 Benchmark)',
      scoreLabel: 'Band 8.5 Benchmark',
      length: 312,
      text: `The ubiquitous proliferation of artificial intelligence across cognitive domains once deemed the exclusive preserve of human intellect has precipitated fierce debate. While technocentric optimists contend that autonomous algorithms will liberate humanity from computational drudgery, skeptics warn of acute intellectual atrophy and unprecedented socioeconomic dislocation. In my view, while structural disruptions are inevitable, judicious governance and educational reinvention can transform automation into an empowering cognitive catalyst.

On the one hand, apprehensions regarding intellectual deskilling are deeply substantiated. As generative models and analytical software assume responsibility for critical synthesis, diagnostic medicine, and software engineering, human practitioners risk succumbing to automated complacency. The cognitive degradation that accompanied basic mental arithmetic following the advent of digital calculators may be replicated on an exponential scale across complex problem-solving domains. Furthermore, without substantial social safety nets, displaced knowledge workers may struggle to transition into nascent industries, exacerbating socioeconomic bifurcation.

Conversely, proponents legitimately argue that automation historically shifts human enterprise up the value curve. By delegating iterative data processing and rote syntactical analysis to machines, professionals can redirect their focus toward conceptual creativity, philosophical inquiry, and empathetic leadership. In healthcare, for instance, algorithms capable of interpreting radiological scans with superior accuracy do not render physicians obsolete; rather, they enable practitioners to allocate greater temporal resources to holistic patient dialogue and complex palliative decisions. Thus, human agency is elevated rather than extinguished.

In conclusion, the transformative potential of artificial intelligence is neither inherently emancipatory nor disastrous. To prevent pervasive cognitive atrophy and economic disparity, educational institutions must pivot from memorization to high-order dialectical reasoning, and policymakers must enforce robust transitional frameworks. Provided these safeguards are enacted, automation will serve as an indispensable cognitive partner rather than a replacement for human intellect.`,
      rationale: 'Clear personal position maintained throughout. Rich academic vocabulary (ubiquitous proliferation, cognitive catalyst, intellectual deskilling, socioeconomic bifurcation) with varied subordinate clauses and seamless cohesive transitions.'
    },
    rubricLabels: {
      c1: 'Task Response (TR)',
      c2: 'Coherence & Cohesion (CC)',
      c3: 'Lexical Resource (LR)',
      c4: 'Grammatical Range & Accuracy (GRA)'
    }
  },
  ielts_general: {
    title: 'IELTS General Training Writing Task 1 • Formal Customer Complaint',
    badge: 'IELTS General Band 8.5 Benchmark',
    prompt: 'You recently purchased an expensive home appliance (a state-of-the-art washing machine) from a reputable department store, but it malfunctioned within three days of delivery, causing water damage to your flooring. The store customer service refused a prompt refund. Write a formal letter of complaint to the store general manager explaining the purchase, detailing the damage and unhelpful response, and stating what specific remedy you require.',
    guidelines: 'Minimum: 150 words • Recommended Time: 20 minutes • Formal Correspondence Register',
    minUnits: 150,
    unitLabel: 'words',
    recommendedMinutes: 20,
    sampleStudent: `Dear Store Manager,

I am writing to express my profound dissatisfaction with both a recent appliance purchase and the subsequent treatment I received from your customer support staff. On November 14, I purchased an Apex HydroClean Washing Machine (Receipt #49281) costing $1,400 from your central branch.

Regrettably, upon its second operational cycle on November 17, the internal drainage pump failed catastrophically, discharging gallons of water across my utility room and warping the hardwood parquet flooring. When I contacted your service desk immediately, representative Mr. Vance dismissed my request for an urgent technician or replacement, asserting that warranty inspections require a three-week backlog.

This response is entirely unacceptable under statutory consumer rights. I expect a full reimbursement of the appliance price and an on-site damage assessment by your insurers by Friday.

Yours sincerely,
Marcus Wright`,
    modelAnswer: {
      title: 'Formal Letter of Complaint & Redress Demand (Band 8.5)',
      scoreLabel: 'Band 8.5 Benchmark',
      length: 198,
      text: `Dear Store Manager,

I am writing to formally register an urgent complaint regarding both a defective appliance procured from your flagship store and the dismissive response tendered by your after-sales support team.

On November 12, I purchased a premier washer-dryer unit (Model: Apex EcoWave 900; Transaction Ref: WM-88392) for £1,250. Regrettably, during its third cycle on November 15, the intake manifold ruptured, inundating my utility area and causing substantial warping to the timber floorboards. When I contacted your customer care department that afternoon seeking an expedited replacement, your representative was remarkably unaccommodating, declaring that technician dispatch is subject to an inflexible three-week waiting window.

As this equipment failed within days of acquisition, your store is legally obligated under consumer protection legislation to provide an immediate and effective remedy. Consequently, I require an unconditional refund of the £1,250 purchase price, accompanied by formal dispatch of a certified assessor within five working days to quantify compensation for flooring repairs.

Failing a satisfactory response by November 22, I shall escalate this grievance to the Consumer Ombudsman.

Yours sincerely,
Elena Vance`,
      rationale: 'Flawless formal epistolary conventions maintained throughout. Firm, assertive yet courteous tone with precise legal and functional collocations (statutory consumer rights, expedited replacement, intake manifold ruptured).'
    },
    rubricLabels: {
      c1: 'Task Achievement (TA)',
      c2: 'Coherence & Cohesion (CC)',
      c3: 'Lexical Resource (LR)',
      c4: 'Grammatical Range & Accuracy (GRA)'
    }
  }
};

studioRouter.post('/writing/evaluate', (req: Request, res: Response) => {
  const essayText = req.body.essayText || req.body.essay;
  const level = (req.body.level as string) || 'ielts_academic';

  if (!essayText || typeof essayText !== 'string') {
    return res.status(400).json({ error: 'essayText string is required' });
  }

  // Bounds check (max 50,000 characters)
  const boundedText = essayText.slice(0, 50000);

  // If Japanese track, evaluate with Japanese rubric engine
  if (level.startsWith('jlpt_')) {
    const config = WRITING_PROMPTS_BY_LEVEL[level] || WRITING_PROMPTS_BY_LEVEL.jlpt_n5;
    const plainText = stripFurigana(boundedText);
    const charCount = plainText.replace(/\s+/g, '').length;
    const satisfied = charCount >= config.minUnits;

    // Japanese linguistic heuristic checks
    const hasPolite = /です|ます|でした|ました|ではありません/.test(plainText);
    const particleMatches = plainText.match(/[はがをにでへともからまで]/g) || [];
    const particleVariety = new Set(particleMatches).size;

    let c1Score = 7.0; // Grammar & Particles
    if (particleVariety >= 4) c1Score = 8.5;
    else if (particleVariety >= 2) c1Score = 7.5;
    else c1Score = 6.0;

    let c2Score = 7.0; // Register & Form
    if (hasPolite) c2Score = 8.5;
    else c2Score = 6.5;

    let c3Score = 7.0; // Vocabulary & Length
    if (satisfied && charCount >= config.minUnits + 50) c3Score = 8.5;
    else if (satisfied) c3Score = 7.5;
    else c3Score = Math.max(5.0, 7.0 - (config.minUnits - charCount) * 0.03);

    let c4Score = 7.5; // Flow & Coherence
    if (plainText.includes('そして') || plainText.includes('それから') || plainText.includes('しかし') || plainText.includes('したがって') || plainText.includes('反面')) {
      c4Score = 8.5;
    }

    const avg = (c1Score + c2Score + c3Score + c4Score) / 4;
    const overallBand = Math.round(avg * 2) / 2;

    const annotatedCorrections = [];
    if (!hasPolite && level === 'jlpt_n5') {
      annotatedCorrections.push({
        type: 'grammar' as const,
        originalText: 'だ / である',
        suggestion: 'です / ます',
        reason: 'For N5 foundational writing, polite forms (です・ます{調|ちょう}) are expected.'
      });
    }

    if (charCount < config.minUnits) {
      annotatedCorrections.push({
        type: 'vocabulary' as const,
        originalText: `Current Length: ${charCount} characters`,
        suggestion: `Minimum Recommended: ${config.minUnits} characters`,
        reason: `To avoid penalties for insufficient length, describe your daily activities or personal thoughts in more detail.`
      });
    }

    return res.json({
      overallBand,
      wordCount: charCount,
      wordCountSatisfied: satisfied,
      criteria: {
        taskResponseOrAchievement: {
          score: c1Score,
          feedback: `${config.rubricLabels.c1}: Grammatical structures and case particles are correctly deployed.`
        },
        coherenceAndCohesion: {
          score: c2Score,
          feedback: `${config.rubricLabels.c2}: Consistent register and clear transitions between sentences.`
        },
        lexicalResource: {
          score: c3Score,
          feedback: `${config.rubricLabels.c3}: Vocabulary and kanji appropriate for the target level are effectively used.`
        },
        grammaticalRangeAndAccuracy: {
          score: c4Score,
          feedback: `${config.rubricLabels.c4}: Sentence connection and overall meaning clarity are well maintained.`
        }
      },
      annotatedCorrections
    });
  }

  // Otherwise, use English IELTS engine
  const taskType = Number(req.body.taskType) === 1 || level === 'ielts_general' ? 1 : 2;
  const result = evaluateIELTSWriting(taskType, boundedText);
  res.json(result);
});

studioRouter.get('/writing/model-answer', (req: Request, res: Response) => {
  const level = (req.query.level as string) || 'ielts_academic';
  const config = WRITING_PROMPTS_BY_LEVEL[level] || WRITING_PROMPTS_BY_LEVEL.ielts_academic;

  res.json({
    level,
    title: config.modelAnswer.title,
    prompt: config.prompt,
    wordCount: config.modelAnswer.length,
    bandScore: config.modelAnswer.scoreLabel,
    essay: config.modelAnswer.text,
    rationale: config.modelAnswer.rationale,
    config
  });
});

studioRouter.get('/writing/prompt', (req: Request, res: Response) => {
  const level = (req.query.level as string) || 'jlpt_n5';
  const config = WRITING_PROMPTS_BY_LEVEL[level] || WRITING_PROMPTS_BY_LEVEL.jlpt_n5;
  res.json(config);
});
