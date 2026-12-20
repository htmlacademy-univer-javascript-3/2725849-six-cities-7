import type { Review } from '../../types/review';
import ReviewItem from '../review-item/review-item';

const MAX_REVIEWS_COUNT = 10;

export type ReviewListItem = Review & { displayKey?: string };

type ReviewsListProps = {
  reviews: ReviewListItem[];
};

function ReviewsList({ reviews }: ReviewsListProps): JSX.Element {
  const visibleReviews = [...reviews]
    .sort((first, second) => Date.parse(second.date) - Date.parse(first.date))
    .slice(0, MAX_REVIEWS_COUNT);

  return (
    <>
      <h2 className="reviews__title">
        Reviews &middot; <span className="reviews__amount">{reviews.length}</span>
      </h2>
      <ul className="reviews__list">
        {visibleReviews.map((review) => <ReviewItem key={review.displayKey ?? review.id} review={review} />)}
      </ul>
    </>
  );
}

export default ReviewsList;
