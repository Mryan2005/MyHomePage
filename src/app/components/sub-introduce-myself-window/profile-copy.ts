import type {Locale} from '../../i18n';

interface ProfileCopy {
    avatar: string;
    kicker: string;
    title: string;
    paragraphs: string[];
    beforeName: string;
    afterName: string;
    introduction: string;
    openingQuote: string;
    greeting: string;
    skills: string;
    projects: string;
    portal: string;
    portalLabel: string;
    reference: string;
    beforeAuthor: string;
    author: string;
    afterAuthor: string;
}

export const profileCopy: Record<Locale, ProfileCopy> = {
    'zh-CN': {
        avatar: 'Mryan2005（夜桜閑客）的头像',
        kicker: '关于我',
        title: '曾经有一个人',
        paragraphs: [
            '曾经有一个人，自幼便对世间各种新奇事物抱有浓厚的兴趣。他似乎有一种不太寻常的习惯：当别人满足于知道一件事物如何使用时，他却总想弄明白它究竟是如何运作的。这种好奇心究竟为他带来了多少益处，尚且难以估量；但可以肯定的是，它使他在很长一段时间里，都不大愿意只做一个安分守己的使用者。',
            '这个人恰好成长于互联网迅速发展的时代。计算机、网络与程序设计逐渐进入他的生活，并最终成为他长期的兴趣。起初，他不过是对屏幕背后的世界感到好奇；后来，却渐渐养成了研究其运行原理的习惯。至于他究竟从何时开始由一个普通的计算机使用者变成了程序开发者，恐怕连他自己也很难指出一个确切的日子。',
            '进入大学后，他选择了人工智能作为自己的专业。在一般人看来，这是一门研究如何使机器表现出智能的学科；但在他眼中，人工智能所涉及的问题似乎远不止于此。他对于机器如何理解和生成语言抱有兴趣，同时也关心人类为什么需要语言，以及那些由语言承载的记忆、情感和故事，究竟是如何形成的。',
            '与许多专注于某一领域的学生不同，他似乎始终不愿在理工与人文之间划出一道明确的界限。一方面，他研究神经网络、语言模型和软件架构；另一方面，又热衷于人物塑造、世界观构建与故事创作。对于前者，他希望理解机器为什么能够生成文字；对于后者，他则试图弄清楚，为什么同样由文字构成的故事，有时竟能使人产生如此复杂的情感。',
            '这种兴趣上的交错，也使他的日常活动显得颇为繁杂。在大学期间，他参与过各种程序设计与软件开发项目，也尝试构建属于自己的人工智能产品。其中有些项目已经完成，有些则经历了多次修改，还有一些在不断增加新功能之后，逐渐变得与最初的设计大不相同。',
            '他对此似乎并不十分懊恼。与其说他热衷于完成某项既定的工作，不如说他更容易被工作过程中偶然出现的新问题所吸引。一个原本只需要解决的小问题，常常会引出另一项新的设计；而这项设计，又可能使整个项目多出若干原先并不存在的功能。至于这些不断增加的想法究竟何时才能全部实现，目前尚无确切答案。',
            '除了计算机和文学，他近来又培养出了一项颇为特别的兴趣：学习香港通行的粤语。',
            '这项爱好最初并没有什么宏大的目的，不过是偶然接触到一些富有地方特色的表达，随后便对其语音、词汇和日常使用方式产生了兴趣。他开始查阅资料、模仿发音，并尝试在平日的交流中使用几句粤语。至于他现在究竟能够熟练使用多少，恐怕还需要经过进一步的考察。',
            '然而，这种语言上的兴趣，似乎又与他对城市和未来生活的思考有着某种联系。他对于自己将来应当在何处生活，向来抱有一些个人的见解。比起单纯讨论某座城市能够提供多少机会，他似乎更关心一个人能否在自己真正喜欢的地方长期生活。上海与香港，便先后成为他人生规划中颇为重要的地名。',
            '他的朋友们也逐渐发现，这个人的谈话往往很难严格限定在某个领域。讨论程序设计时，他可能忽然谈起文学与人物性格；讨论故事创作时，又可能转而解释语言模型的工作机制。偶尔，他还会在谈话中夹杂几句粤语，使人不免怀疑，他究竟是在为人工智能研究作准备，还是已经开始设想自己未来在维多利亚港附近的生活。',
            '至于他的未来究竟如何，目前仍然难以断言。他可能成为一名研究者，也可能从事软件工程、产品设计，或者继续投入那些尚未完成的故事与人工智能项目。以他目前兴趣之广泛、计划之繁多而言，要准确预测其最终选择，恐怕不是一件容易的事。',
            '不过，这个人身上倒有一项相对稳定的特点：他不大满足于事物已经存在这一事实，而总希望进一步追问其存在的原因；他也不愿仅仅把技术看作提高效率的工具，而更愿意思考技术与人的关系。',
            '这种习惯究竟会使他有所成就，还是令他在过多的兴趣之间耗费精力，现在还不能轻易下结论。毕竟，他的人生尚处于相当早期的阶段，而那些他所热衷讨论的未来，也还远没有真正到来。',
        ],
        beforeName: '这个人的名字，叫作 ',
        afterName: '。',
        introduction: '当然，如果由他本人来作自我介绍，事情大概不会如此严肃。他多半会省去前面所有冗长的叙述，只留下这样一句话：',
        openingQuote: '「',
        greeting: '我叫 Mryan2005。」',
        skills: '以下是我的技能：',
        projects: '我的项目经历嘛，我单开了一个页面，感兴趣的话可以点进去看看。',
        portal: '传送门',
        portalLabel: '传送门，查看我的代表项目',
        reference: '或许你会觉得，这种“曾经有一个人”的写法有些熟悉。',
        beforeAuthor: '没错，它借鉴了',
        author: '《国富论》的作者 Adam Smith（亚当·斯密）',
        afterAuthor: '的生平介绍。',
    },
    'zh-TW': {
        avatar: 'Mryan2005（夜桜閑客）的頭像',
        kicker: '關於我',
        title: '曾經有一個人',
        paragraphs: [
            '曾經有一個人，自幼便對世間各種新奇事物抱有濃厚的興趣。他似乎有一種不太尋常的習慣：當別人滿足於知道一件事物如何使用時，他卻總想弄明白它究竟是如何運作的。這種好奇心究竟為他帶來了多少益處，尚且難以估量；但可以肯定的是，它使他在很長一段時間裡，都不大願意只做一個安分守己的使用者。',
            '這個人恰好成長於網際網路迅速發展的時代。電腦、網路與程式設計逐漸進入他的生活，並最終成為他長期的興趣。起初，他不過是對螢幕背後的世界感到好奇；後來，卻漸漸養成了研究其運作原理的習慣。至於他究竟從何時開始由一個普通的電腦使用者變成了程式開發者，恐怕連他自己也很難指出一個確切的日子。',
            '進入大學後，他選擇主修人工智慧。在一般人看來，這是一門研究如何使機器表現出智慧的學科；但在他眼中，人工智慧所涉及的問題似乎遠不止於此。他對於機器如何理解和生成語言抱有興趣，同時也關心人類為什麼需要語言，以及那些由語言承載的記憶、情感和故事，究竟是如何形成的。',
            '與許多專注於某一領域的學生不同，他似乎始終不願在理工與人文之間劃出一道明確的界限。一方面，他研究神經網路、語言模型和軟體架構；另一方面，又熱衷於人物塑造、建構世界觀與故事創作。對於前者，他希望理解機器為什麼能夠生成文字；對於後者，他則試圖弄清楚，為什麼同樣由文字構成的故事，有時竟能使人產生如此複雜的情感。',
            '這種興趣上的交錯，也使他的日常活動顯得頗為繁雜。在大學期間，他參與過各種程式設計與軟體開發專案，也嘗試打造自己的人工智慧產品。其中有些專案已經完成，有些則經歷了多次修改，還有一些在不斷增加新功能之後，逐漸變得與最初的設計大不相同。',
            '他對此似乎並不十分懊惱。與其說他熱衷於完成某項既定的工作，不如說他更容易被工作過程中偶然出現的新問題所吸引。一個原本只需要解決的小問題，常常會引出另一項新的設計；而這項設計，又可能使整個專案多出若干原先並不存在的功能。至於這些不斷增加的想法究竟何時才能全部實現，目前尚無確切答案。',
            '除了電腦和文學，他近來又培養出了一項頗為特別的興趣：學習香港通行的粵語。',
            '這項愛好最初並沒有什麼宏大的目的，不過是偶然接觸到一些富有地方特色的表達，隨後便對其語音、詞彙和日常使用方式產生了興趣。他開始查閱資料、模仿發音，並嘗試在平日的交流中使用幾句粵語。至於他現在究竟能夠熟練使用多少，恐怕還需要經過進一步的考察。',
            '然而，這種語言上的興趣，似乎又與他對城市和未來生活的思考有著某種關聯。他對於自己將來應當在何處生活，向來抱有一些個人的見解。比起單純討論某座城市能夠提供多少機會，他似乎更關心一個人能否在自己真正喜歡的地方長期生活。上海與香港，便先後成為他人生規劃中頗為重要的地名。',
            '他的朋友們也逐漸發現，這個人的談話往往很難嚴格限定在某個領域。討論程式設計時，他可能忽然談起文學與人物性格；討論故事創作時，又可能轉而解釋語言模型的工作機制。偶爾，他還會在談話中夾雜幾句粵語，使人不免懷疑，他究竟是在為人工智慧研究作準備，還是已經開始設想自己未來在維多利亞港附近的生活。',
            '至於他的未來究竟如何，目前仍然難以斷言。他可能成為一名研究者，也可能從事軟體工程、產品設計，或者繼續投入那些尚未完成的故事與人工智慧專案。以他目前興趣之廣泛、計畫之繁多而言，要準確預測其最終選擇，恐怕不是一件容易的事。',
            '不過，這個人身上倒有一項相對穩定的特點：他不大滿足於事物已經存在這一事實，而總希望進一步追問其存在的原因；他也不願僅僅把技術看作提高效率的工具，而更願意思考技術與人的關係。',
            '這種習慣究竟會使他有所成就，還是令他在過多的興趣之間耗費精力，現在還不能輕易下結論。畢竟，他的人生尚處於相當早期的階段，而那些他所熱衷討論的未來，也還遠沒有真正到來。',
        ],
        beforeName: '這個人的名字，叫作 ',
        afterName: '。',
        introduction: '當然，如果由他本人來作自我介紹，事情大概不會如此嚴肅。他多半會省去前面所有冗長的敘述，只留下這樣一句話：',
        openingQuote: '「',
        greeting: '我叫 Mryan2005。」',
        skills: '以下是我的技能：',
        projects: '至於我做過的專案嘛，我另外開了一頁，有興趣的話可以點進去看看。',
        portal: '傳送門',
        portalLabel: '傳送門，看看我的代表專案',
        reference: '或許你會覺得，這種「曾經有一個人」的寫法有些熟悉。',
        beforeAuthor: '沒錯，它借鑑了',
        author: '《國富論》的作者 Adam Smith（亞當・史密斯）',
        afterAuthor: '的生平介紹。',
    },
    en: {
        avatar: 'Avatar of Mryan2005 (夜桜閑客)',
        kicker: 'ABOUT ME',
        title: 'There Once Was a Man',
        paragraphs: [
            'There once was a man who, from an early age, took a keen interest in all manner of new and curious things. He had a slightly peculiar habit. Where others were content to know how to use a thing, he always wanted to know how it worked. How much good this curiosity has done him is difficult to say. What is certain is that for a very long time it kept him from settling quietly into the role of an ordinary user.',
            'He happened to grow up at a time when the internet was expanding rapidly. Computers, networks and programming gradually found their way into his life and proved to be lasting interests. At first he was simply curious about the world behind the screen. In time he made a habit of studying how it all worked. Even he would be hard pressed to name the day he went from using a computer to writing software for it.',
            'At university he chose to study artificial intelligence. Most people would describe it as the study of how to get machines to behave intelligently. To him, the subject seemed to raise a good many more questions. He was interested in how machines understand and generate language. He also wondered why people need language in the first place, and how the memories, feelings and stories it carries come into being.',
            'Unlike many students who devote themselves to a single field, he seemed reluctant to draw a firm line between the sciences and the humanities. He studied neural networks, language models and software architecture with much the same enthusiasm he brought to creating characters, building worlds and writing stories. In one pursuit he hoped to understand how a machine could produce words. In the other he wanted to know how a story made of those very same words could stir such complicated feelings in a reader.',
            'With so many interests crossing paths, his days tended to be rather full. At university he took part in a variety of programming and software development projects and tried his hand at building AI products of his own. Some projects he finished. Others went through revision after revision. A few acquired so many new features that they eventually bore little resemblance to the original design.',
            'This seems to have caused him remarkably little distress. The prospect of finishing a job seldom holds quite the same appeal for him as a new puzzle he happens upon along the way. One small problem in need of a fix often leads to a new design, which in turn may add several features nobody had thought of at the outset. When he will find the time to put this growing collection of ideas into practice remains an open question.',
            'To computers and literature he has lately added a rather particular interest of his own. He is learning Cantonese as it is spoken in Hong Kong.',
            'He had no grand ambition in mind when he began. He happened upon a few expressions with a distinctly local flavour and soon took an interest in the sounds of the language, its vocabulary and the way people use it every day. He began looking things up, imitating the pronunciation and trying out a phrase or two in conversation. Just how much Cantonese he can now speak with ease is a matter for further investigation.',
            'His interest in the language seems to have something to do with his thoughts on cities and the life he hopes to lead. He has always had ideas of his own about where to live. The number of opportunities a city offers seems to interest him less than the question of whether a person can make a lasting home in a place they genuinely love. First Shanghai, then Hong Kong, came to figure prominently in his plans.',
            'His friends have gradually discovered how hard it is to keep a conversation with him on any one subject. In the middle of a discussion about programming he may suddenly bring up literature and the personalities of fictional characters. A chat about writing stories may turn into an explanation of how language models work. Now and then he slips in a little Cantonese, leaving one to wonder whether he is preparing for a career in AI research or already picturing his future life by Victoria Harbour.',
            'What will become of him is still hard to say. He may take up research, go into software engineering or product design, or carry on with his unfinished stories and AI projects. Given the breadth of his interests and the sheer number of his plans, anyone attempting to predict his eventual choice has a difficult job ahead.',
            'One trait, at least, has been fairly constant. He is seldom content to take the existence of something for granted. He wants to know why it exists. He sees more to technology than getting things done faster. What interests him most is the relationship between people and the technologies they use.',
            'Whether this habit will help him make something of himself or simply leave him spreading his energies too thin is a question best left for another day. He is, after all, still quite young, and the futures he so enjoys discussing are a long way off.',
        ],
        beforeName: 'His name is ',
        afterName: '.',
        introduction: 'Of course, if you asked him to introduce himself, he would probably take the whole business far less seriously. He would most likely skip all of the above and say something like this.',
        openingQuote: '“',
        greeting: ' I’m Mryan2005.”',
        skills: 'Here’s what I work with.',
        projects: 'As for my projects, I gave them a page of their own. Have a look if you’re curious!',
        portal: 'Project portal',
        portalLabel: 'Project portal, see my featured projects',
        reference: 'Does that “There once was a man” opening sound familiar?',
        beforeAuthor: 'You guessed it. I borrowed the idea from a biographical sketch of ',
        author: 'Adam Smith, author of The Wealth of Nations',
        afterAuthor: '.',
    },
    ja: {
        avatar: 'Mryan2005（夜桜閑客）のアバター',
        kicker: '自己紹介',
        title: '昔、ある男がいた',
        paragraphs: [
            '昔、あるところに一人の男がいた。幼い頃から、世の中の目新しいものには何にでも興味を示す子だった。少々変わった癖があって、ほかの人が使い方を覚えて満足する頃に、彼は決まって、いったいどんな仕組みで動いているのかを知りたがった。この好奇心が彼にどれほどの恩恵をもたらしたかは、にわかには測りがたい。ただ一つ確かなのは、そのおかげで彼が長いこと、おとなしく一介の利用者に収まる気になれなかったということである。',
            '彼が育ったのは、折しもインターネットが急速に普及した時代だった。コンピューターやネットワーク、プログラミングが少しずつ暮らしに入り込み、彼の関心を長く引きつけることになった。初めのうちはただ画面の向こうの世界が気になっていただけだが、そのうちに仕組みを調べるのが習慣になった。ごく普通のコンピューターユーザーだった彼が、いつからプログラムを書く側に回ったのか。何年何月何日と答えるのは、当人にも難しいだろう。',
            '大学に入ると、彼は人工知能を専攻した。一般には、機械に知的な振る舞いをさせる方法を研究する学問とされている。ところが彼の目には、そこからずいぶん多くの問いが広がって見えたらしい。機械はどうやって言葉を理解し、紡ぎ出すのか。そもそも人間はなぜ言葉を必要とするのか。そして言葉が運ぶ記憶や感情や物語は、いったいどうやって生まれるのか。',
            '一つの分野に打ち込む学生が多いなか、彼はどうしても理系と文系の間にはっきり線を引く気になれなかったようだ。ニューラルネットワークや言語モデル、ソフトウェアアーキテクチャを研究する一方で、登場人物を練り上げ、架空の世界を築き、物語を書くことにも夢中だった。前者では、なぜ機械に文章が書けるのかを知りたい。後者では、同じ文字の集まりであるはずの物語が、なぜ時にこれほど複雑な感情を人の心に呼び起こすのかを突き止めたいのだった。',
            'こうして興味の先があちこちで交差するものだから、日々の暮らしもなかなかに忙しい。大学ではさまざまなプログラミングやソフトウェア開発のプロジェクトに参加し、自分でもAIを使った製品づくりに挑んだ。すでに完成したものもあれば、幾度となく手直しを重ねたものもある。新しい機能を次々と加えるうちに、当初の設計とは似ても似つかぬものになった例もある。',
            '本人はといえば、さほど気に病んでいる様子もない。決めておいた仕事を終えることよりも、途中で偶然出くわした新しい問題のほうに、つい心を引かれてしまうらしい。ちょっとした問題を一つ片づけるはずが、新たな設計を思いつき、そこからまた、当初は予定になかった機能がいくつも増える。増え続けるアイデアがいつになったらすべて形になるのかは、目下のところ不明である。',
            'コンピューターと文学に加え、近頃はまた一つ、ちょっと変わった趣味ができた。香港で話されている広東語を学ぶことである。',
            '初めから何か大きな志があったわけではない。たまたま土地柄のよく表れた言い回しをいくつか耳にして、音の響きや語彙、日常での使い方に興味を持った。あれこれ資料を調べ、発音をまね、普段の会話でも一言二言、広東語を使ってみるようになった。さて、今ではどのくらい自在に話せるようになったのか。この点については、もう少し調査が必要であろう。',
            'もっとも、この言葉への関心は、街や将来の暮らしについて彼が思いを巡らせていることとも、どこかでつながっているらしい。将来どこで暮らすかについては、かねてから彼なりの考えがある。その街にどれだけのチャンスがあるかよりも、心から好きだと思える場所に長く住み続けられるかどうかのほうが気になるようだ。こうして、まず上海が、次いで香港が、彼の人生設計のなかで大切な地名になった。',
            '友人たちも次第に、彼との会話を一つの話題にとどめておくのがいかに難しいかに気づき始めた。プログラミングの話をしていたかと思うと、ふいに文学や登場人物の性格を語り出す。物語の書き方を話していたはずが、いつの間にか言語モデルの仕組みを解説している。時折そこに広東語まで交じると、彼は人工知能の研究に向けて準備をしているのか、それともすでにビクトリア・ハーバーのほとりで暮らす自分を思い描いているのか、どうにも気になってくる。',
            'この先、彼がどうなるのかは、まだ何とも言えない。研究者になるかもしれないし、ソフトウェア工学やプロダクトデザインの道に進むかもしれない。書きかけの物語や未完成のAIプロジェクトに、引き続き打ち込むことも考えられる。これほど興味の幅が広く、計画もいくつもあるとあっては、最終的に何を選ぶかを言い当てるのは容易ではなかろう。',
            'ただ、彼にも一つ、昔からあまり変わらないところがある。何かがそこにあるという事実だけではなかなか満足せず、どうしてそれがあるのかと、もう一歩踏み込んで尋ねたがる。技術についても、効率を上げるための道具とだけ捉えるのは物足りないらしく、人と技術の関わりについて考えるほうを好む。',
            'この癖のおかげで彼が何かを成し遂げるのか、それともあまりに多くのことに気を取られて力を使い果たしてしまうのか。今ここで結論を出すのは、いささか早計であろう。何しろ彼の人生はまだ始まったばかりで、彼があれほど楽しげに語るいくつもの未来は、まだずっと先のことなのだから。',
        ],
        beforeName: 'この男の名を、',
        afterName: 'という。',
        introduction: 'もちろん、本人に自己紹介を任せたら、こんなに堅苦しい話にはならないだろう。おそらく、ここまでの長話はすっかり省いて、こう一言。',
        openingQuote: '「',
        greeting: 'Mryan2005です。」',
        skills: '僕の得意分野はこちら。',
        projects: 'これまでに手がけたプロジェクトは、別のページにまとめておいたよ。よかったら、のぞいてみてね。',
        portal: 'プロジェクトへのワープゲート',
        portalLabel: 'プロジェクトへのワープゲート、代表作を見る',
        reference: '「昔、あるところに一人の男がいた」という書き出し、どこかで読んだ覚えがあるかもしれません。',
        beforeAuthor: 'そう、実は',
        author: '『国富論』の著者、アダム・スミス（Adam Smith）',
        afterAuthor: 'の生涯を紹介する文章をお手本にしました。',
    },
};
