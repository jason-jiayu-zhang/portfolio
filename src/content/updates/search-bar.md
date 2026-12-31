## Contributors

Jason Zhang, Benjamin Brundage

## Overview

- Redesign of course and professor catalog user flow
- Redesign of landing and home page search bar mirroring update user-flow

## Related Element(s)

- User flow definition and update
- Search bar
  - New course/professor toggle
  - New search confirm button

## Rationale for Update

Hypothesis: User cognitive load on first page visit is overloaded by having to search for both courses and professors at once.

By splitting the professor and course catalogs into two distinct pages, users are more easily able to tell the content on the current page to the current needs without excess information distracting them.

Other improvements include preventing site slowdowns from loading courses at the same time, preventing users from having to scroll to see courses when there are professors with similar names to courses, improving visibility hierarchy to the search bar by introducing accent colors to that element.

The default state for the search bar is set to search courses as there is a ratio of roughly 2:1 for page views of course listings versus professor pages at a scale of over 30,000 in the past 30 days.

As for other user flow updates, Cattlelog is currently very convoluted with overlapping such as our /grade-distribution versus /grade page, which, despite showing similar information, have two entirely separate flows. While /grade-distribution is not used or viewed nearly as much as the grade page, this discontinuity is likely confusing for users of the site and trying to find more value through all features. Additionally, these user flow updates include splitting the course catalog and the professor catalog into two separate pages toggle-able in one click.

This document does not include updates in design or engineering to the grade distribution issue however, the change should be mentioned due to the updated user flow to be solved at a later date. A potential solution may be including a similar search bar to the new landing search bar (made by Benjamin Brundage) to allow users to toggle between the two existing grade distribution pages.

## Evidence

![User flow before the change](/images/updates/search-flow-before.webp)

![Courses selected versus professor pages visited, past 30 days](/images/updates/search-views.webp)

## Solution(s)

1. Updated user flow to condense Grade Distribution page and split course and professor catalogs and add potential for user profiles.

![Updated user flow](/images/updates/search-flow.webp)

2\. Updated search bar with dropdown toggle for course and professor subpage.

![Search bar with the course and professor toggle](/images/updates/search-toggle.webp)
