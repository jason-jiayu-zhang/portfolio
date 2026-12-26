## Reviewers

Angela Lee, Jamie Kim, Eugene Cho, Jake Roggenbuck

## Overview

Design changes to reduce UI/UX debt regarding feature-to-feature navigation on Cattlelog that has accumulated due to feature creep. Also solves navigation/UX issues that the landing page was designed as a band-aid to solve more extensively/thoroughly.

- Organizes "Filters" column to condense content into shorter vertical space.
- Condensed the "Filters" column with the "Sort by" sections into a single column.

![Condensed sort options](/images/updates/filters-sort.webp)

- Created Average GPA and Average Rating sliders.

![Average GPA and rating sliders](/images/updates/filters-sliders.webp)

- Moved Search Bar to the header.

![Search bar in the header](/images/updates/filters-search.webp)

- Added Icons to header buttons and simplified header text.

![Header buttons with icons](/images/updates/filters-icons.webp)

## Related Design Elements

- Header
  - Search Bar
  - Breakpoints
  - Icons
- Course Filters
  - Prefix, Number, Units
  - Adding previously "Sort by" filters
  - GPA + Rating Sliders

## Rationale for Addition/Change

Currently, Cattlelog has a large issue with users not finding value in more than one features on the website. Only 14% of users make an "informed course decision" where they utilize two main features within the same session. This indicates Cattlelog's failure to push users to use multiple features or failure to allow users to navigate between features. The primary issue can be identified with the statistic that only 15% of users navigate to two different features through the header. While the landing page does help to alleviate this problem, it doesn't solve the root cause of user friction while navigating between different features.

The easiest way for users to navigate between features, shown in user testing, is the header. Currently, users are using the header navigation to switch between features on the platform. However, users often become confused trying to understand what "Schedule Comparison" actually is, especially when the "Cooked Course Comparison" doesn't meet the user's expectation of what a "Schedule Comparison" feature should do. Additionally, the large amount of text and features on the header is difficult for users to navigate through.

---

The second issue present is the disparity in value that the course filters offer versus the actual values users are receiving from the filters. Usability testing showed a large amount of users only used the search bar in the filters and skipped past the rest of the filters. However, users who did use GE filters found them extremely useful for finding filler courses.

Additionally, there were four filters, (Highest GPA, Highest Rating, Current Quarter Classes, and No Prerequisite Classes) that were hidden behind a "Sort by" button above the list of courses which often went unnoticed. Yet, users voiced approval of other areas of the site where "FQ25" tags indicated a course or professor was present in the current quarter's schedule.

## Supporting Evidence

![PostHog funnel of filter use](/images/updates/filters-funnel.webp)

### Research, in short

*Summaries of the team's internal research pages, with names removed.*

- Usability testing: testers who compared the layouts preferred the new one and most found the prefix and number fields workable, but double-thumb sliders confused several, some missed the search bar in the header, and it was unclear what "Clear" reset
- Design interviews: it was unclear that the professor list held reviews, the landing buttons and search sat too far apart, and dropdowns shifted the layout
- Fall 2025 planning: about 14% of users made an informed course decision against a 25% goal, 42% (4,429 of 10,500) used the filter bar or search, and new users in testing took over 30 seconds to find professor or grade pages

## Proposed Solution(s)

1. Header Organization. Reorganized the header to include the search bar (previously in the filters), added icons and simplified name for feature navigation, and added breakpoints for headers for resizing (Categories TBD in future user flow iterations).

![Header across breakpoints](/images/updates/filters-header.webp)

2\. Filters Reformatting. Consolidated the department, course number, and unit filters into a single line, introduced GPA and Rating sliders, and moved the "Sort by" filters into the main filter bar.

![Reformatted filters on mobile and desktop](/images/updates/filters-bar.webp)
