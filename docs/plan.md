# theCourseForum 3's Cache Design

## Background

theCourseForum (tCF) is UVA's course and professor review site. Users leave
reviews on _sections_: a specific course taught by a professor. tCF also pulls
in grade data straight from UVA to display as well.

Pretty much every single undergrad student at UVA uses theCourseForum. That's
around 15,000 monthly active users. A lot of traffic is concentrated during
enrollment periods, but we also have spikes in traffic due to other significant
events throughout the year.

## Problem

tCF2 does not have the best engineering. It's a large Django app developed by
students with varying levels of Django experience, and most of the code was last
touched by someone that graduated 3 years ago.

The most egregious example of was during enrollment in Fall 2025 where the app
crashed due to immense database pressure. Every single section page was making a
fairly large database query joining over a significant chunk of the DB _on every
single request_. Multiple that by 15,000 users and our poor RDS instance
couldn't keep up.

We've created a few alleviating measures like deploying Redis to cache database
queries and enabling serverless RDS to allow better scaling, but most of the
solutions cost $$$ and fail to properly target our problem.

## tCF3's Design

tCF3 is SvelteKit based, targetting students that learn software development
with JavaScript. It's built around a singular insight:

**Pages are (mostly) static.**

Most pages only receive 2-3 reviews a semester (something we're looking to improve),
and the only other change is when we import new data from UVA. That's a handful
of changes done in time periods that are well known. We can design tCF to
take advantage of that, by serving all of our pages from cache after our first
render.

> ### Why not Astro?
>
> Probably the most extreme version of this design would be prerendering every
> page onto disk and then serving the static renderings. Astro would be great for
> this, with our database serving as a content collection. However, the tricky
> part is when users want to make reviews. We'd need to update the database when a
> user makes a review and then rerender that specific page in the backend.

We settled upon SvelteKit for our design.
