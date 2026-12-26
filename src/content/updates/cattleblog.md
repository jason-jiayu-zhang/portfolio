## Contributors

- Jason Zhang: built the feature and wrote blog posts
- Meghna Sahu: helped write blog posts
- Su: helped write blog posts
- Other software engineers on the team: PR reviews

## Overview

Creation of new CattleBlog Feature to increase transparency into Cattlelog's development process, improve SEO, and provide users more information about UC Davis to attract more users.

## Related Element(s)

- CattleBlog Home Page
- Sub-Nav bar
- Individual blog pages
- Blog page tags
- Custom Markdown renderer
- posts.md storage for posts
- Header and footer updates with CattleBlog
  - Header: Add new CattleBlog button
  - Footer: Replace Documentation with CattleBlog
- Assorted helper components

## Rationale for Update

Majority of current Cattlelog users are likely under STEM majors as the most common searches for courses on Cattlelog are MAT, ECS, BIS, and CHE, all of which are most closely related to STEM courses. Our conjecture is that non-STEM majors have less need to optimize their schedule for certain professors and GE's as (1.) Their majors are less technically difficult and (2.) students outside of the tech scene are less likely to use digital products. Thus, to reach a wider proportion of UC Davis's audience, Cattlelog needs to provide more value to students than just finding easier/optimal courses.

Additionally, students interested in working on digital products in AggieWorks are unable to learn about the workflows and iterations of each team. Product teams in AggieWorks do not interact with external members outside of one-on-one interactions and recruitment events. Thus, to attract aspiring product-minded people to join AggieWorks, Cattlelog needs to provide users insights into our development process for the product.

## Solution(s)

1. CattleBlog: A centralized home for Cattlelog news, insights, and more.

By creating a hub for users to navigate towards, better SEO for users to find Cattlelog, and more content on the page for STEM, non-STEM, and tech students, Cattlelog can reach a wider variety of audiences to eventually convert to a larger number of users.

![CattleBlog home page](/images/updates/blog-home.webp)

![A CattleBlog post](/images/updates/blog-post.webp)

![Header with the CattleBlog button](/images/updates/blog-nav.webp)

![Footer with the CattleBlog link](/images/updates/blog-footer.webp)

## Results

Blog traffic over the last 12 months, from PostHog:

- 12,538 pageviews from 7,242 unique readers
- 43.7% of blog readers (3,168) converted, going from the blog into the product to search, select a course or view grade distributions
- The two most-read posts, on easy classes and easy GEs, drew about 70% of blog pageviews. I was on the team when they were written, as an early SEO prototype of CattleBlog with the same goals
- The biggest months were May 2026 (1,960 pageviews) and November 2026 (1,819), around registration
