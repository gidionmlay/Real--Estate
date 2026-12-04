// DRAFT CONTENT: not legal or financial advice. Must be reviewed by a licensed Tanzanian lawyer and the business owner before launch.

export type FaqItemData = {
  id: string;
  question: string;
  answer: string[];
};

export const FAQS: readonly FaqItemData[] = [
  {
    id: "find-plot",
    question: "How do I find the right plot?",
    answer: [
      "Use the search and filters to compare regions, plot types and budgets. Check the title deed type, road access and available utilities before shortlisting.",
      "Arrange a viewing of your preferred plots, then confirm the boundaries and practical details with the broker.",
    ],
  },
  {
    id: "title-deed",
    question: "What documents should I ask for before buying?",
    answer: [
      "Ask for proof of ownership, the type of title, the sale or ownership documents and the survey details.",
      "Have a lawyer review the documents and carry out an official search at the relevant land registry. Never pay in full before these checks are complete.",
    ],
  },
  {
    id: "reserve",
    question: "How does reserving a plot work?",
    answer: [
      "A reservation or deposit should be agreed in writing with the seller. The written terms should clearly say whether the payment is refundable and what happens next.",
      "Nothing is final until a sale agreement is signed. Reservation or deposit holds shown on this site are illustrative until the terms are confirmed.",
    ],
  },
  {
    id: "listing",
    question: "What is in a plot listing?",
    answer: [
      "Listings show available photos, size in square metres, price in TZS, plot type, title deed type, road access, utilities and an approximate map location.",
      "Boundaries and areas shown are indicative and are not an official survey.",
    ],
  },
  {
    id: "visit",
    question: "Can I visit a plot first?",
    answer: [
      "Yes. Book a site visit by call, WhatsApp or the enquiry form and bring identification.",
      "Ask the broker to show the boundary markers and consider going with someone who knows the area.",
    ],
  },
  {
    id: "fees",
    question: "Are there any additional fees?",
    answer: [
      "Besides the plot price, buyers may need to cover legal fees, survey costs, taxes and registration costs.",
      "Amounts vary for each transaction. Confirm a full cost list in writing with the broker and a lawyer before committing.",
    ],
  },
  {
    id: "payments",
    question: "How should I pay?",
    answer: [
      "Pay only into the verified account of the seller or a lawyer's account.",
      "Get a receipt for every payment and avoid cash payments without clear written records.",
    ],
  },
];

// TODO: add more FAQs from real customer questions
