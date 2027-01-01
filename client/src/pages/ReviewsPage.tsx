import { useEffect, useState } from 'react';
import { Loader2, MessageSquarePlus, Send, Star } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import type { CustomerReviewDTO } from '@shared/types/index';

const REVIEW_CATEGORIES = [
  'Instagram Reels Editing',
  'YouTube Shorts Editing',
  'Professional Video Editing',
  'Social Media Content Editing',
  'Business Promotional Videos',
  'Custom Video Editing',
];

export function ReviewsPage() {
  const { user } = useAuthStore();
  const { addToast } = useToastStore();

  const [reviews, setReviews] = useState<CustomerReviewDTO[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [serviceCategory, setServiceCategory] = useState(REVIEW_CATEGORIES[0]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.fullName && !customerName) {
      setCustomerName(user.fullName);
    }
  }, [user, customerName]);

  useEffect(() => {
    apiRequest<{ reviews: CustomerReviewDTO[]; averageRating: number }>('/api/showcase/reviews')
      .then((res) => {
        setReviews(res.reviews);
        setAverageRating(res.averageRating);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await apiRequest<{ review: CustomerReviewDTO }>('/api/showcase/reviews', {
        method: 'POST',
        body: JSON.stringify({
          customerName: customerName.trim(),
          serviceCategory,
          rating,
          comment: comment.trim(),
        }),
      });
      const updated = [res.review, ...reviews];
      setReviews(updated);
      setAverageRating(
        Number((updated.reduce((s, r) => s + r.rating, 0) / updated.length).toFixed(1))
      );
      setComment('');
      setRating(5);
      addToast({ title: 'Review Posted', message: 'Thank you for sharing your feedback!', type: 'success' });
    } catch (err: any) {
      addToast({ title: 'Could not post review', message: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#090909] text-white min-h-screen py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#047857] mb-2">
              Client Feedback
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold shiny-white-text">
              Customer Reviews
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#A1A1AA]">
              Read verified feedback from jashu__editz customers or share your own experience.
            </p>
          </div>
          {reviews.length > 0 && (
            <div className="emerald-glass rounded-2xl px-5 py-3 flex items-center gap-3">
              <Star className="w-6 h-6 text-[#e6c875] fill-[#e6c875]" />
              <div>
                <div className="font-display text-xl font-bold text-white">{averageRating} / 5</div>
                <div className="text-[11px] text-[#A1A1AA]">{reviews.length} review(s)</div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Write a Review Form */}
          <div className="lg:col-span-5 glossy-white-card rounded-3xl p-7 text-[#090909] h-fit">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-[#064E3B]" /> Write a Review
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-1">
              Share your experience with our video editing services.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Service Used
                </label>
                <select
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:outline-none"
                >
                  {REVIEW_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 rounded-lg hover:scale-110 transition-transform"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? 'text-[#064E3B] fill-[#064E3B]'
                            : 'text-[#E5E7EB]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                  Your Review
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={5}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell others about the editing quality, pacing, and communication..."
                  className="w-full rounded-xl border border-[#E5E7EB] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-[#090909] focus:border-[#064E3B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl btn-royal-green py-3 text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-7 space-y-4">
            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-[#047857]" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="emerald-glass rounded-3xl p-10 text-center space-y-2">
                <p className="font-display text-lg font-bold text-white">No Reviews Yet</p>
                <p className="text-xs text-[#A1A1AA]">
                  Be the first customer to leave a review for jashu__editz!
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="emerald-glass rounded-3xl p-6 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">{rev.customerName}</h3>
                      <p className="text-xs text-[#A1A1AA]">{rev.serviceCategory}</p>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? 'text-[#e6c875] fill-[#e6c875]'
                              : 'text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#E5E7EB] leading-relaxed">{rev.comment}</p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
