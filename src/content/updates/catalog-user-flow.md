## Contributors

Jason Zhang, Morris Lam

## Overview

Redesign course catalog and professor catalog targeting duplicate information appearing across multiple features across the website

## Related Element(s)

- /courses
- /professors
- /courses/\<TAG>
- /professors/\<TAG>
- [DEPRECATED] /grades/\<TAG>

## Rationale for Update

The primary high level issue targeted here is the delineation of information between individual features. For this specific case, we are targeting Cattlelog's overlapping information for grade data in multiple features, each presented to the user in a slightly different method and context. Feature creep over the past two years has contributed to this, eventually culminating to a confusing user experience while trying to find grade information across multiple otherwise unrelated features.

The currently affected features are the following:

- /grades/ Course Grade Distributions
- /grade-distributions Grade Distribution Hub
- /compare Comparison Tool

All of these features offer some sort of grade data, pulled from the exact same database of information, but have extremely different user flows and display the data filtered in slightly different contexts. To expand upon the exact details of each feature:

| Domain Path | Feature Name | Grade Data Displayed |
| /grades/ | Course Grade Distributions | • Displays only grade distributions for the course the user was previously viewing<br>• Data is separated by professor for each course, as well as additional filtering by specific quarter taught by each professor.<br>• Data is displayed in a bar chart |
| /grade-distributions | Grade Distribution Hub | • User selects 1 or more course before grade distributions are shown for the selected courses.<br>• Data is separated by professor for each course<br>• Data is displayed in a bar chart, with option to view the trend of average grades from each quarter in a line chart |
| /compare | Comparison Tool | • User selects 1 or more course, and 1 professor for each course before grade distributions are shown for the selected courses under the selected professor<br>• Data is separated by course AND by professor<br>• Data is displayed in a simplified bar chart, only showing differentiation by letter grade (no +/-) and separated by letter grade vs P/NP. |

We identified the primary issue to be amount of space available to add grade data on each course page itself, requiring the data to be displayed on many other features. By adding grade data directly to each course page itself, we could remove the need for an additional click from users to access a new page for course-specific grade distributions, while easing the flow for users into viewing more detailed grade data through a "View More" button on each course.

## Evidence

- PostHog shows 95% of grade data traffic is directed to /grade/ while /grade-distributions/ and /compare/ only contribute 5% to grade traffic.
  - This discrepancy of traffic is likely caused by the difficulty for users to find information outside of the primary user flow of searching for a course/professor. As the "View Grade Distributions" button is highlighted on each course page, it's natural for users to select it as they intake more information.
- User interviews and usability testing confirmed this detail with no users directing to the /grade-distributions/ and /compare/ pages when asked to view grade distributions for a course.
- PostHog data shows the bounce rate for /grade/ is extremely low at only 5.47% while the bounce rate for /grade-distribution is over 13%
  - This indicates that the /grade-distribution page doesn't satisfy the user intent on the page, likely being caused by the initial empty state on the page.
- User interviews and usability testing found that, when asked to compare grade distributions from multiple classes, users opened multiple tabs to complete the request.

## Solution(s)

1. Revamped Course and Professor Catalogs
2. New Individual Course Pages
3. New Individual Professor Pages (WIP)

## Engineering notes, in short

*A summary of the team's build notes for the new course page.*

A two-column page: header, professor filter tabs, grade distribution and GPA trend charts that follow the filter, and reviews grouped by professor, with active professors listed in a sidebar. Follow-ups covered the column split, empty grade data, matching the review layout to Figma and moving prerequisites up.
