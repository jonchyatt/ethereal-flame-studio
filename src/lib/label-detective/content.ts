/**
 * Label Detective cases.
 * Every fact is from the Thorne product-page extract checked 2026-12-07
 * (Dose Card v3). Do not add claims from memory. Notes cite SOURCE.
 */

export const SOURCE = 'Source: Thorne product page';

export const THORNE_URL = 'https://www.thorne.com/u/PR2666498';
export const THORNE_CODE = 'PR2666498';

export const AFFILIATE_DISCLOSURE =
  'Ad / affiliate link. If you buy through this link, What Am I Appreciating Now may earn a commission from Thorne at no extra cost to you.';

export interface Choice {
  id: string;
  label: string;
  match: boolean;
  /** Handwritten reaction. One or two short sentences. */
  lead: string;
}

export interface Question {
  id: string;
  prompt: string;
  choices: Choice[];
  /** Sourced fact shown either way, so a miss still teaches the line. */
  fact: string;
}

export interface LabelRow {
  name: string;
  amount: string;
}

export interface CaseFile {
  id: string;
  fileNo: string;
  title: string;
  deck: string;
  servingSize: string;
  servings: string;
  rows: LabelRow[];
  /** Present only when the extract names an other-ingredients line. */
  other?: string;
  notes: string[];
  warning?: { title: string; body: string };
  testing: string;
  directions: string;
  questions: Question[];
}

const NSF =
  'NSF Certified for Sport. Every batch is tested for label claims and nearly 300 banned substances.';

export const CASES: readonly CaseFile[] = [
  {
    id: 'magnesium',
    fileNo: '01',
    title: 'Magnesium Bisglycinate',
    deck: 'Powder. One scoop is the serving.',
    servingSize: '1 scoop',
    servings: '60',
    rows: [{ name: 'Magnesium (as Magnesium Bisglycinate)', amount: '200 mg' }],
    other: 'Citric acid, monk fruit concentrate',
    notes: [
      'Thorne: decreased laxative effect compared with other magnesium forms.',
    ],
    warning: {
      title: 'Label warning',
      body: 'Gas, bloating, or diarrhea may occur in some people. If pregnant, consult your health-care practitioner.',
    },
    testing: `${NSF} Thorne also checks identity, purity, and potency, and screens for heavy metals, pesticides, and microbes.`,
    directions: '1 scoop in at least 8 oz of water. Juice, or another powdered supplement, also works.',
    questions: [
      {
        id: 'form',
        prompt: 'Which form of magnesium is named on this label?',
        choices: [
          { id: 'oxide', label: 'Magnesium oxide', match: false, lead: 'Oxide is not on this panel.' },
          { id: 'bis', label: 'Magnesium bisglycinate', match: true, lead: 'It is the word in the parentheses.' },
          { id: 'citrate', label: 'Magnesium citrate', match: false, lead: 'Citrate is not on this panel.' },
        ],
        fact: 'The line reads “Magnesium (as Magnesium Bisglycinate),” 200 mg in one scoop. Thorne says bisglycinate and glycinate are the same compound: “bis” means two glycine molecules. In Thorne’s words: “Bottom line: They\'re the same thing.”',
      },
      {
        id: 'amount',
        prompt: 'How much magnesium is in one serving?',
        choices: [
          { id: 'sixty', label: '60 mg', match: false, lead: '60 is servings in the container, not milligrams.' },
          { id: 'two', label: '200 mg', match: true, lead: '200 mg is the amount beside the nutrient.' },
          { id: 'rdi', label: '420 mg', match: false, lead: '420 mg is not the scoop. It shows up as a different number on the page.' },
        ],
        fact: 'One scoop is 200 mg of magnesium. Thorne’s page also gives an FDA Recommended Daily Intake of 420 mg, and says magnesium is involved in 600+ enzymatic reactions. Thorne says as many as 75% of U.S. adults do not meet that intake, citing WHO statistics. Those lines are about magnesium in general, not a claim about this product.',
      },
      {
        id: 'other',
        prompt: 'Besides magnesium, what does this label list?',
        choices: [
          { id: 'none', label: 'No other ingredients', match: false, lead: 'There is an other-ingredients line. It is short.' },
          { id: 'monk', label: 'Citric acid and monk fruit concentrate', match: true, lead: 'That is the whole other-ingredients line.' },
          { id: 'sugar', label: 'Sugar and stevia', match: false, lead: 'Sugar and stevia are not on this label.' },
        ],
        fact: 'Other ingredients: citric acid, monk fruit concentrate. Thorne describes a decreased laxative effect compared with other magnesium forms, and warns that gas, bloating, or diarrhea may occur in some people. If pregnant, consult your health-care practitioner.',
      },
    ],
  },
  {
    id: 'creatine',
    fileNo: '02',
    title: 'Creatine',
    deck: 'One ingredient on the panel.',
    servingSize: '1 scoop',
    servings: '90',
    rows: [{ name: 'Creatine Monohydrate (micronized)', amount: '5 g' }],
    other: 'None shown',
    notes: ['Thorne describes it as colorless, with no odor, enhanced solubility, and easy to mix.'],
    testing: `${NSF} Thorne also lists a 180-scoop size.`,
    directions: '1 scoop in at least 8 oz of water, juice, or a preferred beverage. Thorne’s timing note: 30–90 minutes before or after exercise.',
    questions: [
      {
        id: 'form',
        prompt: 'What form of creatine is on this label?',
        choices: [
          { id: 'hcl', label: 'Creatine hydrochloride', match: false, lead: 'Hydrochloride is not the form printed here.' },
          { id: 'mono', label: 'Micronized creatine monohydrate', match: true, lead: 'Monohydrate, and the label says micronized.' },
          { id: 'ester', label: 'Creatine ethyl ester', match: false, lead: 'Ethyl ester is not on this panel.' },
        ],
        fact: 'The only ingredient listed is creatine monohydrate, 5 g, in a micronized form. No other ingredients are shown. Thorne describes it as colorless, with no odor, enhanced solubility, and easy to mix. Thorne describes creatine as an amino acid found mostly in muscle and also in the brain, and names meats, eggs, and fish as food sources.',
      },
      {
        id: 'grams',
        prompt: 'How many grams of creatine are in one scoop?',
        choices: [
          { id: 'load', label: '20 g', match: false, lead: '20 g is not on this label.' },
          { id: 'five', label: '5 g', match: true, lead: '5 g. One scoop.' },
          { id: 'ninety', label: '90 g', match: false, lead: '90 is servings per container, not grams in the scoop.' },
        ],
        fact: 'One scoop is 5 g. Thorne’s FAQ says daily use at 5 g is effective for most people. Some people choose a short loading phase; Thorne says it is not required. The 90 on the label is servings per container (a 180-scoop size is also listed).',
      },
    ],
  },
  {
    id: 'd3',
    fileNo: '03',
    title: 'Vitamin D + K2',
    deck: 'One capsule. Two vitamins, two forms.',
    servingSize: '1 capsule',
    servings: '60',
    rows: [
      { name: 'Vitamin D (as Cholecalciferol) (D3)', amount: '125 mcg' },
      { name: 'Same D3 amount, as Thorne writes it', amount: '5,000 IU' },
      { name: 'Vitamin K2 (as Menaquinone-7) (MK-7)', amount: '180 mcg' },
    ],
    notes: [
      'Thorne says this D3 form (cholecalciferol) is better absorbed than the D2 form.',
      'Thorne says MK-7 stays in the body longer, at smaller doses, than other forms.',
    ],
    warning: {
      title: 'Vitamin K warning',
      body: 'Avoid concurrent use with anticoagulant drugs such as Coumadin. If pregnant, consult your health-care provider.',
    },
    testing: NSF,
    directions: '1 capsule daily.',
    questions: [
      {
        id: 'forms',
        prompt: 'Which forms are named in the parentheses?',
        choices: [
          { id: 'd2', label: 'Vitamin D2 and vitamin K1', match: false, lead: 'D2 and K1 are not the names in the parentheses.' },
          { id: 'mk7', label: 'D3 (cholecalciferol) and K2 as MK-7', match: true, lead: 'Cholecalciferol, and menaquinone-7.' },
          { id: 'mk4', label: 'D3 (cholecalciferol) and K2 as MK-4', match: false, lead: 'This label says MK-7, not MK-4.' },
        ],
        fact: 'Vitamin D is listed as cholecalciferol (D3). Thorne says this form is better absorbed than the D2 form. Vitamin K is listed as menaquinone-7 (MK-7). Thorne says MK-7 stays in the body longer, at smaller doses, than other forms.',
      },
      {
        id: 'dose',
        prompt: 'How much vitamin D is in one capsule?',
        choices: [
          { id: 'k2', label: '180 mcg', match: false, lead: '180 mcg is the vitamin K2 line, not the vitamin D.' },
          { id: 'd3', label: '125 mcg, also written as 5,000 IU', match: true, lead: '125 mcg of D3. Thorne also writes that as 5,000 IU.' },
          { id: 'servings', label: '60 mcg', match: false, lead: '60 is how many capsules are in the bottle.' },
        ],
        fact: 'One capsule has 125 mcg of vitamin D as D3. Thorne’s text writes that same amount as 5,000 IU. The 180 mcg line is vitamin K2 (MK-7). 60 is servings per container.',
      },
      {
        id: 'warn',
        prompt: 'What warning is printed on this label?',
        choices: [
          { id: 'none', label: 'No warning is printed', match: false, lead: 'There is a warning under the facts panel. It names a drug.' },
          { id: 'coumadin', label: 'Avoid concurrent use with anticoagulant drugs such as Coumadin', match: true, lead: 'That is the vitamin K line, word for word.' },
          { id: 'iron', label: 'Keep out of reach of children under six', match: false, lead: 'That warning belongs to iron products, not this capsule.' },
        ],
        fact: 'Vitamin K warning, as printed: avoid concurrent use with anticoagulant drugs such as Coumadin. If pregnant, consult your health-care provider. Directions: 1 capsule daily.',
      },
    ],
  },
  {
    id: 'zinc',
    fileNo: '04',
    title: 'Zinc Picolinate',
    deck: 'One capsule. The form is in the parentheses.',
    servingSize: '1 capsule',
    servings: '60',
    rows: [{ name: 'Zinc (Picolinate)', amount: '30 mg' }],
    notes: [
      'Also sold as a 15 mg dose.',
      'Zinc can inhibit absorption of copper. Long-term zinc use should include copper, at a 15:1 zinc-to-copper ratio.',
    ],
    testing: NSF,
    directions: '1 capsule daily.',
    questions: [
      {
        id: 'serving',
        prompt: 'What is one serving on this zinc label?',
        choices: [
          { id: 'fifteen', label: '15 mg', match: false, lead: '15 mg is a different dose Thorne also sells, not this capsule.' },
          { id: 'thirty', label: '30 mg as zinc picolinate, in 1 capsule', match: true, lead: 'One capsule. 30 mg. The form is picolinate.' },
          { id: 'sixty', label: '60 mg', match: false, lead: '60 is servings per container, not milligrams in the capsule.' },
        ],
        fact: 'Serving size is 1 capsule, and that capsule is 30 mg of zinc as picolinate. Thorne also sells a 15 mg dose. Picolinate means zinc bound to picolinic acid, which comes from tryptophan. Thorne notes a longer history of use, cites clinical studies finding better absorption than citrate and gluconate, and also notes that zinc bisglycinate has data showing better absorption than picolinate.',
      },
      {
        id: 'copper',
        prompt: 'What interaction is printed on this label?',
        choices: [
          { id: 'c', label: 'It blocks vitamin C', match: false, lead: 'Vitamin C is not the interaction on this page.' },
          { id: 'copper', label: 'Zinc can inhibit absorption of copper', match: true, lead: 'Copper. That is the interaction Thorne prints.' },
          { id: 'none', label: 'No interaction is printed', match: false, lead: 'Look at the note under the milligrams. Copper is named.' },
        ],
        fact: 'Thorne prints that zinc can inhibit absorption of copper, and that long-term zinc use should include copper at a 15:1 zinc-to-copper ratio. Directions: 1 capsule daily.',
      },
    ],
  },
  {
    id: 'theanine',
    fileNo: '05',
    title: 'L-Theanine',
    deck: 'One capsule. Read the testing line carefully.',
    servingSize: '1 capsule',
    servings: '90',
    rows: [{ name: 'L-Theanine (Suntheanine)', amount: '200 mg' }],
    notes: [
      'L-theanine is a non-proteinogenic amino acid found almost exclusively in the tea plant (Camellia sinensis).',
      'Thorne’s FAQ: it can be taken with caffeine. Consider total caffeine intake.',
    ],
    testing:
      'Third-party tested. Thorne says it is certified to verify the package matches the label, with no unsafe levels of heavy metals, pesticides, or microorganisms. NSF Certified for Sport is not stated on this page.',
    directions: '1 capsule, one to three times daily.',
    questions: [
      {
        id: 'amount',
        prompt: 'What is the amount of L-theanine in one capsule?',
        choices: [
          { id: 'ninety', label: '90 mg', match: false, lead: '90 is servings per container.' },
          { id: 'theanine', label: '200 mg L-theanine', match: true, lead: '200 mg of L-theanine. Not caffeine.' },
          { id: 'caffeine', label: '200 mg caffeine', match: false, lead: 'Caffeine is not the ingredient. The milligrams belong to L-theanine.' },
        ],
        fact: 'One capsule is 200 mg of L-theanine. 90 is servings per container. L-theanine is a non-proteinogenic amino acid found almost exclusively in the tea plant, Camellia sinensis. Thorne’s FAQ says it can be taken with caffeine, and to consider total caffeine intake. Directions: 1 capsule, one to three times daily.',
      },
      {
        id: 'patent',
        prompt: 'What is the patented form named on this label?',
        choices: [
          { id: 'sun', label: 'Suntheanine', match: true, lead: 'Suntheanine. It is named next to L-theanine.' },
          { id: 'oxide', label: 'Theanine oxide', match: false, lead: 'Oxide is not a name on this label.' },
          { id: 'mk7', label: 'MK-7', match: false, lead: 'MK-7 is the vitamin K2 form from the earlier case.' },
        ],
        fact: 'Suntheanine is a patented form of L-theanine. Thorne says it has been the subject of at least 50 studies over 20 years.',
      },
      {
        id: 'test',
        prompt: 'What does the testing line on this page say?',
        choices: [
          { id: 'nsf', label: 'NSF Certified for Sport, same as the other labels in this file', match: false, lead: 'This page does not say NSF Certified for Sport.' },
          {
            id: 'match',
            label: 'Package checked against the label. NSF Certified for Sport is not stated',
            match: true,
            lead: 'You read the line that is actually there.',
          },
          { id: 'none', label: 'No testing is mentioned', match: false, lead: 'Testing is mentioned. It just is not the NSF line.' },
        ],
        fact: 'Thorne’s statement for this product: certified to verify the package matches the label, and no unsafe levels of heavy metals, pesticides, or microorganisms. NSF Certified for Sport is not stated on this page. On the other labels in this file, it is.',
      },
    ],
  },
  {
    id: 'iron',
    fileNo: '06',
    title: 'Iron Bisglycinate',
    deck: 'One capsule. Read the safety line before the milligrams.',
    servingSize: '1 capsule',
    servings: '60',
    rows: [{ name: 'Iron (Bisglycinate), Ferrochel chelate', amount: '25 mg' }],
    notes: ['Bisglycinate here is a chelated form: iron reacted with glycine. Thorne uses the name Ferrochel.'],
    warning: {
      title: 'Keep iron out of the reach of children',
      body: 'Accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under six.',
    },
    testing: NSF,
    directions: '1 capsule daily.',
    questions: [
      {
        id: 'line',
        prompt: 'What does the iron line say?',
        choices: [
          { id: 'sulfate', label: 'Ferrous sulfate, 65 mg', match: false, lead: 'Ferrous sulfate is the form Thorne compares it with. It is not this label’s line.' },
          { id: 'bis', label: 'Iron bisglycinate (Ferrochel), 25 mg', match: true, lead: '25 mg. Bisglycinate. Ferrochel.' },
          { id: 'oxide', label: 'Iron oxide, 18 mg', match: false, lead: 'Oxide, and 18 mg, are not on this panel.' },
        ],
        fact: 'One capsule is 25 mg of iron as bisglycinate, a Ferrochel chelate: iron reacted with glycine. Thorne says ferrous sulfate can cause nausea, vomiting, or constipation, and that the chelated form minimizes those typical side effects. 60 is servings per container, not the dose.',
      },
      {
        id: 'safety',
        prompt: 'What is the safety line on this label?',
        choices: [
          { id: 'counter', label: 'Fine to leave where children can reach it', match: false, lead: 'The opposite is printed. Read the box under the facts.' },
          {
            id: 'kids',
            label: 'Accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under six',
            match: true,
            lead: 'That sentence is the whole warning. Keep the bottle out of reach.',
          },
          { id: 'coumadin', label: 'Avoid with Coumadin', match: false, lead: 'Coumadin is the vitamin K warning, from the D + K label.' },
        ],
        fact: 'Keep iron-containing products out of the reach of children. Thorne’s warning: accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under six. Directions: 1 capsule daily.',
      },
    ],
  },
];

export interface ChecklistPoint {
  title: string;
  body: string;
}

export const CHECKLIST: readonly ChecklistPoint[] = [
  {
    title: 'Read the form',
    body: 'The word in parentheses is the compound: bisglycinate, monohydrate, cholecalciferol, menaquinone-7, picolinate, Suntheanine. Thorne says bisglycinate and glycinate are the same thing (“bis” means two). A familiar milligram amount can still be a different form.',
  },
  {
    title: 'Read the amount per serving',
    body: 'Find the serving size first (1 scoop or 1 capsule), then the amount on that nutrient’s line. Servings per container is a different number. On the vitamin D label, 125 mcg of D3 is also written as 5,000 IU, and 180 mcg is the vitamin K2 beside it.',
  },
  {
    title: 'Read the warning and the testing line',
    body: 'Vitamin K: avoid concurrent use with anticoagulant drugs such as Coumadin. Iron: accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under six. Keep iron out of the reach of children. NSF Certified for Sport, where Thorne states it, means every batch is tested for label claims and nearly 300 banned substances. On the theanine page, NSF Certified for Sport is not stated; Thorne says the package was checked against the label.',
  },
];

export function checklistPlainText(): string {
  const lines = ['Label checklist', ''];
  CHECKLIST.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.title}`);
    lines.push(item.body);
    lines.push('');
  });
  lines.push('Source: Thorne product pages.');
  lines.push('Label Detective · What Am I Appreciating Now');
  return lines.join('\n');
}
