/** Answers use only documented product rules. The owner should confirm wording (see README, open questions). */
export const FAQ: { q: string; a: string }[] = [
  { q: 'How does booking work?', a: 'You send a booking request and nothing is charged. The host accepts or declines. Once accepted, you pay a booking fee online with Khalti or eSewa. Then the exact address and the host’s phone number unlock, and you pay the rest at check-in.' },
  { q: 'When do I pay?', a: 'Not when you send a request. After the host accepts, you have until the deadline shown on your booking to pay the booking fee. The rest of the payment goes to the host when you arrive.' },
  { q: 'What is the booking fee?', a: 'It is the part you pay online to secure the place. The exact amount is shown on your booking once the host accepts. The deposit is separate and is set by the host.' },
  { q: 'Why can’t I see the exact address?', a: 'To protect hosts and guests, the exact address stays private until the booking fee is paid. Before that you see the area and an approximate circle on the map.' },
  { q: 'Can I cancel?', a: 'Yes. Open your booking and choose Cancel booking. You’ll give a reason, and we show what applies to your booking before you confirm.' },
  { q: 'How do I list my place?', a: 'Create an account, add your place with photos, and our team reviews it before it goes live. Requests from guests then arrive for you to accept or decline.' },
  { q: 'How are places verified?', a: 'Every place is reviewed by our team before it goes live. A Verified badge marks places that have been verified.' },
  { q: 'Which payment methods can I use?', a: 'Khalti and eSewa.' },
  { q: 'Is my data safe?', a: 'We only share a host’s phone number and the exact address after the booking fee is paid. Read the privacy policy for how your data is handled.' },
];

export const HOW_STEPS = [
  { title: 'Search and choose', text: 'Pick where you want to live, set a distance and a budget, and compare places on price and area.' },
  { title: 'Send a booking request', text: 'Choose a move-in date and send your request. Nothing is charged yet.' },
  { title: 'Pay the booking fee', text: 'When the host accepts, pay the booking fee with Khalti or eSewa to secure the place.' },
  { title: 'Get the address and move in', text: 'The exact address and host phone unlock. You pay the rest at check-in.' },
];
