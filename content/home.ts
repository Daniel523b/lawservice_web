/**
 * Home page copy. Arabic is the legacy text (index.html), lightly corrected for
 * typos and with PDF presentation-form glyphs normalised. English is a
 * translation. Stats counters and testimonials from the legacy page are
 * intentionally omitted until verified (see AUDIT_REPORT.md §3.2).
 */
import type { Locale } from '@/lib/i18n';

export interface HomeContent {
  hero: { eyebrow: string; title: string; lead: string; highlights: string[] };
  intro: { title: string; paragraphs: string[] };
  categories: { title: string; anchor: 'business' | 'disputes' | 'individuals' }[];
  servicesTitle: string;
  about: { title: string; lead: string; sections: { heading?: string; text: string }[] };
  faq: { title: string; items: { q: string; a: string }[] };
  values: { title: string; lead: string; text: string };
  articlesTitle: string;
  newsTitle: string;
  seo: { title: string; description: string };
}

const ar: HomeContent = {
  hero: {
    eyebrow: 'جاسم الحمادي للمحاماة والاستشارات القانونية',
    title: 'مكتب محاماة في دبي بخبرة واسعة في مختلف المجالات القانونية',
    lead: 'قضايا مدنية وتجارية وعمالية وعقارية بإشراف فريق قانوني متخصص. نلتزم بحماية حقوقك وفق القوانين الإماراتية وبأعلى معايير الاحتراف.',
    highlights: ['خبرة قانونية في دبي والإمارات', 'حلول قانونية متكاملة للشركات والأفراد', 'تمثيل أمام المحاكم والجهات المختصة'],
  },
  intro: {
    title: 'خبرة قانونية متخصصة لخدمة عملائنا',
    paragraphs: [
      'يعد مكتب جاسم الحمادي للمحاماة والاستشارات القانونية من المكاتب الرائدة في تقديم الخدمات القانونية المتكاملة في دولة الإمارات العربية المتحدة. نحن نمثل عملاءنا في مختلف مجالات القانون، بما في ذلك القضايا الجنائية، والقانون التجاري وقانون الشركات، وقضايا العمل، وقضايا الأحوال الشخصية، ومطالبات التأمين، وقضايا الأخطاء الطبية، بالإضافة إلى التحكيم ووسائل حل النزاعات البديلة.',
      'سواء كنت تبحث عن محامٍ لحل نزاع عقاري، أو تحتاج إلى استشارة قانونية في قضايا الشركات، فإن فريقنا القانوني مستعد لتقديم الدعم والمشورة القانونية المناسبة بأعلى درجات الاحترافية.',
    ],
  },
  categories: [
    { title: 'الشركات والأعمال', anchor: 'business' },
    { title: 'البنوك وشركات التأمين', anchor: 'disputes' },
    { title: 'الأفراد والأسر', anchor: 'individuals' },
  ],
  servicesTitle: 'خدماتنا القانونية',
  about: {
    title: 'جاسم الحمادي للمحاماة والاستشارات القانونية',
    lead: 'كما يعد مكتبنا من مكاتب المحاماة التي تقدم خدماتها في مختلف إمارات الدولة، مما يمنحنا خبرة واسعة في التعامل مع الأنظمة القانونية المحلية والاتحادية.',
    sections: [
      {
        heading: 'خبرة قانونية متخصصة لخدمة عملائنا',
        text: 'بفضل وجود محامين محليين في دبي وأبوظبي، نضمن لعملائنا التواصل الفعال وتقديم المشورة القانونية بوضوح واحترافية. نحن نحرص دائماً على أن يتولى كل قضية محامٍ يتمتع بالخبرة القانونية المناسبة في مجالها، لضمان تحقيق أفضل النتائج الممكنة لعملائنا. وقد قمنا بتطوير أنظمة متقدمة للتواصل وإدارة القضايا، بما يضمن سرعة الاستجابة وتقديم استشارات قانونية دقيقة وحلول فعالة في الوقت المناسب.',
      },
      {
        heading: 'فريق قانوني متميز',
        text: 'يضم مكتب جاسم الحمادي للمحاماة فريقاً من المحامين والمستشارين القانونيين ذوي الخبرة الواسعة والمعرفة العميقة بالقوانين والأنظمة المعمول بها في دولة الإمارات العربية المتحدة. وتغطي خدماتنا القانونية مختلف المجالات، بما يضمن تلبية احتياجات عملائنا المتنوعة، سواء كانوا أفراداً أو شركات. كما يعمل فريقنا القانوني في مختلف إمارات الدولة، بما في ذلك أبوظبي ودبي وغيرها، ويملك القدرة على تمثيل العملاء بكفاءة عالية أمام الجهات القضائية المختصة.',
      },
      {
        heading: 'التزامنا تجاه عملائنا',
        text: 'نحن في مكتب جاسم الحمادي نفخر بثقة عملائنا، ونلتزم بتقديم الدعم القانوني اللازم لهم مهما كانت طبيعة أو تعقيد القضية. حتى في حال عدم إلمام العميل بالقوانين المحلية، يحرص فريقنا القانوني على توضيح الإجراءات القانونية وتقديم التوجيه اللازم لمساعدته على فهم وضعه القانوني واتخاذ القرار الصحيح.',
      },
      {
        heading: 'نحو التميز القانوني',
        text: 'في مكتبنا، نؤمن بأن الاستشارات القانونية ليست مجرد خدمة، بل شراكة استراتيجية نحو النجاح والريادة. وبخبرة تمتد لأكثر من 20 عاماً، نقدم حلولاً قانونية مبتكرة تحمي مصالح عملائنا وتدعم طموحاتهم. ويضم فريقنا نخبة من المتخصصين الذين يجمعون بين الخبرة القانونية والتفكير الاستراتيجي، كما نعتمد أحدث التقنيات ونظم المعلومات القانونية لتقديم استشارات دقيقة وآمنة ومتطورة. نحن لا نكتفي بالتعامل مع الحاضر، بل نستعد للمستقبل، ونسعى دائماً لأن نكون في طليعة المؤسسات القانونية الداعمة لمسيرة التنمية ورؤية دولة الإمارات العربية المتحدة. اعلم لكي تسلم… لأن في القانون حياة.',
      },
    ],
  },
  faq: {
    title: 'الأسئلة الشائعة',
    items: [
      {
        q: 'من هم الممثلون القانونيون؟',
        a: 'الممثل القانوني هو من يُعرف بالمحامي. المحامون أشخاص مرخصون للتعامل مع الأمور القانونية ومعالجتها، ويتخصصون في مجال واحد أو أكثر، ولديهم دراية بتطبيق القواعد القانونية لحل مشكلات العملاء بطريقة عملية. ولا يصبح الشخص محامياً بسهولة؛ إذ يتطلب ذلك سنوات من الدراسة، ثم الحصول على ترخيص من الجهة المختصة واجتياز متطلباتها.',
      },
      {
        q: 'ما دور المستشارين والمحامين في دبي؟',
        a: 'يمكن للمحامين أن يمثلوا الأشخاص أو ينصحوهم بشأن أوضاعهم القانونية، فهم مدافعون ومستشارون لمن يحتاجون إلى متخصصين في مجالات معينة من القانون. وعند تقديم المشورة، يحرص المحامي على أن يعرف العميل حقوقه والالتزامات المطلوبة منه، مع الالتزام بأحكام القانون في جميع الأحوال. وفي دولة الإمارات العربية المتحدة، يوجد محامون في دبي للاهتمام بموقفك والتأكد من أنك على علم بما تحتاج إلى معرفته والقيام به.',
      },
      {
        q: 'لماذا تحتاج إلى محامٍ في دبي؟',
        a: 'القانون في أبسط تعريفاته مجموعة من القواعد التي تضعها الدولة لتنظيم شؤون أفرادها ومؤسساتها. ومع ذلك تنشأ الخلافات والنزاعات، والتعامل معها قد يكون مرهقاً ويستغرق وقتاً طويلاً، ولهذا يلجأ الأفراد والشركات إلى محامين متخصصين في دبي.',
      },
      {
        q: 'كيف تختار مكتب المحاماة المناسب في دبي؟',
        a: 'هناك عدد كبير من مكاتب المحاماة في دبي التي يمكن أن تخدمك وفقاً لاحتياجاتك القانونية، ومكتب جاسم الحمادي واحد منها. نقدم منذ أكثر من 10 سنوات خدمات التقاضي والاستشارات القانونية، وفريقنا على دراية بقوانين دولة الإمارات العربية المتحدة.',
      },
    ],
  },
  values: {
    title: 'شريكك الموثوق في عالم الحقوق',
    lead: 'نؤمن في مكتب جاسم الحمادي بأن المحاماة ليست مجرد مهنة، بل مسؤولية وأمانة لحماية الحقوق القانونية والدفاع عن الحريات.',
    text: 'نسعى دائماً لتحقيق التميز في الأداء والنتائج، وتقديم تجربة قانونية ترتقي إلى مستوى ثقة عملائنا في مختلف المسائل القانونية.',
  },
  articlesTitle: 'المقالات القانونية',
  newsTitle: 'الأخبار',
  seo: {
    title: 'جاسم الحمادي للمحاماة والاستشارات القانونية - محامي في دبي',
    description: 'مكتب جاسم الحمادي للمحاماة في دبي، شريكك الموثوق في عالم الحقوق. استشارات قانونية، شركات، أحوال شخصية، قضايا جزائية، وتحصيل ديون.',
  },
};

const en: HomeContent = {
  hero: {
    eyebrow: 'Jasem Alhammadi Advocates & Legal Consultants',
    title: 'A Dubai law firm with broad experience across the fields of law',
    lead: 'Civil, commercial, labour and real estate matters handled by a specialised legal team. We are committed to protecting your rights under UAE law and to the highest professional standards.',
    highlights: ['Legal experience in Dubai and across the UAE', 'Comprehensive legal solutions for companies and individuals', 'Representation before the courts and competent authorities'],
  },
  intro: {
    title: 'Specialised legal expertise in the service of our clients',
    paragraphs: [
      'Jasem Alhammadi Advocates & Legal Consultants is a leading provider of comprehensive legal services in the United Arab Emirates. We represent clients across many areas of law, including criminal matters, commercial and corporate law, employment, personal status, insurance claims and medical malpractice, as well as arbitration and alternative dispute resolution.',
      'Whether you need a lawyer to resolve a property dispute or legal advice on a corporate matter, our legal team is ready to provide the right support and advice with the highest degree of professionalism.',
    ],
  },
  categories: [
    { title: 'Companies & Business', anchor: 'business' },
    { title: 'Banks & Insurance Companies', anchor: 'disputes' },
    { title: 'Individuals & Families', anchor: 'individuals' },
  ],
  servicesTitle: 'Our legal services',
  about: {
    title: 'Jasem Alhammadi Advocates & Legal Consultants',
    lead: 'Our firm serves clients across the emirates of the UAE, giving us broad experience of both local and federal legal systems.',
    sections: [
      {
        heading: 'Specialised legal expertise',
        text: 'With local lawyers in Dubai and Abu Dhabi, we ensure clear, effective and professional communication with our clients. Each case is handled by a lawyer with the right expertise in its field, so that we can achieve the best possible outcome. We have also developed advanced communication and case-management systems that allow us to respond quickly and provide accurate advice and effective solutions on time.',
      },
      {
        heading: 'An outstanding legal team',
        text: 'Our team of lawyers and legal consultants combines broad experience with in-depth knowledge of the laws and regulations in force in the United Arab Emirates. Our services cover a wide range of fields, meeting the varied needs of individuals and companies alike. The team works across the emirates, including Abu Dhabi and Dubai, and is able to represent clients effectively before the competent judicial authorities.',
      },
      {
        heading: 'Our commitment to clients',
        text: 'We take pride in our clients’ trust and are committed to providing the legal support they need, whatever the nature or complexity of the case. Where a client is not familiar with local law, our team explains the legal procedures and provides the guidance needed to understand their position and make the right decision.',
      },
      {
        heading: 'Towards legal excellence',
        text: 'We believe legal advice is not merely a service but a strategic partnership for success. With more than 20 years of experience, we provide innovative legal solutions that protect our clients’ interests and support their ambitions. Our specialists combine legal expertise with strategic thinking, and we use modern technology and legal information systems to deliver accurate, secure and up-to-date advice. We prepare not only for the present but for the future, and strive to be at the forefront of legal institutions supporting the development and vision of the United Arab Emirates. Know the law and stay safe — because in law there is life.',
      },
    ],
  },
  faq: {
    title: 'Frequently asked questions',
    items: [
      {
        q: 'Who are legal representatives?',
        a: 'A legal representative is commonly known as a lawyer. Lawyers are licensed to handle legal matters and specialise in one or more fields, applying legal rules to solve their clients’ problems in a practical way. Becoming a lawyer takes years of study, followed by obtaining a licence from the competent authority and meeting its requirements.',
      },
      {
        q: 'What do legal consultants and lawyers in Dubai do?',
        a: 'Lawyers can represent or advise people on their legal situation, acting as advocates and advisers for those who need a specialist in a particular area of law. When advising, a lawyer makes sure the client understands their rights and obligations, always within the law. In the UAE, there are lawyers in Dubai who can look after your situation and make sure you know what you need to know and do.',
      },
      {
        q: 'Why might you need a lawyer in Dubai?',
        a: 'In simple terms, the law is a set of rules a state lays down to govern its people and institutions. Even so, disputes arise, and dealing with them can be stressful and time-consuming — which is why individuals and companies turn to specialised lawyers in Dubai.',
      },
      {
        q: 'How do you choose the right law firm in Dubai?',
        a: 'Many law firms in Dubai can serve you according to your legal needs, and Jasem Alhammadi is one of them. For more than 10 years we have provided litigation services and legal advice, and our team is familiar with the laws of the United Arab Emirates.',
      },
    ],
  },
  values: {
    title: 'Your trusted partner in protecting your rights',
    lead: 'We believe that practising law is not merely a profession but a responsibility and a trust: to protect legal rights and defend freedoms.',
    text: 'We always strive for excellence in our work and results, and to deliver a legal experience worthy of our clients’ trust in every matter.',
  },
  articlesTitle: 'Legal articles',
  newsTitle: 'News',
  seo: {
    title: 'Jasem Alhammadi Advocates & Legal Consultants – Lawyers in Dubai',
    description: 'Dubai law firm Jasem Alhammadi Advocates & Legal Consultants: corporate, family, criminal, real estate and debt-collection advice and representation in the UAE.',
  },
};

export const homeContent: Record<Locale, HomeContent> = { ar, en };
