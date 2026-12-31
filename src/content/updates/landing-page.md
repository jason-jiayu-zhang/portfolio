*Note: This document was created to test the new Design Proposal Template. As such, this document is written in the present tense as if it was written before the landing page UI update was made, despite being published after the change was pushed.*

## Reviewers

Angela Lee, Jamie Kim, Jake Roggenbuck

## Overview

Proposed updates to revamp the landing page following user interview results mentioning navigation difficulty while improving UX component of previous SEO solutions.

## Related Design Elements

- Landing Page: [Cattlelog - Explore and Compare Courses](https://daviscattlelog.com/)
  - Hero Section
  - About Section: [UC Davis Grade Distributions Guide](https://daviscattlelog.com/blog/)
  - FAQ Section: [UC Davis Grade Distributions Guide](https://daviscattlelog.com/blog/)

## Rationale for Addition/Change

Cattlelog's current landing page has many UX issues users have highlighted during user interviews, primarily with the placement of information.

Currently, the landing page features the logo, catchphrase, and search bar on the left half of the screen (left-aligned), and the navigation buttons on the right (Figure 1). This landing page was introduced to solve navigation issues in Cattlelog's user flow, especially between features. However, this landing page has not solved these problems, due partially to the current navigation within features, but also because of the unpolished landing page UI.

The primary issue with this layout is the separation between the two methods of navigating to the rest of the site: the search bar and the navigation buttons. This is especially apparent on larger screens (1440p / 2x1 on Tailwind) where margins are not large enough and the center area is extremely blank. Some users expressed confusion during interviews while trying to navigate the landing page while others entirely missed the presence of the navigation buttons (Figure 2).

The second issue with the current layout is the transition to mobile UI which may be confusing for users to navigate due to its discrepancies from the desktop UI. Additionally, the current mobile UI has spacing issues due to the formatting of the current hero section assets.

A tangent issue Cattlelog has faced is SEO on our main pages. In the past, we have created blog posts that direct traffic towards the main site without options to return to the blog. While this does improve SEO traffic from searches, it is still a bandage solution, requiring external pages with no additional purpose and discontinuous design systems. However, the information on these blog pages (How to use Cattlelog, Easy class lists, etc.) is useful to users, proven by PostHog analytics showing significant traffic despite being unpolished (Figure 3).

## Supporting Evidence

### Figure 1: Current Landing Page

![Figure 1: desktop landing page before the change](/images/updates/landing-before.webp)

![Figure 1: mobile landing page before the change](/images/updates/landing-before-mobile.webp)

### Figure 2: User Interviews

> "the blue background is taking away attention from the actual buttons"

> "would prefer bigger search bar"

> "On Landing Page, buttons and search bar are too far apart which forces users to look between the two. We should put the two closer together, and center them, and make them bigger"

### Interview notes, in short

*A summary of 2025 interviews run by Ben, Angela and me, with interviewee names removed.*

- Spring: grade distributions drew the most use, comparing classes took two tabs, and one student didn't know professors were searchable
- Summer: the landing page read as direct and simple to some, while others said the background competed with the buttons or disliked its look
- Design interviews: buttons and search sat too far apart, the professor list was unclear, and dropdowns shifted the layout

### Figure 3: PostHog Data

![Figure 3: visitors, views and bounce rate by page](/images/updates/landing-posthog-paths.webp)

![Figure 3: traffic to the blog](/images/updates/landing-posthog-blog.webp)

## Proposed Solution(s)

1. The first solution is to centralize hero section assets. This solves the issues of users not interacting with the buttons by condensing all the information into an easier to digest vertical column. Additionally, spacing on resized screens, both 1440p and Mobile, is no longer an issue as only the margins will shift as screens are warped.

![Proposed desktop landing page](/images/updates/landing-after.webp)

![Proposed mobile landing page](/images/updates/landing-after-mobile.webp)

2\. The second solution is adding About + FAQ sections below the hero sections. This improves the UX by reducing a button click for users to reach the landing page (previously routing from blog posts) while simultaneously retaining the benefits of SEO the blogs were created for.

![About and FAQ sections](/images/updates/landing-about-faq.webp)
