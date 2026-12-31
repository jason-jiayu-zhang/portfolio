## Overview

- Update write a review user flow to include multiple pages to reduce cognitive load on each step

## Related Element(s)

- /write-review
- /course/…
- /professor/…

## Rationale for Update

- Cattlelog's conversion rate from user to review is under 1%
- The current /write-review page is a single page with ~15 different questions which appears as a huge wall to reviewers
- We don't have analytics to see the number of people who view the page or click off at each step but the raw number of reviews indicates there's either a problem with discoverability of reviews, or the review flow itself.
  - discoverability will be addressed in [Course & Professor Catalog User Flow Updates](/case-studies/cattlelog/updates/catalog-user-flow)

## What I Tried

- **Shortening the info input:** we lose context for users who are reading the reviews.
- **Removing parts of the input or making more things optional:** again, losing that information makes the review basically worthless and just a number rating.
- **User auth to verify reviews:** we don't want to limit any existing features to get account creation, as that's not optimal for the best UX for Davis students who need quick info.
- **New features to push user auth:** this falls into the same boat. It takes a ton of dev work without any guaranteed ROI, when we could spend that work refining and iterating on features like grade distribution, which we know get traction but have room to improve.

## Solution(s)

1. Revamp the course page to split into 4 sections to give a better sense of overall progress and reduce cognitive load per page

![Wireframe of the first step: course selection](/images/updates/review-wireframe.webp)

![Step 1: course information](/images/updates/review-course.webp)

![Step 2: ratings](/images/updates/review-ratings.webp)

![Step 3: professor traits](/images/updates/review-traits.webp)

![Submission confirmation](/images/updates/review-confirm.webp)

![Mobile designs for the first three screens](/images/updates/review-mobile.webp)

## Status

Design is done. Engineers will start once they finish tech debt, and it should ship by the end of the school year.
