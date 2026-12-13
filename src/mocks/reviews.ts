type Review = {
  id: string;
  author: string;
  avatar: string;
  rating: number;
  text: string;
  date: string;
  dateLabel: string;
};

export const reviewsByOffer: Partial<Record<string, Review[]>> = {
  '1': [
    {
      id: '1',
      author: 'Max',
      avatar: 'img/avatar-max.jpg',
      rating: 5,
      text: 'The apartment was quiet at night, and we enjoyed having breakfast by the canal.',
      date: '2026-10-12',
      dateLabel: 'October 2026',
    },
  ],
};
