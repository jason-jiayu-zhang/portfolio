## Overview

Updated title, description, and search bar section to add a background color and graphic similar to the landing page.

## Related Design Elements

- Grade Distribution Header
- Comparison Tool Header

## Rationale for Addition/Change

Analyzing the click heatmaps through PostHog, I found a significant amount of users when presented with the grade distribution page were clicking on areas that were interactable. Areas like the example course names and the UC Davis Average GPA are drawing attention before users interact with the search bar on the intended user flow. This creates unnecessary friction for users that likely leads to increased time to first action and increased bounce rate (these statistics are slightly harder to find but missed clicks in other parts of the screen indicate this).

Additionally, the Grade Distribution page suffers from brand inconsistency, an issue plaguing many of Cattlelog's features due to the rapid prototyping during the beginning of the product. I deliberately matched the initial Comparison Tool header to the Grade Distribution header. This allowed me to later solve both issues with a single fix which current bandwidth upon first discovering this issue would not allow for.

## Supporting Evidence

![Click heatmap of the grade distribution page](/images/updates/header-heatmap.webp)

## Solution(s)

1. Addition of header sections to Grade Distributions and Comparison Tool to improve page hierarchy and improve user flow. Additionally, the headers create continuity between the two features to show similarities in user flow to users upon first use, as well as continuity to the landing page for overall branding consistency.

![New headers on Grade Distributions and the Comparison Tool](/images/updates/header-solution.webp)

2\. Header collapses upon scrolling to declutter the comparison areas while still remaining present on the page to allow users to easily add more courses.

![Collapsed header on the Comparison Tool](/images/updates/header-collapsed.webp)
